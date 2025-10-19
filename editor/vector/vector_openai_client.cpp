/**************************************************************************/
/*  vector_openai_client.cpp                                              */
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

#include "vector_openai_client.h"

#include "core/io/json.h"

void VectorOpenAIClient::_bind_methods() {
	ClassDB::bind_method(D_METHOD("set_api_key", "key"), &VectorOpenAIClient::set_api_key);
	ClassDB::bind_method(D_METHOD("get_api_key"), &VectorOpenAIClient::get_api_key);
	ClassDB::bind_method(D_METHOD("set_model", "model"), &VectorOpenAIClient::set_model);
	ClassDB::bind_method(D_METHOD("get_model"), &VectorOpenAIClient::get_model);
	ClassDB::bind_method(D_METHOD("clear_conversation"), &VectorOpenAIClient::clear_conversation);
}

void VectorOpenAIClient::set_api_key(const String &p_key) {
	api_key = p_key;
}

String VectorOpenAIClient::get_api_key() const {
	return api_key;
}

void VectorOpenAIClient::set_model(const String &p_model) {
	model = p_model;
}

String VectorOpenAIClient::get_model() const {
	return model;
}

String VectorOpenAIClient::_build_request_body(const String &p_user_message) {
	// Add user message to conversation history
	Message user_msg;
	user_msg.role = "user";
	user_msg.content = p_user_message;
	conversation_history.push_back(user_msg);

	// Build JSON request body
	Dictionary request_dict;
	request_dict["model"] = model;

	Array messages_array;
	for (const Message &msg : conversation_history) {
		Dictionary msg_dict;
		msg_dict["role"] = msg.role;
		msg_dict["content"] = msg.content;
		messages_array.push_back(msg_dict);
	}
	request_dict["messages"] = messages_array;
	request_dict["temperature"] = 0.7;
	request_dict["max_tokens"] = 2000;

	String json_string = JSON::stringify(request_dict);
	return json_string;
}

void VectorOpenAIClient::send_message(const String &p_message, const Callable &p_response_callback, const Callable &p_error_callback) {
	if (api_key.is_empty()) {
		if (p_error_callback.is_valid()) {
			p_error_callback.call("API key is not set. Please configure your OpenAI API key in the settings.");
		}
		return;
	}

	if (!http_request) {
		if (p_error_callback.is_valid()) {
			p_error_callback.call("HTTP request node is not set.");
		}
		return;
	}

	response_callback = p_response_callback;
	error_callback = p_error_callback;

	String request_body = _build_request_body(p_message);

	PackedStringArray headers;
	headers.push_back("Content-Type: application/json");
	headers.push_back("Authorization: Bearer " + api_key);

	Error err = http_request->request(api_endpoint, headers, HTTPClient::METHOD_POST, request_body);

	if (err != OK) {
		if (error_callback.is_valid()) {
			error_callback.call("Failed to send request: " + itos(err));
		}
	}
}

void VectorOpenAIClient::_on_request_completed(int p_result, int p_response_code, const PackedStringArray &p_headers, const PackedByteArray &p_body) {
	if (p_result != HTTPRequest::RESULT_SUCCESS) {
		if (error_callback.is_valid()) {
			error_callback.call("Request failed with result code: " + itos(p_result));
		}
		return;
	}

	if (p_response_code != 200) {
		String error_msg = "HTTP error: " + itos(p_response_code);
		if (p_body.size() > 0) {
			String body_str;
			body_str.append_utf8((const char *)p_body.ptr(), p_body.size());
			error_msg += "\n" + body_str;
		}
		if (error_callback.is_valid()) {
			error_callback.call(error_msg);
		}
		return;
	}

	String response_str;
	response_str.append_utf8((const char *)p_body.ptr(), p_body.size());

	// Parse JSON response
	JSON json;
	Error err = json.parse(response_str);
	if (err != OK) {
		if (error_callback.is_valid()) {
			error_callback.call("Failed to parse JSON response: " + json.get_error_message());
		}
		return;
	}

	Dictionary response_dict = json.get_data();

	if (!response_dict.has("choices") || !response_dict["choices"].is_array()) {
		if (error_callback.is_valid()) {
			error_callback.call("Invalid response format: missing 'choices' array");
		}
		return;
	}

	Array choices = response_dict["choices"];
	if (choices.size() == 0) {
		if (error_callback.is_valid()) {
			error_callback.call("No response choices returned");
		}
		return;
	}

	Dictionary first_choice = choices[0];
	if (!first_choice.has("message")) {
		if (error_callback.is_valid()) {
			error_callback.call("Invalid response format: missing 'message' in choice");
		}
		return;
	}

	Dictionary message_dict = first_choice["message"];
	if (!message_dict.has("content")) {
		if (error_callback.is_valid()) {
			error_callback.call("Invalid response format: missing 'content' in message");
		}
		return;
	}

	String assistant_response = message_dict["content"];

	// Add assistant response to conversation history
	Message assistant_msg;
	assistant_msg.role = "assistant";
	assistant_msg.content = assistant_response;
	conversation_history.push_back(assistant_msg);

	// Call success callback
	if (response_callback.is_valid()) {
		response_callback.call(assistant_response);
	}
}

void VectorOpenAIClient::clear_conversation() {
	conversation_history.clear();
}

Vector<VectorOpenAIClient::Message> VectorOpenAIClient::get_conversation_history() const {
	return conversation_history;
}

void VectorOpenAIClient::set_http_request_node(HTTPRequest *p_http_request) {
	if (http_request && http_request->is_connected("request_completed", callable_mp(this, &VectorOpenAIClient::_on_request_completed))) {
		http_request->disconnect("request_completed", callable_mp(this, &VectorOpenAIClient::_on_request_completed));
	}

	http_request = p_http_request;

	if (http_request) {
		http_request->connect("request_completed", callable_mp(this, &VectorOpenAIClient::_on_request_completed));
	}
}

VectorOpenAIClient::VectorOpenAIClient() {
}

VectorOpenAIClient::~VectorOpenAIClient() {
	if (http_request && http_request->is_connected("request_completed", callable_mp(this, &VectorOpenAIClient::_on_request_completed))) {
		http_request->disconnect("request_completed", callable_mp(this, &VectorOpenAIClient::_on_request_completed));
	}
}

