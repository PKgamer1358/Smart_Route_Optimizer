const API_URL = 'http://localhost:5000';

export interface NetworkNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface NetworkEdge {
  source: string;
  destination: string;
  distance: number;
  base_time: number;
  traffic: 'LOW' | 'MEDIUM' | 'HIGH' | 'SEVERE';
  multiplier: number;
  closed: boolean;
}

export interface NetworkResponse {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
}

export interface RouteNode {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface AlgoAnalytics {
  execution_time_ms: number;
  memory_usage_kb: number;
  nodes_visited: number;
}

export interface RouteResponse {
  path: RouteNode[];
  path_ids: string[];
  cost: number;
  distance_km: number;
  duration_min: number;
  traffic_score: number;
  balanced_score: number;
  steps: any[];
  analytics: AlgoAnalytics;
}

export interface ComparisonResult {
  found: boolean;
  cost?: number;
  distance_km?: number;
  duration_min?: number;
  path_ids?: string[];
  analytics: AlgoAnalytics;
}

export type ComparisonResponse = Record<'dijkstra' | 'astar' | 'floyd_warshall', ComparisonResult>;

export interface RecommendationDetail {
  found: boolean;
  path?: RouteNode[];
  path_ids?: string[];
  distance_km?: number;
  duration_min?: number;
  traffic_score?: number;
  balanced_score?: number;
  analytics?: AlgoAnalytics;
}

export interface RecommendationsResponse {
  fastest: RecommendationDetail;
  shortest: RecommendationDetail;
  least_traffic: RecommendationDetail;
  balanced: RecommendationDetail;
}

export interface StatusResponse {
  version: number;
  closed_count: number;
}

export const fetchNetwork = async (): Promise<NetworkResponse> => {
  const res = await fetch(`${API_URL}/api/network`);
  if (!res.ok) throw new Error('Failed to fetch road network');
  return res.json();
};

export const fetchRoute = async (
  origin: string,
  destination: string,
  algorithm: string,
  weightType: string
): Promise<RouteResponse> => {
  const res = await fetch(`${API_URL}/api/route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination, algorithm, weight_type: weightType })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to find route');
  }
  return res.json();
};

export const fetchCompareAll = async (
  origin: string,
  destination: string,
  weightType: string
): Promise<ComparisonResponse> => {
  const res = await fetch(`${API_URL}/api/compare-all`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination, weight_type: weightType })
  });
  if (!res.ok) throw new Error('Failed to fetch algorithm comparison');
  return res.json();
};

export const fetchRecommendations = async (
  origin: string,
  destination: string,
  algorithm: string
): Promise<RecommendationsResponse> => {
  const res = await fetch(`${API_URL}/api/recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination, algorithm })
  });
  if (!res.ok) throw new Error('Failed to fetch route recommendations');
  return res.json();
};

export const closeRoad = async (source: string, destination: string): Promise<StatusResponse> => {
  const res = await fetch(`${API_URL}/api/closure/close`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, destination })
  });
  if (!res.ok) throw new Error('Failed to close road');
  return res.json();
};

export const openRoad = async (source: string, destination: string): Promise<StatusResponse> => {
  const res = await fetch(`${API_URL}/api/closure/open`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, destination })
  });
  if (!res.ok) throw new Error('Failed to open road');
  return res.json();
};

export const updateTraffic = async (source: string, destination: string, level: string): Promise<StatusResponse> => {
  const res = await fetch(`${API_URL}/api/traffic/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, destination, level })
  });
  if (!res.ok) throw new Error('Failed to update traffic');
  return res.json();
};

export const fetchStatus = async (): Promise<StatusResponse> => {
  const res = await fetch(`${API_URL}/api/status`);
  if (!res.ok) throw new Error('Failed to fetch network status');
  return res.json();
};
