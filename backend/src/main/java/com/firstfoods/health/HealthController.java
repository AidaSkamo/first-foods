package com.firstfoods.health;

import java.sql.Connection;
import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * GET /api/health, as described in docs/api/openapi.yaml.
 * Public (no login). Returns 200 when the database answers, 503 when it doesn't.
 */
@RestController
@RequestMapping("/api/health")
public class HealthController {

	private static final Logger log = LoggerFactory.getLogger(HealthController.class);
	private static final int DB_CHECK_TIMEOUT_SECONDS = 2;

	private final DataSource dataSource;

	public HealthController(DataSource dataSource) {
		this.dataSource = dataSource;
	}

	@GetMapping
	public ResponseEntity<HealthResponse> health() {
		if (databaseIsUp()) {
			return ResponseEntity.ok(HealthResponse.up());
		}
		return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(HealthResponse.databaseDown());
	}

	private boolean databaseIsUp() {
		try (Connection connection = dataSource.getConnection()) {
			return connection.isValid(DB_CHECK_TIMEOUT_SECONDS);
		} catch (Exception e) {
			log.warn("Health check: database not reachable ({})", e.getClass().getSimpleName());
			return false;
		}
	}
}
