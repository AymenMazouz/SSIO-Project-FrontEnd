import type { IDSPrediction } from "@/api/services/idsService";

function normalizeKey(value: string): string {
  return value.replace(/[\s_]/g, "").toLowerCase();
}

function findValueInRecord(
  record: Record<string, unknown> | undefined,
  keys: string[]
): unknown {
  if (!record) return undefined;

  const normalizedRecord = new Map<string, unknown>();
  Object.entries(record).forEach(([k, v]) => {
    normalizedRecord.set(normalizeKey(k), v);
  });

  for (const key of keys) {
    const direct = record[key];
    if (direct !== undefined && direct !== null) return direct;

    const normalized = normalizedRecord.get(normalizeKey(key));
    if (normalized !== undefined && normalized !== null) return normalized;
  }

  return undefined;
}

export function getPredictionValue(prediction: IDSPrediction, keys: string[]): unknown {
  const fromFeatures = findValueInRecord(prediction.flow_features, keys);
  if (fromFeatures !== undefined) return fromFeatures;
  const fromFlow = findValueInRecord(prediction.flow, keys);
  if (fromFlow !== undefined) return fromFlow;

  return findValueInRecord(prediction as unknown as Record<string, unknown>, keys);
}

export function getPredictionNumber(
  prediction: IDSPrediction,
  keys: string[]
): number | undefined {
  const value = getPredictionValue(prediction, keys);
  if (typeof value === "string") {
    const normalized = value.replace(",", ".");
    const parsedString = Number(normalized);
    return Number.isFinite(parsedString) ? parsedString : undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function getPredictionProtocol(prediction: IDSPrediction): string {
  const value = getPredictionValue(prediction, ["Protocol Type", "Protocol_Type", "Protocol"]);
  if (value === undefined || value === null) return "N/A";

  const asNumber = Number(value);
  if (!Number.isNaN(asNumber)) {
    if (asNumber === 6) return "TCP";
    if (asNumber === 17) return "UDP";
    if (asNumber === 1) return "ICMP";
    return String(asNumber);
  }

  return String(value);
}

export function formatOptionalNumber(
  value: number | undefined,
  options?: { decimals?: number; suffix?: string }
): string {
  if (value === undefined) return "N/A";
  const decimals = options?.decimals ?? 2;
  const suffix = options?.suffix ?? "";
  return `${value.toFixed(decimals)}${suffix}`;
}

export const IDS_TABLE_FEATURES: Array<{ key: string; label: string; aliases: string[]; decimals?: number; suffix?: string }> = [
  { key: "protocol", label: "Protocole", aliases: ["Protocol Type", "Protocol_Type", "Protocol"] },
  { key: "flow_duration", label: "Durée flux", aliases: ["flow_duration", "Duration"], decimals: 0, suffix: " ms" },
  { key: "rate", label: "Rate", aliases: ["Rate", "Srate", "Drate"], decimals: 1 },
  { key: "header_length", label: "Header Length", aliases: ["Header_Length", "Header Length"], decimals: 0 },
  { key: "iat", label: "IAT", aliases: ["IAT"], decimals: 3 },
  { key: "tot_size", label: "Tot Size", aliases: ["Tot size", "Tot_sum", "Tot sum"], decimals: 0 },
  { key: "syn_count", label: "SYN Count", aliases: ["syn_count", "syn_flag_number"], decimals: 0 },
  { key: "ack_count", label: "ACK Count", aliases: ["ack_count", "ack_flag_number"], decimals: 0 },
];

export function getPredictionFeatureMap(prediction: IDSPrediction): Record<string, unknown> {
  const map: Record<string, unknown> = {};
  if (prediction.flow && typeof prediction.flow === "object") {
    Object.assign(map, prediction.flow);
  }
  if (prediction.flow_features && typeof prediction.flow_features === "object") {
    Object.assign(map, prediction.flow_features);
  }
  return map;
}

export function toFeatureExportKey(key: string): string {
  return `feature_${normalizeKey(key)}`;
}

export function toFeatureExportLabel(key: string): string {
  return `Feature: ${key}`;
}

export function formatUnknownValue(value: unknown): string {
  if (value === null || value === undefined) return "N/A";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(4);
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}