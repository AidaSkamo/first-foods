package com.firstfoods.health;

/** Matches the Health schema in docs/api/openapi.yaml. */
public record HealthResponse(String status, String db) {

	static HealthResponse up() {
		return new HealthResponse("ok", "ok");
	}

	static HealthResponse databaseDown() {
		return new HealthResponse("degraded", "down");
	}
}
