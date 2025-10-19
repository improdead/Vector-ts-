/**************************************************************************/
/*  vector_message.cpp                                                    */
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

#include "vector_message.h"

#include "scene/gui/label.h"
#include "scene/gui/panel_container.h"
#include "scene/gui/rich_text_label.h"
#include "scene/resources/style_box_flat.h"

void VectorMessage::_bind_methods() {
	ClassDB::bind_method(D_METHOD("set_message_type", "type"), &VectorMessage::set_message_type);
	ClassDB::bind_method(D_METHOD("get_message_type"), &VectorMessage::get_message_type);
	ClassDB::bind_method(D_METHOD("set_message_text", "text"), &VectorMessage::set_message_text);
	ClassDB::bind_method(D_METHOD("get_message_text"), &VectorMessage::get_message_text);

	BIND_ENUM_CONSTANT(MESSAGE_TYPE_USER);
	BIND_ENUM_CONSTANT(MESSAGE_TYPE_ASSISTANT);
}

void VectorMessage::_notification(int p_notification) {
	switch (p_notification) {
		case NOTIFICATION_READY: {
			_setup_ui();
		} break;

		case NOTIFICATION_THEME_CHANGED: {
			if (message_panel) {
				// Update panel styling based on message type
				if (message_type == MESSAGE_TYPE_USER) {
					// Grey background for user messages
					message_panel->add_theme_style_override("panel", get_theme_stylebox("panel", "Panel"));
					if (message_label) {
						message_label->add_theme_color_override("default_color", Color(0.9, 0.9, 0.9));
					}
				} else {
					// Default/transparent for assistant messages
					Ref<StyleBoxFlat> style = memnew(StyleBoxFlat);
					style->set_bg_color(Color(0, 0, 0, 0));
					message_panel->add_theme_style_override("panel", style);
					if (message_label) {
						message_label->add_theme_color_override("default_color", Color(1.0, 1.0, 1.0));
					}
				}
			}
		} break;
	}
}

void VectorMessage::_setup_ui() {
	// Clear any existing children
	for (int i = get_child_count() - 1; i >= 0; i--) {
		Node *child = get_child(i);
		remove_child(child);
		memdelete(child);
	}

	if (message_type == MESSAGE_TYPE_USER) {
		// User message: grey block, aligned to the right
		// Use HBoxContainer to push the message to the right
		HBoxContainer *h_container = memnew(HBoxContainer);
		add_child(h_container);

		// Add spacer to push message to the right
		Control *spacer = memnew(Control);
		h_container->add_child(spacer);
		spacer->set_h_size_flags(Control::SIZE_EXPAND_FILL);
		spacer->set_custom_minimum_size(Size2(50, 0)); // Minimum left margin

		// Message panel with grey background
		message_panel = memnew(PanelContainer);
		h_container->add_child(message_panel);
		message_panel->set_h_size_flags(Control::SIZE_SHRINK_END);

		// Style the panel with grey background
		Ref<StyleBoxFlat> style = memnew(StyleBoxFlat);
		style->set_bg_color(Color(0.3, 0.3, 0.3, 0.8));
		style->set_corner_radius_all(8);
		style->set_content_margin_all(8);
		message_panel->add_theme_style_override("panel", style);

		// Message label inside panel
		message_label = memnew(RichTextLabel);
		message_panel->add_child(message_label);
		message_label->set_fit_content(true);
		message_label->set_custom_minimum_size(Size2(200, 0));
		message_label->set_use_bbcode(true);
		message_label->set_text(message_text);
		message_label->add_theme_color_override("default_color", Color(0.95, 0.95, 0.95));
		message_label->set_selection_enabled(true);

	} else {
		// Assistant message: full width, no special background
		message_panel = memnew(PanelContainer);
		add_child(message_panel);
		message_panel->set_h_size_flags(Control::SIZE_EXPAND_FILL);

		// Transparent/minimal panel style
		Ref<StyleBoxFlat> style = memnew(StyleBoxFlat);
		style->set_bg_color(Color(0, 0, 0, 0));
		style->set_content_margin_all(8);
		message_panel->add_theme_style_override("panel", style);

		// Message label inside panel
		message_label = memnew(RichTextLabel);
		message_panel->add_child(message_label);
		message_label->set_fit_content(true);
		message_label->set_h_size_flags(Control::SIZE_EXPAND_FILL);
		message_label->set_use_bbcode(true);
		message_label->set_text(message_text);
		message_label->add_theme_color_override("default_color", Color(1.0, 1.0, 1.0));
		message_label->set_selection_enabled(true);
	}

	// Set margins for spacing between messages
	add_theme_constant_override("margin_top", 4);
	add_theme_constant_override("margin_bottom", 4);
	add_theme_constant_override("margin_left", 8);
	add_theme_constant_override("margin_right", 8);
}

void VectorMessage::set_message_type(MessageType p_type) {
	message_type = p_type;
	if (is_inside_tree()) {
		_setup_ui();
	}
}

VectorMessage::MessageType VectorMessage::get_message_type() const {
	return message_type;
}

void VectorMessage::set_message_text(const String &p_text) {
	message_text = p_text;
	if (message_label) {
		message_label->set_text(p_text);
	}
}

String VectorMessage::get_message_text() const {
	return message_text;
}

VectorMessage::VectorMessage() {
	message_type = MESSAGE_TYPE_USER;
	message_text = "";
}

VectorMessage::VectorMessage(MessageType p_type, const String &p_text) {
	message_type = p_type;
	message_text = p_text;
}

