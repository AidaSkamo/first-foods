package com.firstfoods.common;

import java.util.Map;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * The single error format for every endpoint (Error schema in docs/api/openapi.yaml).
 * {@code code} is a stable UPPER_SNAKE_CASE string, {@code message} is safe to show to users,
 * {@code details} is optional and left out of the JSON when empty.
 */
@JsonInclude(JsonInclude.Include.NON_EMPTY)
public record ErrorResponse(String code, String message, Map<String, String> details) {

	public static ErrorResponse of(String code, String message) {
		return new ErrorResponse(code, message, null);
	}
}
