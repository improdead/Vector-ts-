/**************************************************************************/
/*  vector_settings_dialog.cpp                                            */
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

#include "vector_settings_dialog.h"

#include "editor/settings/editor_settings.h"
#include "scene/gui/button.h"
#include "scene/gui/label.h"
#include "scene/gui/line_edit.h"

void VectorSettingsDialog::_bind_methods() {
}

void VectorSettingsDialog::_notification(int p_notification) {
	switch (p_notification) {
		case NOTIFICATION_READY: {
			connect("confirmed", callable_mp(this, &VectorSettingsDialog::_on_confirmed));
		} break;
	}
}

void VectorSettingsDialog::_on_confirmed() {
	String api_key = api_key_input->get_text();
	if (!api_key.is_empty()) {
		EditorSettings::get_singleton()->set_setting("vector/openai_api_key", api_key);
		EditorSettings::get_singleton()->save();
	}
}

void VectorSettingsDialog::set_api_key(const String &p_key) {
	if (api_key_input) {
		api_key_input->set_text(p_key);
	}
}

String VectorSettingsDialog::get_api_key() const {
	if (api_key_input) {
		return api_key_input->get_text();
	}
	return String();
}

VectorSettingsDialog::VectorSettingsDialog() {
	set_title("Vector AI Settings");
	set_min_size(Size2(400, 150));

	VBoxContainer *container = memnew(VBoxContainer);
	add_child(container);

	info_label = memnew(Label);
	container->add_child(info_label);
	info_label->set_text("Enter your OpenAI API key to use Vector AI:");
	info_label->set_autowrap_mode(TextServer::AUTOWRAP_WORD_SMART);

	Control *spacer = memnew(Control);
	container->add_child(spacer);
	spacer->set_custom_minimum_size(Size2(0, 10));

	api_key_input = memnew(LineEdit);
	container->add_child(api_key_input);
	api_key_input->set_placeholder("sk-...");
	api_key_input->set_secret(true);
	api_key_input->set_h_size_flags(Control::SIZE_EXPAND_FILL);

	get_ok_button()->set_text("Save");
}

