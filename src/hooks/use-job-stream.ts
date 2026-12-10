"use client";

import { useEffect, useState } from "react";
import type { JobState } from "@/lib/vidora/types";
import { apiUrl, fetchJob } from "@/lib/client/download-client";

const TERMINAL = new Set(["completed", "failed", "cancelled"]);

export function useJobStream(jobId: string | null) {
  const [job, setJob] = useState<JobState | null>(null);
  const [connectionLost, setConnectionLost] = useState(false);

  useEffect(() => {
    if (!jobId) {
      setJob(null);
      setConnectionLost(false);
      return;
    }

    let disposed = false;
    let source: EventSource | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    setJob(null);
    setConnectionLost(false);

    fetchJob(jobId)
      .then((initial) => {
        if (!disposed) setJob(initial);
      })
      .catch(() => {
        if (!disposed) setConnectionLost(true);
      });

    const closeSource = () => {
      source?.close();
      source = null;
    };

    const startPolling = () => {
      if (pollTimer || disposed) return;
      pollTimer = setInterval(async () => {
        try {
          const state = await fetchJob(jobId);
          if (disposed) return;
          setJob(state);
          setConnectionLost(false);
          if (TERMINAL.has(state.status) && pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
          }
        } catch {
          if (!disposed) setConnectionLost(true);
        }
      }, 2000);
    };

    try {
      source = new EventSource(apiUrl(`/api/jobs/${jobId}/events`));

      source.addEventListener("progress", (event) => {
        if (disposed) return;
        try {
          const state = JSON.parse((event as MessageEvent).data) as JobState;
          setJob(state);
          setConnectionLost(false);
          if (TERMINAL.has(state.status)) {
            closeSource();
            if (pollTimer) {
              clearInterval(pollTimer);
              pollTimer = null;
            }
          }
        } catch {
          // ignore malformed event
        }
      });

      source.onerror = () => {
        if (disposed) return;
        closeSource();
        startPolling();
      };
    } catch {
      startPolling();
    }

    return () => {
      disposed = true;
      closeSource();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [jobId]);

  return { job, connectionLost };
}
