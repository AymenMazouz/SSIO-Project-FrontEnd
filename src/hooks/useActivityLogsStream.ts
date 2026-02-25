import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { storage } from '@/utils/storage';
import type { ActivityLog } from '@/api/types';

const MAX_BUFFER = 500;

/**
 * Custom hook that manages the SSE stream for real-time activity logs.
 * Uses @microsoft/fetch-event-source to pass the Authorization header.
 */
export function useActivityLogsStream(enabled: boolean) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [connected, setConnected] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const connect = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const token = storage.getToken();
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

    fetchEventSource(`${baseUrl}/logs/stream`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: ctrl.signal,
      onopen: async (response) => {
        if (response.ok) {
          setConnected(true);
        }
      },
      onmessage(ev) {
        if (ev.data) {
          try {
            const newLog: ActivityLog = JSON.parse(ev.data);
            setLogs((prev) => {
              const next = [newLog, ...prev];
              return next.length > MAX_BUFFER ? next.slice(0, MAX_BUFFER) : next;
            });
          } catch {
            // ignore malformed messages
          }
        }
      },
      onerror() {
        setConnected(false);
        // Returning undefined lets the library retry automatically
      },
      openWhenHidden: true,
    });
  }, []);

  useEffect(() => {
    if (enabled) {
      connect();
    } else {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      setConnected(false);
    }

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [enabled, connect]);

  const clear = useCallback(() => setLogs([]), []);

  return { logs, connected, clear };
}
