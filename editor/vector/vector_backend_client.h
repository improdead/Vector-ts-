/**************************************************************************/
/*  vector_backend_client.h                                               */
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

#include "core/object/ref_counted.h"
#include "scene/main/http_request.h"

class VectorBackendClient : public RefCounted {
	GDCLASS(VectorBackendClient, RefCounted);

public:
	enum Mode {
		MODE_ASK,      // Query project information
		MODE_COMPOSER, // Generate scenes/scripts
	};

private:
	String backend_url = "http://localhost:3000/api";
	Mode current_mode = MODE_COMPOSER;
	bool is_connected = false;

	HTTPRequest *http_request = nullptr;
	Callable response_callback;
	Callable error_callback;

	void _on_request_completed(int p_result, int p_response_code, const PackedStringArray &p_headers, const PackedByteArray &p_body);
	String _parse_response(const PackedByteArray &p_body);

protected:
	static void _bind_methods();

public:
	void set_backend_url(const String &p_url);
	String get_backend_url() const;

	void set_mode(Mode p_mode);
	Mode get_mode() const;

	void check_connection(const Callable &p_callback);
	
	// Ask mode: Query project information
	void query_project(const String &p_query, const Callable &p_response_callback, const Callable &p_error_callback);
	
	// Composer mode: Generate scenes/scripts
	void generate_content(const String &p_prompt, const Callable &p_response_callback, const Callable &p_error_callback);

	void set_http_request_node(HTTPRequest *p_http_request);

	VectorBackendClient();
	~VectorBackendClient();
};

