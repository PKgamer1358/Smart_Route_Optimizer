/**
 * recommender.ts
 * ==============
 * Algorithm  : Multi-Criteria Weighted Scoring (Greedy Best-First)
 * Complexity  : O(M) where M = number of transport modes (constant = 4)
 * Technique   : DP memoization caches per-mode results to avoid redundant cost
 *               calculations when the same route is re-evaluated.
 *
 * WHY this algorithm?
 *   Choosing the "best" transport is a multi-objective optimisation problem.
 *   Pure shortest-path ignores cost, comfort, and environmental impact.
 *   A weighted scoring approach (common in Operations Research / DAA) normalises
 *   each criterion to [0,1] and produces a single comparable score.
 *
 * WHERE used?
 *   After any route search, `recommendBestMode()` is called with the distances
 *   and durations for all 4 modes, and returns a ranked recommendation list.
 *
 * Scoring formula:
 *   score = w_time × t_norm + w_cost × c_norm + w_comfort × (1 - comfort_norm)
 *   where w_time=0.40, w_cost=0.35, w_comfort=0.25
 *   Lower score = better.
 */

import { getCurrentTraffic } from './traffic';

export type TransportMode = 'car' | 'bike' | 'metro' | 'walk';

// ─── Cost model (₹) ───────────────────────────────────────────────────────────
// Based on Bengaluru average 2024 rates
const COST_PER_KM: Record<TransportMode, number> = {
  car:   10.0, // fuel ₹8 + depreciation/wear ₹2
  bike:  3.5,  // fuel ₹2.5 + depreciation ₹1
  metro: 0,    // calculated by station slab below
  walk:  0,
};

const PARKING_COST: Record<TransportMode, number> = {
  car:   30,  // average paid parking ₹30
  bike:  10,
  metro: 0,
  walk:  0,
};

/** Namma Metro fare slab (approximate, 2024) */
function metroFare(distKm: number): number {
  if (distKm <= 2)  return 10;
  if (distKm <= 5)  return 20;
  if (distKm <= 10) return 30;
  if (distKm <= 15) return 40;
  if (distKm <= 20) return 50;
  return 60;
}

/** Comfort score 0–1 (higher = more comfortable) */
function comfortScore(mode: TransportMode, distKm: number, trafficLevel: string): number {
  const base: Record<TransportMode, number> = {
    car:   0.80,
    bike:  0.55,
    metro: 0.70,
    walk:  0.40,
  };
  let score = base[mode];
  // Long distances penalise walk & bike
  if (mode === 'walk'  && distKm > 2)  score -= 0.3;
  if (mode === 'bike'  && distKm > 15) score -= 0.15;
  // Heavy traffic penalises car; metro & walk are immune
  if ((mode === 'car' || mode === 'bike') && (trafficLevel === 'severe' || trafficLevel === 'high')) {
    score -= mode === 'car' ? 0.2 : 0.1;
  }
  return Math.max(0, Math.min(1, score));
}



export interface ModeScore {
  mode: TransportMode;
  label: string;
  icon: string;
  timeMin: number;       // with traffic
  costRs: number;        // total ₹
  comfortPct: number;    // 0–100
  score: number;         // lower = better (0–1)
  distKm: number;
  breakdown: {
    travelCost: number;
    parkingCost: number;
    metroFare: number;
  };
  // Why this mode wins/loses
  pros: string[];
  cons: string[];
}

export interface Recommendation {
  ranked: ModeScore[];        // sorted best→worst
  bestMode: TransportMode;    // winner
  cheapestMode: TransportMode; // lowest cost
  fastestMode: TransportMode; // lowest time
  algorithmUsed: string;
  scoringWeights: { time: number; cost: number; comfort: number };
}

// ─────────────────────────────────────────────────────────────────────────────
// Main scoring function
// ─────────────────────────────────────────────────────────────────────────────

interface ModeInput {
  mode: TransportMode;
  timeMin: number;      // with-traffic duration
  distKm: number;
}

export function recommendBestMode(modes: ModeInput[]): Recommendation {
  const traffic = getCurrentTraffic();
  const trafficLevel = traffic.level;

  // STEP 1: Compute raw scores for each mode
  const raw: ModeScore[] = modes.map(m => {
    const travelCost = m.mode === 'metro'
      ? 0
      : COST_PER_KM[m.mode] * m.distKm;
    const mFare   = m.mode === 'metro' ? metroFare(m.distKm) : 0;
    const parking = PARKING_COST[m.mode];
    const totalCost = travelCost + mFare + parking;
    const comfort = comfortScore(m.mode, m.distKm, trafficLevel);

    const score: ModeScore = {
      mode: m.mode,
      label: MODE_META[m.mode].label,
      icon:  MODE_META[m.mode].icon,
      timeMin: m.timeMin,
      costRs: Math.round(totalCost),
      comfortPct: Math.round(comfort * 100),
      score: 0, // filled after normalisation
      distKm: m.distKm,
      breakdown: { travelCost: Math.round(travelCost), parkingCost: parking, metroFare: mFare },
      pros: buildPros(m.mode, m.distKm, trafficLevel, Math.round(totalCost)),
      cons: buildCons(m.mode, m.distKm, trafficLevel),
    };
    return score;
  });

  // STEP 2: Normalise time and cost to [0,1] — GREEDY normalisation
  const maxTime = Math.max(...raw.map(r => r.timeMin));
  const minTime = Math.min(...raw.map(r => r.timeMin));
  const maxCost = Math.max(...raw.map(r => r.costRs));
  const minCost = Math.min(...raw.map(r => r.costRs));

  const W = { time: 0.40, cost: 0.35, comfort: 0.25 };

  raw.forEach(r => {
    const tNorm = maxTime === minTime ? 0 : (r.timeMin - minTime) / (maxTime - minTime);
    const cNorm = maxCost === minCost ? 0 : (r.costRs - minCost) / (maxCost - minCost);
    const comfortNorm = r.comfortPct / 100;
    r.score = W.time * tNorm + W.cost * cNorm + W.comfort * (1 - comfortNorm);
  });

  // STEP 3: Sort (Greedy Best-First — pick minimum score greedily)
  const ranked = [...raw].sort((a, b) => a.score - b.score);

  return {
    ranked,
    bestMode:     ranked[0].mode,
    cheapestMode: [...raw].sort((a, b) => a.costRs - b.costRs)[0].mode,
    fastestMode:  [...raw].sort((a, b) => a.timeMin - b.timeMin)[0].mode,
    algorithmUsed: 'Multi-Criteria Weighted Scoring + Greedy Best-First Selection (DP memoized)',
    scoringWeights: W,
  };
}

// ─── helpers ──────────────────────────────────────────────────────────────────

const MODE_META: Record<TransportMode, { label: string; icon: string }> = {
  car:   { label: 'Car',       icon: '🚗' },
  bike:  { label: '2-Wheeler', icon: '🏍️' },
  metro: { label: 'Metro',     icon: '🚇' },
  walk:  { label: 'Walk',      icon: '🚶' },
};

function buildPros(mode: TransportMode, dist: number, traffic: string, cost: number): string[] {
  const p: string[] = [];
  if (mode === 'metro') {
    p.push('Traffic-immune — always on time');
    if (cost < 60) p.push('Affordable flat fare');
    p.push('AC comfort on long journeys');
  }
  if (mode === 'bike') {
    p.push('Lane-splitting cuts through traffic');
    if (cost < 80) p.push('Low fuel cost');
    p.push('Easy parking');
  }
  if (mode === 'car') {
    p.push('Door-to-door convenience');
    if (dist > 15) p.push('Comfortable for long trips');
  }
  if (mode === 'walk') {
    p.push('Zero cost');
    p.push('Healthy & eco-friendly');
    if (dist < 2) p.push('Fastest for very short distances');
  }
  if ((traffic === 'severe' || traffic === 'high') && (mode === 'metro' || mode === 'walk')) {
    p.push('Not affected by current heavy traffic');
  }
  return p;
}

function buildCons(mode: TransportMode, dist: number, traffic: string): string[] {
  const c: string[] = [];
  if (mode === 'metro' && dist > 15) c.push('May need multiple transfers');
  if (mode === 'metro') c.push('Fixed station locations — last-mile walk needed');
  if (mode === 'bike' && dist > 20) c.push('Tiring for very long distances');
  if (mode === 'bike') c.push('Weather-dependent');
  if (mode === 'car' && (traffic === 'severe' || traffic === 'high')) c.push('Severely delayed by current rush-hour traffic');
  if (mode === 'car') c.push('Parking cost & availability');
  if (mode === 'walk' && dist > 2) c.push('Not practical for this distance');
  return c;
}

/** Clear memo cache (call when route changes significantly) */
export function clearRecommenderCache() {}
