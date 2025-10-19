/**************************************************************************/
/*  vector_backend_client.cpp                                             */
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

#include "vector_backend_client.h"

#include "core/io/json.h"

void VectorBackendClient::_bind_methods() {
	ClassDB::bind_method(D_METHOD("set_backend_url", "url"), &VectorBackendClient::set_backend_url);
	ClassDB::bind_method(D_METHOD("get_backend_url"), &VectorBackendClient::get_backend_url);
	// Note: set_mode and get_mode are not bound to avoid enum binding complexity
	// They are only used internally in C++
}

void VectorBackendClient::set_backend_url(const String &p_url) {
	backend_url = p_url;
}

String VectorBackendClient::get_backend_url() const {
	return backend_url;
}

void VectorBackendClient::set_mode(Mode p_mode) {
	current_mode = p_mode;
}

VectorBackendClient::Mode VectorBackendClient::get_mode() const {
	return current_mode;
}

void VectorBackendClient::check_connection(const Callable &p_callback) {
	if (!http_request) {
		if (p_callback.is_valid()) {
			p_callback.call(false);
		}
		return;
	}

	response_callback = p_callback;

	String url = backend_url + "/health";
	PackedStringArray headers;
	headers.push_back("Content-Type: application/json");

	Error err = http_request->request(url, headers, HTTPClient::METHOD_GET);
	if (err != OK) {
		if (p_callback.is_valid()) {
			p_callback.call(false);
		}
	}
}

void VectorBackendClient::query_project(const String &p_query, const Callable &p_response_callback, const Callable &p_error_callback) {
	if (!http_request) {
		if (p_error_callback.is_valid()) {
			p_error_callback.call("HTTP request node is not set.");
		}
		return;
	}

	response_callback = p_response_callback;
	error_callback = p_error_callback;

	// Build request body for project query
	Dictionary request_dict;
	request_dict["query"] = p_query;

	String request_body = JSON::stringify(request_dict);
	PackedStringArray headers;
	headers.push_back("Content-Type: application/json");

	String url = backend_url + "/project/query";
	Error err = http_request->request(url, headers, HTTPClient::METHOD_POST, request_body);

	if (err != OK) {
		if (error_callback.is_valid()) {
			error_callback.call("Failed to send request: " + itos(err));
		}
	}
}

void VectorBackendClient::generate_content(const String &p_prompt, const Callable &p_response_callback, const Callable &p_error_callback) {
	if (!http_request) {
		if (p_error_callback.is_valid()) {
			p_error_callback.call("HTTP request node is not set.");
		}
		return;
	}

	response_callback = p_response_callback;
	error_callback = p_error_callback;

	// Build request body for generation
	Dictionary request_dict;
	request_dict["prompt"] = p_prompt;

	String request_body = JSON::stringify(request_dict);
	PackedStringArray headers;
	headers.push_back("Content-Type: application/json");

	String url = backend_url + "/ai/compose";
	Error err = http_request->request(url, headers, HTTPClient::METHOD_POST, request_body);

	if (err != OK) {
		if (error_callback.is_valid()) {
			error_callback.call("Failed to send request: " + itos(err));
		}
	}
}

void VectorBackendClient::_on_request_completed(int p_result, int p_response_code, const PackedStringArray &p_headers, const PackedByteArray &p_body) {
	if (p_result != HTTPRequest::RESULT_SUCCESS) {
		if (error_callback.is_valid()) {
			error_callback.call("Request failed with result code: " + itos(p_result));
		}
		return;
	}

	if (p_response_code < 200 || p_response_code >= 300) {
		String error_msg = "HTTP error: " + itos(p_response_code);
		if (p_body.size() > 0) {
			String body_str = _parse_response(p_body);
			error_msg += "\n" + body_str;
		}
		if (error_callback.is_valid()) {
			error_callback.call(error_msg);
		}
		return;
	}

	String response_str = _parse_response(p_body);

	if (response_callback.is_valid()) {
		response_callback.call(response_str);
	}
}

String VectorBackendClient::_parse_response(const PackedByteArray &p_body) {
	if (p_body.size() == 0) {
		return String();
	}
	// Convert PackedByteArray to String using static utf8 method
	return String::utf8((const char *)p_body.ptr(), p_body.size());
}

void VectorBackendClient::set_http_request_node(HTTPRequest *p_http_request) {
	http_request = p_http_request;
	if (http_request) {
		http_request->connect("request_completed", callable_mp(this, &VectorBackendClient::_on_request_completed));
	}
}

VectorBackendClient::VectorBackendClient() {
}

VectorBackendClient::~VectorBackendClient() {
}

