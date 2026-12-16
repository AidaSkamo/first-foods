"use client";

import { useEffect, useState } from "react";

import { getHealth } from "@/lib/api";

import styles from "./BackendStatus.module.css";

// The free backend host sleeps when idle and can take 30–60+ seconds to wake,
// so keep retrying quietly until it answers.
const RETRY_MS = 10_000;

type Status = "connecting" | "ok";

export function BackendStatus() {
  const [status, setStatus] = useState<Status>("connecting");

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function check() {
      try {
        const health = await getHealth();
        if (cancelled) return;
        if (health.status === "ok") {
          setStatus("ok");
          return;
        }
      } catch {
        // 503, network error or timeout: still connecting.
      }
      if (!cancelled) {
        setStatus("connecting");
        timer = setTimeout(check, RETRY_MS);
      }
    }

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <p className={styles.status} data-state={status} data-testid="backend-status" role="status" aria-live="polite">
      <span className={styles.dot} aria-hidden="true" />
      {status === "ok" ? "Backend: OK" : "Backend: connecting…"}
    </p>
  );
}
