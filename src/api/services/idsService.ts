import axios from 'axios';

const IDS_BASE_URL = import.meta.env.VITE_IDS_BASE_URL ?? '/ids';

const idsApi = axios.create({
  baseURL: IDS_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// ── Types ──────────────────────────────────────────────
export interface IDSHealthResponse {
  status: string;
  model_loaded: boolean;
  generator_loaded: boolean;
  is_running: boolean;
}

export interface IDSStatsResponse {
  total_flows: number;
  total_attacks: number;
  attack_rate: number;
  is_running: boolean;
}

export interface IDSPrediction {
  prediction: string;
  is_attack: boolean;
  confidence: number;
  timestamp: string;
  flow?: Record<string, unknown>;
  flow_features?: Record<string, unknown>;
}

export interface IDSPredictionsResponse {
  total: number;
  predictions: IDSPrediction[];
}

// ── Service ────────────────────────────────────────────
export const idsService = {
  /** Health check */
  getHealth: async (): Promise<IDSHealthResponse> => {
    const { data } = await idsApi.get('/health');
    return data;
  },

  /** Global stats */
  getStats: async (): Promise<IDSStatsResponse> => {
    const { data } = await idsApi.get('/stats');
    return data;
  },

  /** Fetch predictions */
  getPredictions: async (
    limit: number = 100,
    onlyAttacks: boolean = false
  ): Promise<IDSPredictionsResponse> => {
    const { data } = await idsApi.get('/predictions', {
      params: { limit, only_attacks: onlyAttacks },
    });
    return data;
  },

  /** Start generation */
  start: async (): Promise<{ status: string }> => {
    const { data } = await idsApi.post('/start');
    return data;
  },

  /** Stop generation */
  stop: async (): Promise<{ status: string }> => {
    const { data } = await idsApi.post('/stop');
    return data;
  },

  /** Reset stats & history */
  reset: async (): Promise<{ status: string }> => {
    const { data } = await idsApi.post('/reset');
    return data;
  },

  /** SSE stream URL */
  getStreamUrl: (): string => `${IDS_BASE_URL}/stream_predictions`,
};
