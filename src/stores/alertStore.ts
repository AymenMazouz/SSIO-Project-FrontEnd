import { create } from "zustand";
import { mockAlerts } from "@/data/mockData";

export interface Alert {
  id: string;
  date: string;
  type: string;
  severity: string;
  description: string;
  status: string;
}

interface AlertStore {
  alerts: Alert[];
  addAlert: (alert: Alert) => void;
  removeAlert: (id: string) => void;
  updateAlert: (id: string, updates: Partial<Alert>) => void;
}

// Compteur auto-incrémenté pour les IDs
let alertCounter = mockAlerts.length + 1;

export function generateAlertId(): string {
  const id = `ALT${String(alertCounter).padStart(3, "0")}`;
  alertCounter++;
  return id;
}

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * Mappe un type de prédiction IDS vers une sévérité d'alerte.
 */
export function mapAttackToSeverity(prediction: string, confidence: number): string {
  // Types critiques connus
  const critical = ["backdoor", "exploits", "worms", "shellcode"];
  const high = ["dos", "ddos", "fuzzers", "reconnaissance"];

  const lower = prediction.toLowerCase();

  if (critical.some((c) => lower.includes(c))) return "Critique";
  if (high.some((h) => lower.includes(h))) return "Haute";
  if (confidence > 0.9) return "Haute";
  if (confidence > 0.7) return "Moyenne";
  return "Basse";
}

/**
 * Crée une alerte de sécurité à partir d'une prédiction IDS.
 */
export function createAlertFromPrediction(prediction: string, confidence: number): Alert {
  return {
    id: generateAlertId(),
    date: formatNow(),
    type: "Sécurité",
    severity: mapAttackToSeverity(prediction, confidence),
    description: `Intrusion détectée : ${prediction} (confiance ${(confidence * 100).toFixed(1)}%)`,
    status: "Non traité",
  };
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [...mockAlerts] as Alert[],

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts],
    })),

  removeAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.filter((a) => a.id !== id),
    })),

  updateAlert: (id, updates) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),
}));
