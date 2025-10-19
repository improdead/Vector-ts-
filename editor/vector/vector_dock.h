/**************************************************************************/
/*  vector_dock.h                                                         */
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

#pragma once

#include "scene/gui/box_container.h"
#include "vector_backend_client.h"

class Button;
class ConfigFile;
class HTTPRequest;
class Label;
class LineEdit;
class OptionButton;
class ScrollContainer;

class VectorDock : public VBoxContainer {
	GDCLASS(VectorDock, VBoxContainer);

	Label *title_label = nullptr;
	Label *subtitle_label = nullptr;
	ScrollContainer *content_scroll = nullptr;
	VBoxContainer *content_container = nullptr;
	Label *placeholder_label = nullptr;

	HBoxContainer *bottom_bar = nullptr;
	OptionButton *mode_selector = nullptr;
	LineEdit *input_field = nullptr;
	Button *add_button = nullptr;
	Button *submit_button = nullptr;

	HTTPRequest *http_request = nullptr;
	Ref<VectorBackendClient> backend_client;

	bool is_waiting_for_response = false;
	bool is_connected_to_backend = false;

	void _on_mode_changed(int p_index);
	void _on_submit_pressed();
	void _on_add_pressed();
	void _on_input_submitted(const String &p_text);

	void _send_message(const String &p_message);
	void _on_message_received(const String &p_response);
	void _on_error_occurred(const String &p_error);
	void _on_backend_connected(bool p_connected);

	void _add_user_message(const String &p_message);
	void _add_assistant_message(const String &p_message);
	void _clear_placeholder();

	void _check_backend_connection();
	void _update_mode_ui();

	void _save_layout_to_config(Ref<ConfigFile> p_layout, const String &p_section) const;
	void _load_layout_from_config(Ref<ConfigFile> p_layout, const String &p_section);

protected:
	void _notification(int p_notification);
	static void _bind_methods();

public:
	VectorDock();
};

