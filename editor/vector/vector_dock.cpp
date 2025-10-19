/**************************************************************************/
/*  vector_dock.cpp                                                       */
/**************************************************************************/
/*                         This file is part of:                          */
/*                             GODOT ENGINE                               */
/*                        https://godotengine.org                         */
/**************************************************************************/
/* Copyright (c) 2014-present Godot Engine contributors (see AUTHORS.md). */
/* Copyright (c) 2007-2014 Juan Linietsky, Ariel Manzur.                  */
/*                                                                        */
/* Permission is hereby granted, free of charge, to any person obtaining  */
/* a copy of this software and associated documentation files (the        */
/* "Software"), to deal in the Software without restriction, including    */
/* without limitation the rights to use, copy, modify, merge, publish,    */
/* distribute, sublicense, and/or sell copies of the Software, and to     */
/* permit persons to whom the Software is furnished to do so, subject to  */
/* the following conditions:                                              */
/*                                                                        */
/* The above copyright notice and this permission notice shall be         */
/* included in all copies or substantial portions of the Software.        */
/*                                                                        */
/* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,        */
/* EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF     */
/* MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. */
/* IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY   */
/* CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,   */
/* TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE      */
/* SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.                 */
/**************************************************************************/

#include "vector_dock.h"

#include "core/io/config_file.h"
#include "core/io/json.h"
#include "editor/settings/editor_settings.h"
#include "scene/gui/button.h"
#include "scene/gui/label.h"
#include "scene/gui/line_edit.h"
#include "scene/gui/option_button.h"
#include "scene/gui/scroll_container.h"
#include "scene/main/http_request.h"
#include "vector_message.h"

void VectorDock::_on_mode_changed(int p_index) {
	// Update mode in backend client
	if (backend_client.is_valid()) {
		if (p_index == 0) {
			backend_client->set_mode(VectorBackendClient::MODE_COMPOSER);
		} else {
			backend_client->set_mode(VectorBackendClient::MODE_ASK);
		}
	}
	_update_mode_ui();
}

void VectorDock::_on_submit_pressed() {
	String message = input_field->get_text().strip_edges();
	if (!message.is_empty()) {
		_send_message(message);
		input_field->clear();
	}
}

void VectorDock::_on_add_pressed() {
	// Future: Add context or attachments (e.g., attach specific files to context)
	_add_assistant_message("Add context feature coming soon! You'll be able to attach specific scenes or scripts to provide more context.");
}

void VectorDock::_on_input_submitted(const String &p_text) {
	String message = p_text.strip_edges();
	if (!message.is_empty()) {
		_send_message(message);
		input_field->clear();
	}
}


void VectorDock::_save_layout_to_config(Ref<ConfigFile> p_layout, const String &p_section) const {
	// Save the selected mode to config
	p_layout->set_value(p_section, "vector_dock_mode", mode_selector->get_selected());
}

void VectorDock::_load_layout_from_config(Ref<ConfigFile> p_layout, const String &p_section) {
	// Load the selected mode from config
	mode_selector->select(p_layout->get_value(p_section, "vector_dock_mode", 0));
}

void VectorDock::_send_message(const String &p_message) {
	if (is_waiting_for_response) {
		return; // Don't send if we're already waiting
	}

	// Check if backend is connected
	if (!is_connected_to_backend) {
		_add_assistant_message("Error: Backend not connected. Please start the backend server:\ncd backend && npm run dev");
		return;
	}

	// Clear placeholder if this is the first message
	_clear_placeholder();

	// Add user message to UI
	_add_user_message(p_message);

	// Set waiting state
	is_waiting_for_response = true;
	submit_button->set_disabled(true);
	input_field->set_editable(false);

	// Send message through backend client based on mode
	if (backend_client.is_valid()) {
		if (backend_client->get_mode() == VectorBackendClient::MODE_ASK) {
			// Ask mode: Query project information
			backend_client->query_project(
					p_message,
					callable_mp(this, &VectorDock::_on_message_received),
					callable_mp(this, &VectorDock::_on_error_occurred));
		} else {
			// Composer mode: Generate content
			backend_client->generate_content(
					p_message,
					callable_mp(this, &VectorDock::_on_message_received),
					callable_mp(this, &VectorDock::_on_error_occurred));
		}
	}
}

void VectorDock::_on_message_received(const String &p_response) {
	// Parse JSON response from backend
	JSON json;
	Error err = json.parse(p_response);
	
	String response_text = p_response;
	if (err == OK) {
		Dictionary response_dict = json.get_data();
		if (response_dict.has("data")) {
			Variant data = response_dict["data"];
			if (data.get_type() == Variant::DICTIONARY) {
				Dictionary data_dict = data;
				if (data_dict.has("message")) {
					response_text = data_dict["message"];
				} else if (data_dict.has("response")) {
					response_text = data_dict["response"];
				} else {
					// Pretty print the data
					response_text = JSON::stringify(data_dict, "\t");
				}
			} else if (data.get_type() == Variant::STRING) {
				response_text = data;
			}
		} else if (response_dict.has("message")) {
			response_text = response_dict["message"];
		}
	}
	
	// Add assistant response to UI
	_add_assistant_message(response_text);

	// Reset waiting state
	is_waiting_for_response = false;
	submit_button->set_disabled(false);
	input_field->set_editable(true);
	input_field->grab_focus();

	// Scroll to bottom
	if (content_scroll) {
		content_scroll->ensure_control_visible(content_container);
	}
}

void VectorDock::_on_error_occurred(const String &p_error) {
	// Show error message
	_add_assistant_message("Error: " + p_error);

	// Reset waiting state
	is_waiting_for_response = false;
	submit_button->set_disabled(false);
	input_field->set_editable(true);
	input_field->grab_focus();
}

void VectorDock::_add_user_message(const String &p_message) {
	VectorMessage *message = memnew(VectorMessage(VectorMessage::MESSAGE_TYPE_USER, p_message));
	content_container->add_child(message);

	// Scroll to bottom
	call_deferred("queue_redraw");
}

void VectorDock::_add_assistant_message(const String &p_message) {
	VectorMessage *message = memnew(VectorMessage(VectorMessage::MESSAGE_TYPE_ASSISTANT, p_message));
	content_container->add_child(message);

	// Scroll to bottom
	call_deferred("queue_redraw");
}

void VectorDock::_clear_placeholder() {
	if (placeholder_label && placeholder_label->is_inside_tree()) {
		content_container->remove_child(placeholder_label);
		placeholder_label->queue_free();
		placeholder_label = nullptr;
	}
}

void VectorDock::_check_backend_connection() {
	if (backend_client.is_valid()) {
		backend_client->check_connection(callable_mp(this, &VectorDock::_on_backend_connected));
	}
}

void VectorDock::_on_backend_connected(bool p_connected) {
	is_connected_to_backend = p_connected;
	
	if (placeholder_label) {
		if (p_connected) {
			placeholder_label->set_text("Welcome to Vector AI!\n\n• Use Composer mode to generate scenes and scripts\n• Use Ask mode to query your project\n\nType a message below to get started!");
		} else {
			placeholder_label->set_text("Welcome to Vector AI!\n\nBackend not connected. Please start the backend server:\n\ncd backend && npm run dev\n\nThen restart the editor.");
		}
	}
}

void VectorDock::_update_mode_ui() {
	if (!backend_client.is_valid()) {
		return;
	}

	if (backend_client->get_mode() == VectorBackendClient::MODE_ASK) {
		subtitle_label->set_text("Ask me about your project");
		input_field->set_placeholder("Ask about scenes, scripts, or project structure...");
	} else {
		subtitle_label->set_text("What game would you like to make?");
		input_field->set_placeholder("Describe what you want to create...");
	}
}

void VectorDock::_notification(int p_notification) {
	switch (p_notification) {
		case NOTIFICATION_READY: {
			// Check backend connection on startup
			_check_backend_connection();
			_update_mode_ui();
		} break;

		case NOTIFICATION_THEME_CHANGED: {
			// Update theme-dependent styling if needed
		} break;
	}
}

void VectorDock::_bind_methods() {
	ClassDB::bind_method(D_METHOD("_save_layout_to_config"), &VectorDock::_save_layout_to_config);
	ClassDB::bind_method(D_METHOD("_load_layout_from_config"), &VectorDock::_load_layout_from_config);
}

VectorDock::VectorDock() {
	set_name("Vector");

	// Initialize backend client
	backend_client.instantiate();

	// Create HTTP request node
	http_request = memnew(HTTPRequest);
	add_child(http_request);
	backend_client->set_http_request_node(http_request);

	// Create title section
	VBoxContainer *header_container = memnew(VBoxContainer);
	add_child(header_container);
	header_container->add_theme_constant_override("separation", 4);

	title_label = memnew(Label);
	header_container->add_child(title_label);
	title_label->set_text("Welcome to Vector Engine");
	title_label->add_theme_font_size_override("font_size", 16);

	subtitle_label = memnew(Label);
	header_container->add_child(subtitle_label);
	subtitle_label->set_text("What game would you like to make/explain?");
	subtitle_label->add_theme_color_override("font_color", Color(0.7, 0.7, 0.7));

	// Add spacing
	Control *spacer1 = memnew(Control);
	add_child(spacer1);
	spacer1->set_custom_minimum_size(Size2(0, 8));

	// Create main content area (scrollable)
	content_scroll = memnew(ScrollContainer);
	add_child(content_scroll);
	content_scroll->set_v_size_flags(Control::SIZE_EXPAND_FILL);
	content_scroll->set_horizontal_scroll_mode(ScrollContainer::SCROLL_MODE_DISABLED);

	content_container = memnew(VBoxContainer);
	content_scroll->add_child(content_container);
	content_container->set_h_size_flags(Control::SIZE_EXPAND_FILL);
	content_container->set_v_size_flags(Control::SIZE_EXPAND_FILL);

	// Placeholder label in content area
	placeholder_label = memnew(Label);
	content_container->add_child(placeholder_label);
	placeholder_label->set_text("AI conversation will appear here...");
	placeholder_label->set_horizontal_alignment(HORIZONTAL_ALIGNMENT_CENTER);
	placeholder_label->set_vertical_alignment(VERTICAL_ALIGNMENT_CENTER);
	placeholder_label->add_theme_color_override("font_color", Color(0.5, 0.5, 0.5));
	placeholder_label->set_v_size_flags(Control::SIZE_EXPAND_FILL);
	placeholder_label->set_autowrap_mode(TextServer::AUTOWRAP_WORD_SMART);

	// Add spacing before bottom bar
	Control *spacer2 = memnew(Control);
	add_child(spacer2);
	spacer2->set_custom_minimum_size(Size2(0, 8));

	// Create bottom bar container
	bottom_bar = memnew(HBoxContainer);
	add_child(bottom_bar);
	bottom_bar->add_theme_constant_override("separation", 4);

	// Mode selector (Composer/Ask dropdown)
	mode_selector = memnew(OptionButton);
	bottom_bar->add_child(mode_selector);
	mode_selector->add_item("Composer");
	mode_selector->add_item("Ask");
	mode_selector->select(0);
	mode_selector->set_custom_minimum_size(Size2(100, 0));
	mode_selector->connect("item_selected", callable_mp(this, &VectorDock::_on_mode_changed));

	// Input field
	input_field = memnew(LineEdit);
	bottom_bar->add_child(input_field);
	input_field->set_placeholder("Ask VectorAI anything...");
	input_field->set_h_size_flags(Control::SIZE_EXPAND_FILL);
	input_field->connect("text_submitted", callable_mp(this, &VectorDock::_on_input_submitted));

	// Add button (+)
	add_button = memnew(Button);
	bottom_bar->add_child(add_button);
	add_button->set_text("+");
	add_button->set_custom_minimum_size(Size2(32, 0));
	add_button->set_tooltip_text("Add context or attachments");
	add_button->connect("pressed", callable_mp(this, &VectorDock::_on_add_pressed));

	// Submit button (>)
	submit_button = memnew(Button);
	bottom_bar->add_child(submit_button);
	submit_button->set_text(">");
	submit_button->set_custom_minimum_size(Size2(32, 0));
	submit_button->set_tooltip_text("Submit query");
	submit_button->connect("pressed", callable_mp(this, &VectorDock::_on_submit_pressed));
}

