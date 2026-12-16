// The one way the frontend talks to the backend (frontend/CLAUDE.md).
// Calls only relative /api/... URLs; next.config forwards them to the backend.
// Request and response types must match docs/api/openapi.yaml.

/** The shared error format: Error schema in docs/api/openapi.yaml. */
export type ApiErrorBody = {
  code: string;
  message: string;
  details?: Record<string, string>;
};

/** Thrown for any failed call. `status` is 0 when no response arrived (network error or timeout). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string>;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

const DEFAULT_TIMEOUT_MS = 10_000;

type RequestOptions = Omit<RequestInit, "signal"> & { timeoutMs?: number };

function isErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as ApiErrorBody).code === "string" &&
    typeof (value as ApiErrorBody).message === "string"
  );
}

/**
 * Calls the backend through /api. Resolves with the parsed JSON body on 2xx.
 * Rejects with ApiError otherwise: the backend's {code, message, details} when it sent one,
 * NETWORK_ERROR or TIMEOUT when nothing came back.
 */
export async function apiFetch<T>(path: `/api/${string}`, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...init } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "include",
      headers: { Accept: "application/json", ...headers },
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === "AbortError";
    throw new ApiError(0, {
      code: timedOut ? "TIMEOUT" : "NETWORK_ERROR",
      message: timedOut ? "The server took too long to answer." : "Couldn't reach the server.",
    });
  } finally {
    clearTimeout(timer);
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      isErrorBody(body) ? body : { code: "HTTP_" + response.status, message: "Something went wrong." },
    );
  }
  return body as T;
}

/** Health schema in docs/api/openapi.yaml. */
export type Health = {
  status: "ok" | "degraded";
  db: "ok" | "down";
};

/** GET /api/health. Rejects with ApiError on 503, network errors and timeouts. */
export function getHealth(): Promise<Health> {
  return apiFetch<Health>("/api/health", { cache: "no-store" });
}
