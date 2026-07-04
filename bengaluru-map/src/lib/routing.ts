import { candidateStations, findMetroPath, haversine } from './metroData';
import type { MetroPathHop, MetroStation } from './metroData';

export type TransportMode = 'car' | 'bike' | 'metro' | 'walk';

export interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export interface SelectedLocation {
  name: string;
  lat: number;
  lon: number;
}

export interface RouteOption {
  coords: [number, number][];
  distanceKm: string;
  durationMin: number;
  trafficDurationMin: number;
  label: string;
  mode: TransportMode;
  // Metro-specific extra segments
  metroSegments?: MetroSegment[];
}

export interface MetroSegment {
  type: 'walk' | 'metro';
  coords: [number, number][];
  label: string;
  color: string;
  durationMin: number;
}

export interface OSRMResult {
  routes: RouteOption[];
  coords: [number, number][];
  distanceKm: string;
  durationMin: number;
  trafficDurationMin: number;
  metroSegments?: MetroSegment[];
}

export const MODE_CONFIG = {
  car:   { label: 'Car',      icon: '🚗', osrmProfile: 'driving', trafficFactor: 1.0,  speedKmh: 40, description: 'Fastest driving route' },
  bike:  { label: '2-Wheeler',icon: '🏍️', osrmProfile: 'bike',    trafficFactor: 0.65, speedKmh: 50, description: 'Bike / scooter — cuts through traffic' },
  metro: { label: 'Metro',    icon: '🚇', osrmProfile: 'foot',    trafficFactor: 0,    speedKmh: 35, description: 'Namma Metro + walking' },
  walk:  { label: 'Walk',     icon: '🚶', osrmProfile: 'foot',    trafficFactor: 0,    speedKmh: 5,  description: 'Walking directions' },
} as const;

/** Nominatim autocomplete bounded to Bangalore */
export const searchNominatim = async (query: string): Promise<NominatimResult[]> => {
  if (query.trim().length < 2) return [];
  const p = new URLSearchParams({ format:'json', q:`${query.trim()}, Bangalore`, viewbox:'77.3,12.7,77.9,13.3', bounded:'1', limit:'6' });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${p}`, { headers:{ 'Accept-Language':'en-US,en' } });
  return res.ok ? res.json() : [];
};

/** OSRM call with a given profile */
async function osrmRoute(
  from: SelectedLocation,
  to: SelectedLocation,
  profile: string,
  alternatives = false,
  viaPoints: SelectedLocation[] = [],
): Promise<any[]> {
  let waypointStr = `${from.lon},${from.lat}`;
  for (const v of viaPoints) waypointStr += `;${v.lon + 0.003},${v.lat + 0.003}`;
  waypointStr += `;${to.lon},${to.lat}`;

  const url =
    `https://router.project-osrm.org/route/v1/${profile}/${waypointStr}` +
    `?overview=full&geometries=geojson&alternatives=${alternatives ? '3' : 'false'}`;

  const res  = await fetch(url);
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No route found');
  return data.routes;
}

const decodeOSRM = (r: any): [number, number][] =>
  r.geometry.coordinates.map(([lon, lat]: [number, number]) => [lat, lon] as [number, number]);

/** Time-of-day traffic multiplier for road modes */
function roadTrafficMult(): number {
  const h = new Date().getHours(), d = new Date().getDay();
  if (d === 0 || d === 6) return h >= 10 && h <= 14 ? 1.3 : 1.0;
  if (h >= 7  && h <= 10) return 2.3;
  if (h >= 17 && h <= 20) return 2.6;
  if (h >= 10 && h <= 13) return 1.4;
  if (h >= 13 && h <= 17) return 1.75;
  if (h >= 20 && h <= 22) return 1.3;
  return 1.0;
}

/** Build a metro route result */
async function buildMetroRoute(from: SelectedLocation, to: SelectedLocation): Promise<OSRMResult> {
  const originCandidates = candidateStations(from.lat, from.lon, 3);
  const destCandidates = candidateStations(to.lat, to.lon, 3);

  const walkSpeedKmh = 5;
  const waitMin = 5; // initial boarding average headway

  // Walk: origin → origin stations
  const walkToPromises = originCandidates.map(st => osrmRoute(from, { name: st.name, lat: st.lat, lon: st.lon }, 'foot'));
  const walkFromPromises = destCandidates.map(st => osrmRoute({ name: st.name, lat: st.lat, lon: st.lon }, to, 'foot'));

  const walkToResults = await Promise.allSettled(walkToPromises);
  const walkFromResults = await Promise.allSettled(walkFromPromises);

  let bestCombo: any = null;
  let minTotalTime = Infinity;

  for (let i = 0; i < originCandidates.length; i++) {
    if (walkToResults[i].status !== 'fulfilled') continue;
    const walkToCoords = (walkToResults[i] as PromiseFulfilledResult<any[]>).value;
    const walkToDist = walkToCoords[0].distance / 1000;
    const walkToMin = Math.ceil((walkToDist / walkSpeedKmh) * 60);

    for (let j = 0; j < destCandidates.length; j++) {
      if (walkFromResults[j].status !== 'fulfilled') continue;
      const walkFromCoords = (walkFromResults[j] as PromiseFulfilledResult<any[]>).value;
      const walkFromDist = walkFromCoords[0].distance / 1000;
      const walkFromMin = Math.ceil((walkFromDist / walkSpeedKmh) * 60);

      const metroRes = findMetroPath(originCandidates[i].id, destCandidates[j].id);
      if (!metroRes) continue;

      const totalTime = walkToMin + waitMin + metroRes.timeMin + walkFromMin;
      if (totalTime < minTotalTime) {
        minTotalTime = totalTime;
        bestCombo = {
          originStation: originCandidates[i],
          destStation: destCandidates[j],
          walkToCoords,
          walkToDist,
          walkToMin,
          walkFromCoords,
          walkFromDist,
          walkFromMin,
          metroRes,
          totalTime
        };
      }
    }
  }

  if (!bestCombo) throw new Error('No valid metro path found');

  const { originStation, destStation, walkToCoords, walkToDist, walkToMin, walkFromCoords, walkFromDist, walkFromMin, metroRes, totalTime } = bestCombo;

  // Metro distance (sum of haversine between consecutive stations with curvature factor)
  let metroDist = 0;
  for (let i = 0; i < metroRes.path.length - 1; i++) {
    metroDist += haversine(metroRes.path[i].lat, metroRes.path[i].lon, metroRes.path[i+1].lat, metroRes.path[i+1].lon) * 1.2;
  }
  const totalDist = (walkToDist + metroDist + walkFromDist).toFixed(1);

  const LINE_COLORS: Record<string, string> = {
    purple: '#7c3aed', green: '#16a34a', yellow: '#ca8a04', pink: '#db2777', blue: '#0284c7',
  };
  const lineNames: Record<string, string> = {
    purple: 'Purple Line', green: 'Green Line', yellow: 'Yellow Line', pink: 'Pink Line', blue: 'Blue Line',
  };

  const segments: MetroSegment[] = [
    {
      type: 'walk', label: `Walk to ${originStation.name} (${walkToMin} min)`,
      coords: decodeOSRM(walkToCoords[0]), color: '#16a34a', durationMin: walkToMin,
    }
  ];

  let currentRun = { lineId: metroRes.hops[0].line, startIdx: 0, endIdx: 0 };
  for (let i = 1; i < metroRes.hops.length; i++) {
    const hop = metroRes.hops[i];
    if (hop.station.id === metroRes.hops[i-1].station.id) {
       // Transfer occurred!
       const lineName = lineNames[currentRun.lineId] || 'Metro';
       const startSt = metroRes.hops[currentRun.startIdx].station;
       const endSt = metroRes.hops[i-1].station;
       
       const runHops = metroRes.hops.slice(currentRun.startIdx, i);
       const coords: [number,number][] = [];
       runHops.forEach((h: MetroPathHop) => {
         if (coords.length === 0 || coords[coords.length-1][0] !== h.station.lat) {
           coords.push([h.station.lat, h.station.lon]);
         }
       });

       segments.push({
         type: 'metro',
         label: `Metro (${lineName}): ${startSt.name} → ${endSt.name}`,
         coords,
         color: LINE_COLORS[currentRun.lineId] || '#7c3aed',
         durationMin: currentRun.startIdx === 0 ? metroRes.timeMin + waitMin : 0,
       });

       const nextLineName = lineNames[hop.line] || 'Metro';
       segments.push({
         type: 'walk',
         label: `Change at ${endSt.name} (${lineName} → ${nextLineName})`,
         coords: [], // empty coords so it doesn't draw a line
         color: '#333333',
         durationMin: 0,
       });

       currentRun = { lineId: hop.line, startIdx: i, endIdx: i };
    } else {
       currentRun.endIdx = i;
    }
  }

  // add final run
  const finalLineName = lineNames[currentRun.lineId] || 'Metro';
  const finalStartSt = metroRes.hops[currentRun.startIdx].station;
  const finalEndSt = metroRes.hops[currentRun.endIdx].station;
  const finalRunHops = metroRes.hops.slice(currentRun.startIdx, currentRun.endIdx + 1);
  const finalCoords: [number,number][] = [];
  finalRunHops.forEach((h: MetroPathHop) => {
    if (finalCoords.length === 0 || finalCoords[finalCoords.length-1][0] !== h.station.lat) {
      finalCoords.push([h.station.lat, h.station.lon]);
    }
  });

  segments.push({
    type: 'metro',
    label: `Metro (${finalLineName}): ${finalStartSt.name} → ${finalEndSt.name}`,
    coords: finalCoords,
    color: LINE_COLORS[currentRun.lineId] || '#7c3aed',
    durationMin: segments.length === 1 ? metroRes.timeMin + waitMin : 0,
  });

  segments.push({
    type: 'walk', label: `Walk from ${destStation.name} (${walkFromMin} min)`,
    coords: decodeOSRM(walkFromCoords[0]), color: '#16a34a', durationMin: walkFromMin,
  });

  const metroCoords: [number, number][] = metroRes.path.map((s: MetroStation) => [s.lat, s.lon]);
  const allCoords: [number, number][] = [
    ...decodeOSRM(walkToCoords[0]),
    ...metroCoords,
    ...decodeOSRM(walkFromCoords[0]),
  ];

  const route: RouteOption = {
    coords: allCoords, distanceKm: totalDist,
    durationMin: totalTime, trafficDurationMin: totalTime,
    label: `Metro via ${originStation.name} → ${destStation.name}`,
    mode: 'metro', metroSegments: segments,
  };

  return {
    routes: [route], coords: allCoords,
    distanceKm: totalDist, durationMin: totalTime,
    trafficDurationMin: totalTime, metroSegments: segments,
  };
}

/** Main routing function */
export const fetchRoutes = async (
  from: SelectedLocation,
  to: SelectedLocation,
  mode: TransportMode,
  blockLocations: SelectedLocation[] = [],
): Promise<OSRMResult> => {
  // Metro: custom calculation
  if (mode === 'metro') return buildMetroRoute(from, to);

  const cfg = MODE_CONFIG[mode];
  const rawTrafficMult = roadTrafficMult();
  // Bikes cut through traffic much better
  const trafficMult = mode === 'bike'
    ? 1 + (rawTrafficMult - 1) * cfg.trafficFactor
    : rawTrafficMult;

  const rawRoutes = await osrmRoute(from, to, cfg.osrmProfile, true, blockLocations);
  const labels    = ['Fastest Route', 'Alternative 1', 'Alternative 2'];

  const routes: RouteOption[] = rawRoutes.map((r: any, i: number) => {
    const distKm = r.distance / 1000;
    let durationMin = Math.round(r.duration / 60);
    
    if (mode === 'walk') {
      durationMin = Math.round((distKm / 5) * 60);
    } else if (mode === 'bike') {
      durationMin = Math.round((distKm / cfg.speedKmh) * 60);
    }

    return {
      coords: decodeOSRM(r),
      distanceKm: distKm.toFixed(1),
      durationMin,
      trafficDurationMin: mode === 'walk' ? durationMin : Math.round(durationMin * trafficMult),
      label: blockLocations.length > 0 ? 'Route (avoiding blocks)' : (labels[i] ?? `Option ${i+1}`),
      mode,
    };
  });

  const best = routes[0];
  return {
    routes,
    coords: best.coords,
    distanceKm: best.distanceKm,
    durationMin: best.durationMin,
    trafficDurationMin: best.trafficDurationMin,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// fetchAllModes — runs all 4 modes in parallel and returns per-mode results
// Used by the Recommendation engine (Promise.allSettled = no single failure
// crashes the whole comparison — graceful degradation for each mode)
// ─────────────────────────────────────────────────────────────────────────────
export interface ModeResult {
  mode: TransportMode;
  timeMin: number;   // with-traffic time
  distKm: number;
  ok: boolean;
}

export async function fetchAllModes(
  from: SelectedLocation,
  to: SelectedLocation,
  blockLocations: SelectedLocation[] = [],
): Promise<ModeResult[]> {
  const modes: TransportMode[] = ['car', 'bike', 'metro', 'walk'];

  const results = await Promise.allSettled(
    modes.map(m => fetchRoutes(from, to, m, blockLocations))
  );

  return results.map((r, i): ModeResult => {
    if (r.status === 'fulfilled') {
      return {
        mode: modes[i],
        timeMin: r.value.trafficDurationMin,
        distKm: parseFloat(r.value.distanceKm),
        ok: true,
      };
    }
    // Fallback: estimate from haversine + mode speed
    const dist = haversine(from.lat, from.lon, to.lat, to.lon) * 1.35; // road factor
    const speeds: Record<TransportMode, number> = { car: 40, bike: 50, metro: 35, walk: 5 };
    return {
      mode: modes[i],
      timeMin: Math.round((dist / speeds[modes[i]]) * 60),
      distKm: Math.round(dist * 10) / 10,
      ok: false,
    };
  });
}
