/**************************************************************************/
/*  vector_message.h                                                      */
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
#include "scene/gui/margin_container.h"

class Label;
class PanelContainer;
class RichTextLabel;

class VectorMessage : public MarginContainer {
	GDCLASS(VectorMessage, MarginContainer);

public:
	enum MessageType {
		MESSAGE_TYPE_USER,
		MESSAGE_TYPE_ASSISTANT
	};

private:
	MessageType message_type = MESSAGE_TYPE_USER;
	RichTextLabel *message_label = nullptr;
	PanelContainer *message_panel = nullptr;
	String message_text;

	void _setup_ui();

protected:
	void _notification(int p_notification);
	static void _bind_methods();

public:
	void set_message_type(MessageType p_type);
	MessageType get_message_type() const;

	void set_message_text(const String &p_text);
	String get_message_text() const;

	VectorMessage();
	VectorMessage(MessageType p_type, const String &p_text);
};

VARIANT_ENUM_CAST(VectorMessage::MessageType);

