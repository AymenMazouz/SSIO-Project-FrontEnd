import { useCallback, useEffect, useRef, useState } from "react";
import { idsService, IDSPrediction } from "@/api/services/idsService";
import { useAlertStore, createAlertFromPrediction } from "@/stores/alertStore";

/**
 * Custom hook that manages the SSE stream for real-time IDS predictions.
 * Auto-generates security alerts for non-benign predictions.
 */
export function useIDSStream(enabled: boolean) {
  const [predictions, setPredictions] = useState<IDSPrediction[]>([]);
  const [connected, setConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const addAlert = useAlertStore((s) => s.addAlert);
  const MAX_BUFFER = 500; // keep last 500 predictions in memory

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const es = new EventSource(idsService.getStreamUrl());
    eventSourceRef.current = es;

    es.onopen = () => setConnected(true);

    es.onmessage = (event) => {
      try {
        const pred: IDSPrediction = JSON.parse(event.data);
        setPredictions((prev) => {
          const next = [pred, ...prev];
          return next.length > MAX_BUFFER ? next.slice(0, MAX_BUFFER) : next;
        });

        // Auto-generate alert for attacks
        if (pred.is_attack) {
          addAlert(createAlertFromPrediction(pred.prediction, pred.confidence));
        }
      } catch {
        // ignore malformed messages
      }
    };

    es.onerror = () => {
      setConnected(false);
      es.close();
      // auto-reconnect after 3s
      setTimeout(() => {
        if (enabled) connect();
      }, 3000);
    };
  }, [enabled]);

  useEffect(() => {
    if (enabled) {
      connect();
    } else {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setConnected(false);
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [enabled, connect]);

  const clear = useCallback(() => setPredictions([]), []);

  return { predictions, connected, clear };
}
