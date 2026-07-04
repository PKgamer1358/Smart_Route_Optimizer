/**
 * dijkstra.ts
 * ===========
 * Algorithm  : Dijkstra's Single-Source Shortest Path (SSSP)
 * Complexity  : O((V + E) log V)  — binary min-heap priority queue
 * Data struct : Adjacency list + Min-Heap (via sorted array as simulation)
 *
 * WHY Dijkstra?
 *   Road networks are weighted directed graphs with non-negative edge weights
 *   (distance or travel-time). Dijkstra guarantees optimal shortest paths in
 *   O((V+E) log V) — far better than Bellman-Ford's O(VE) for dense city graphs.
 *
 * WHERE used?
 *   1. Internally by OSRM API for real road routing (external).
 *   2. HERE — explicitly on a simplified 25-node Bengaluru landmark graph
 *      to produce a step-by-step trace that is animated in the AlgoStepPanel.
 *   3. The trace also serves as the "algorithm explanation" for the lecture.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Graph Definition  — 25 key Bengaluru landmarks as nodes
// ─────────────────────────────────────────────────────────────────────────────

export interface GraphNode {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

export interface GraphEdge {
  to: string;
  weight: number;   // travel time in minutes (free-flow)
  distance: number; // km
}

export const BENGALURU_NODES: GraphNode[] = [
  { id: 'majestic',        label: 'Majestic',           lat: 12.9777, lon: 77.5726 },
  { id: 'silk_board',      label: 'Silk Board',          lat: 12.9172, lon: 77.6228 },
  { id: 'mg_road',         label: 'MG Road',             lat: 12.9759, lon: 77.6060 },
  { id: 'kr_puram',        label: 'KR Puram',            lat: 12.9907, lon: 77.6829 },
  { id: 'hebbal',          label: 'Hebbal',              lat: 13.0354, lon: 77.5988 },
  { id: 'marathahalli',    label: 'Marathahalli',        lat: 12.9569, lon: 77.7011 },
  { id: 'electronic_city', label: 'Electronic City',     lat: 12.8352, lon: 77.6758 },
  { id: 'yeshwanthpur',    label: 'Yeshwanthpur',        lat: 13.0258, lon: 77.5449 },
  { id: 'indiranagar',     label: 'Indiranagar',         lat: 12.9784, lon: 77.6408 },
  { id: 'koramangala',     label: 'Koramangala',         lat: 12.9352, lon: 77.6245 },
  { id: 'whitefield',      label: 'Whitefield',          lat: 12.9698, lon: 77.7499 },
  { id: 'jayanagar',       label: 'Jayanagar',           lat: 12.9290, lon: 77.5852 },
  { id: 'btm_layout',      label: 'BTM Layout',          lat: 12.9165, lon: 77.6101 },
  { id: 'rajajinagar',     label: 'Rajajinagar',         lat: 12.9977, lon: 77.5476 },
  { id: 'domlur',          label: 'Domlur',              lat: 12.9601, lon: 77.6398 },
  { id: 'nagawara',        label: 'Nagawara',            lat: 13.0455, lon: 77.6260 },
  { id: 'banashankari',    label: 'Banashankari',        lat: 12.9215, lon: 77.5702 },
  { id: 'vijayanagar',     label: 'Vijayanagar',         lat: 12.9722, lon: 77.5360 },
  { id: 'hsr_layout',      label: 'HSR Layout',          lat: 12.9116, lon: 77.6473 },
  { id: 'yelahanka',       label: 'Yelahanka',           lat: 13.1003, lon: 77.5963 },
  { id: 'kengeri',         label: 'Kengeri',             lat: 12.9128, lon: 77.4824 },
  { id: 'doddaballapur',   label: 'Doddaballapur Rd',   lat: 13.0534, lon: 77.5360 },
  { id: 'old_airport',     label: 'Old Airport Rd',      lat: 12.9601, lon: 77.6540 },
  { id: 'jp_nagar',        label: 'JP Nagar',            lat: 12.9064, lon: 77.5857 },
  { id: 'tin_factory',     label: 'Tin Factory',         lat: 12.9966, lon: 77.6609 },
];

// Adjacency list: [nodeId] → edges
// Weights are estimated free-flow travel times in minutes
const RAW_EDGES: [string, string, number, number][] = [
  // [from, to, timeMin, distKm]
  ['majestic',        'mg_road',         15, 4.5],
  ['majestic',        'rajajinagar',     10, 3.2],
  ['majestic',        'yeshwanthpur',    18, 5.8],
  ['majestic',        'jayanagar',       22, 7.1],
  ['majestic',        'vijayanagar',     20, 6.0],
  ['mg_road',         'indiranagar',     12, 3.8],
  ['mg_road',         'domlur',          14, 4.2],
  ['mg_road',         'silk_board',      35, 11.5],
  ['indiranagar',     'kr_puram',        18, 5.5],
  ['indiranagar',     'domlur',          8,  2.4],
  ['indiranagar',     'old_airport',     12, 3.6],
  ['indiranagar',     'tin_factory',     20, 6.2],
  ['kr_puram',        'marathahalli',    15, 4.8],
  ['kr_puram',        'tin_factory',     12, 3.9],
  ['kr_puram',        'whitefield',      28, 9.0],
  ['marathahalli',    'whitefield',      18, 5.6],
  ['marathahalli',    'silk_board',      25, 8.2],
  ['marathahalli',    'hsr_layout',      20, 6.4],
  ['silk_board',      'btm_layout',      12, 3.5],
  ['silk_board',      'electronic_city', 30, 10.2],
  ['silk_board',      'koramangala',     10, 3.0],
  ['silk_board',      'hsr_layout',      14, 4.4],
  ['koramangala',     'btm_layout',      8,  2.5],
  ['koramangala',     'domlur',          12, 3.8],
  ['btm_layout',      'jayanagar',       10, 3.2],
  ['btm_layout',      'banashankari',    15, 4.8],
  ['jayanagar',       'banashankari',    10, 3.0],
  ['jayanagar',       'jp_nagar',        12, 3.8],
  ['banashankari',    'jp_nagar',        8,  2.5],
  ['banashankari',    'kengeri',         25, 8.0],
  ['yeshwanthpur',    'rajajinagar',     8,  2.5],
  ['yeshwanthpur',    'hebbal',          20, 6.5],
  ['yeshwanthpur',    'doddaballapur',   15, 4.8],
  ['hebbal',          'nagawara',        15, 4.8],
  ['hebbal',          'yelahanka',       25, 8.0],
  ['nagawara',        'tin_factory',     15, 4.7],
  ['tin_factory',     'kr_puram',        10, 3.2],
  ['old_airport',     'domlur',          8,  2.4],
  ['electronic_city', 'hsr_layout',      20, 6.5],
  ['vijayanagar',     'rajajinagar',     8,  2.4],
  ['vijayanagar',     'kengeri',         20, 6.5],
];

// Build bidirectional adjacency list
const buildAdjacency = (): Record<string, GraphEdge[]> => {
  const adj: Record<string, GraphEdge[]> = {};
  BENGALURU_NODES.forEach(n => { adj[n.id] = []; });
  RAW_EDGES.forEach(([from, to, time, dist]) => {
    adj[from].push({ to, weight: time, distance: dist });
    adj[to].push({ to: from, weight: time, distance: dist }); // bidirectional
  });
  return adj;
};

// ─────────────────────────────────────────────────────────────────────────────
// Min-Heap Priority Queue (binary heap) — O(log n) push/pop
// ─────────────────────────────────────────────────────────────────────────────

interface HeapItem { node: string; cost: number; }

class MinHeap {
  private heap: HeapItem[] = [];

  push(item: HeapItem) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop(): HeapItem | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  get size() { return this.heap.length; }
  snapshot(): HeapItem[] { return [...this.heap].sort((a, b) => a.cost - b.cost).slice(0, 5); }

  private _bubbleUp(i: number) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].cost <= this.heap[i].cost) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  private _sinkDown(i: number) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.heap[l].cost < this.heap[smallest].cost) smallest = l;
      if (r < n && this.heap[r].cost < this.heap[smallest].cost) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Dijkstra Step Record — for animated trace panel
// ─────────────────────────────────────────────────────────────────────────────

export interface DijkstraRelaxation {
  edge: string;       // "A → B"
  old_cost: string;
  new_cost: string;
  relaxed: boolean;   // true if distance was improved
}

export interface DijkstraStep {
  step: number;
  visiting: string;       // node label being processed
  visiting_id: string;
  relaxations: DijkstraRelaxation[];
  pq_state: { node: string; cost: string }[];
  dist_so_far: string;    // distance to this node
}

export interface DijkstraResult {
  path: string[];         // node IDs
  pathLabels: string[];   // human labels
  totalTimeMin: number;
  totalDistKm: number;
  steps: DijkstraStep[];  // animation trace
  found: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Dijkstra function
// ─────────────────────────────────────────────────────────────────────────────

export function runDijkstra(
  sourceId: string,
  targetId: string,
  trafficMultiplier = 1.0,
): DijkstraResult {
  const adj = buildAdjacency();
  const nodeMap = Object.fromEntries(BENGALURU_NODES.map(n => [n.id, n]));

  // Distance and previous maps
  const dist: Record<string, number> = {};
  const distKm: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();

  BENGALURU_NODES.forEach(n => {
    dist[n.id] = Infinity;
    distKm[n.id] = 0;
    prev[n.id] = null;
  });
  dist[sourceId] = 0;

  const pq = new MinHeap();
  pq.push({ node: sourceId, cost: 0 });

  const steps: DijkstraStep[] = [];
  let stepCount = 0;

  while (pq.size > 0) {
    const { node: u, cost: uCost } = pq.pop()!;
    if (visited.has(u)) continue;
    visited.add(u);

    if (uCost > dist[u]) continue; // stale entry

    const relaxations: DijkstraRelaxation[] = [];

    for (const edge of adj[u]) {
      const v = edge.to;
      if (visited.has(v)) continue;
      const edgeWeight = edge.weight * trafficMultiplier;
      const newDist = dist[u] + edgeWeight;
      const old = dist[v];
      const relaxed = newDist < old;

      relaxations.push({
        edge: `${nodeMap[u]?.label ?? u} → ${nodeMap[v]?.label ?? v}`,
        old_cost: old === Infinity ? '∞' : old.toFixed(1) + ' min',
        new_cost: newDist.toFixed(1) + ' min',
        relaxed,
      });

      if (relaxed) {
        dist[v] = newDist;
        distKm[v] = distKm[u] + edge.distance;
        prev[v] = u;
        pq.push({ node: v, cost: newDist });
      }
    }

    stepCount++;
    steps.push({
      step: stepCount,
      visiting: nodeMap[u]?.label ?? u,
      visiting_id: u,
      relaxations,
      pq_state: pq.snapshot().map(i => ({
        node: nodeMap[i.node]?.label ?? i.node,
        cost: i.cost.toFixed(1) + 'm',
      })),
      dist_so_far: dist[u] === Infinity ? '∞' : dist[u].toFixed(1) + ' min',
    });

    if (u === targetId) break; // early exit once target is settled
  }

  // Reconstruct path
  const path: string[] = [];
  let cur: string | null = targetId;
  while (cur !== null) {
    path.unshift(cur);
    cur = prev[cur] ?? null;
  }

  const found = path[0] === sourceId && dist[targetId] !== Infinity;

  return {
    path,
    pathLabels: path.map(id => nodeMap[id]?.label ?? id),
    totalTimeMin: found ? Math.round(dist[targetId]) : 0,
    totalDistKm: found ? Math.round(distKm[targetId] * 10) / 10 : 0,
    steps,
    found,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Find closest graph node to a lat/lon (used to snap user's route to graph)
// ─────────────────────────────────────────────────────────────────────────────

import { haversine } from './metroData';

export function snapToGraph(lat: number, lon: number): GraphNode {
  return BENGALURU_NODES.reduce((best, n) =>
    haversine(lat, lon, n.lat, n.lon) < haversine(lat, lon, best.lat, best.lon) ? n : best
  );
}
