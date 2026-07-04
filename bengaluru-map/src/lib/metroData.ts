export interface MetroStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  lines: string[];
}

export interface MetroLine {
  id: string;
  name: string;
  color: string;
  stations: string[]; // station IDs in order
}

export const METRO_STATIONS: MetroStation[] = [
  // ── Purple Line (East–West) ──────────────────────────────────────────────
  { id: 'whitefield_kadugodi', name: 'Whitefield (Kadugodi)',      lat: 12.9698, lon: 77.7499, lines: ['purple'] },
  { id: 'kadugodi_tree_park',  name: 'Kadugodi Tree Park',         lat: 12.9700, lon: 77.7420, lines: ['purple'] },
  { id: 'pattandur_agrahara',  name: 'Pattandur Agrahara',         lat: 12.9731, lon: 77.7380, lines: ['purple'] },
  { id: 'sri_sathya_sai',      name: 'Sri Sathya Sai Hospital',    lat: 12.9752, lon: 77.7255, lines: ['purple'] },
  { id: 'nallurhalli',         name: 'Nallurhalli',                lat: 12.9764, lon: 77.7141, lines: ['purple'] },
  { id: 'kundalahalli',        name: 'Kundalahalli',               lat: 12.9780, lon: 77.7120, lines: ['purple'] },
  { id: 'seetharamapalya',     name: 'Seetharamapalya',            lat: 12.9800, lon: 77.7080, lines: ['purple'] },
  { id: 'hoodi',               name: 'Hoodi',                      lat: 12.9784, lon: 77.7011, lines: ['purple'] },
  { id: 'garudacharpalya',     name: 'Garudacharpalya',            lat: 12.9780, lon: 77.6890, lines: ['purple'] },
  { id: 'singayyanapalya',     name: 'Singayyanapalya',            lat: 12.9800, lon: 77.6800, lines: ['purple'] },
  { id: 'kr_puram',            name: 'KR Puram',                   lat: 13.0033, lon: 77.6972, lines: ['purple'] },
  { id: 'benniganahalli',      name: 'Benniganahalli',             lat: 12.9950, lon: 77.6640, lines: ['purple'] },
  { id: 'baiyappanahalli',     name: 'Baiyappanahalli',            lat: 12.9874, lon: 77.6609, lines: ['purple'] },
  { id: 'swami_vivekananda',   name: 'Swami Vivekananda Road',     lat: 12.9847, lon: 77.6523, lines: ['purple'] },
  { id: 'indiranagar',         name: 'Indiranagar',                lat: 12.9781, lon: 77.6408, lines: ['purple'] },
  { id: 'halasuru',            name: 'Halasuru',                   lat: 12.9764, lon: 77.6269, lines: ['purple'] },
  { id: 'trinity',             name: 'Trinity',                    lat: 12.9720, lon: 77.6177, lines: ['purple'] },
  { id: 'mg_road',             name: 'MG Road',                    lat: 12.9716, lon: 77.6100, lines: ['purple'] },
  { id: 'cubbon_park',         name: 'Cubbon Park',                lat: 12.9759, lon: 77.5990, lines: ['purple'] },
  { id: 'vidhana_soudha',      name: 'Vidhana Soudha',             lat: 12.9794, lon: 77.5902, lines: ['purple'] },
  { id: 'sir_m_v',             name: 'Sir M. Visvesvaraya',        lat: 12.9770, lon: 77.5810, lines: ['purple'] },
  { id: 'majestic',            name: 'Majestic (Kempegowda)',      lat: 12.9777, lon: 77.5726, lines: ['purple', 'green'] },
  { id: 'city_railway',        name: 'City Railway Station',       lat: 12.9777, lon: 77.5694, lines: ['purple'] },
  { id: 'magadi_road',         name: 'Magadi Road',                lat: 12.9707, lon: 77.5540, lines: ['purple'] },
  { id: 'hosahalli',           name: 'Hosahalli',                  lat: 12.9650, lon: 77.5460, lines: ['purple'] },
  { id: 'vijayanagar',         name: 'Vijayanagar',                lat: 12.9600, lon: 77.5391, lines: ['purple'] },
  { id: 'attiguppe',           name: 'Attiguppe',                  lat: 12.9496, lon: 77.5391, lines: ['purple'] },
  { id: 'deepanjali_nagar',    name: 'Deepanjali Nagar',           lat: 12.9388, lon: 77.5418, lines: ['purple'] },
  { id: 'mysore_road',         name: 'Mysore Road',                lat: 12.9330, lon: 77.5430, lines: ['purple'] },
  { id: 'pantharapalya',       name: 'Nayandahalli',               lat: 12.9278, lon: 77.5365, lines: ['purple'] },
  { id: 'rr_nagar',            name: 'Rajarajeshwari Nagar',       lat: 12.9260, lon: 77.5180, lines: ['purple'] },
  { id: 'jnanabharathi',       name: 'Jnanabharathi',              lat: 12.9230, lon: 77.5080, lines: ['purple'] },
  { id: 'pattanagere',         name: 'Pattanagere',                lat: 12.9200, lon: 77.4980, lines: ['purple'] },
  { id: 'kengeri_bus_terminal',name: 'Kengeri Bus Terminal',       lat: 12.9150, lon: 77.4850, lines: ['purple'] },
  { id: 'kengeri',             name: 'Kengeri',                    lat: 12.9090, lon: 77.4760, lines: ['purple'] },
  { id: 'challaghatta',        name: 'Challaghatta',               lat: 12.9030, lon: 77.4620, lines: ['purple'] },

  // ── Green Line (North–South) ─────────────────────────────────────────────
  { id: 'madavara',            name: 'Madavara (BIEC)',            lat: 13.0645, lon: 77.4729, lines: ['green'] },
  { id: 'chikkabidarakallu',   name: 'Chikkabidarakallu',          lat: 13.0610, lon: 77.4850, lines: ['green'] },
  { id: 'manjunathanagar',     name: 'Manjunathanagar',            lat: 13.0580, lon: 77.4980, lines: ['green'] },
  { id: 'nagasandra',          name: 'Nagasandra',                 lat: 13.0562, lon: 77.5127, lines: ['green'] },
  { id: 'dasarahalli',         name: 'Dasarahalli',                lat: 13.0467, lon: 77.5163, lines: ['green'] },
  { id: 'jalahalli',           name: 'Jalahalli',                  lat: 13.0323, lon: 77.5217, lines: ['green'] },
  { id: 'peenya_industry',     name: 'Peenya Industry',            lat: 13.0227, lon: 77.5261, lines: ['green'] },
  { id: 'peenya',              name: 'Peenya',                     lat: 13.0168, lon: 77.5307, lines: ['green'] },
  { id: 'goraguntepalya',      name: 'Goraguntepalya',             lat: 13.0076, lon: 77.5351, lines: ['green'] },
  { id: 'yeshwanthpur',        name: 'Yeshwanthpur',               lat: 13.0258, lon: 77.5449, lines: ['green'] },
  { id: 'sandal_soap',         name: 'Sandal Soap Factory',        lat: 13.0109, lon: 77.5517, lines: ['green'] },
  { id: 'mahalakshmi',         name: 'Mahalakshmi',                lat: 13.0005, lon: 77.5567, lines: ['green'] },
  { id: 'rajajinagar',         name: 'Rajajinagar',                lat: 12.9963, lon: 77.5571, lines: ['green'] },
  { id: 'kuvempu_road',        name: 'Kuvempu Road',               lat: 12.9901, lon: 77.5605, lines: ['green'] },
  { id: 'srirampura',          name: 'Srirampura',                 lat: 12.9839, lon: 77.5639, lines: ['green'] },
  { id: 'sampige_road',        name: 'Mantri Square Sampige Road', lat: 12.9905, lon: 77.5707, lines: ['green'] },
  { id: 'chickpet',            name: 'Chickpet',                   lat: 12.9668, lon: 77.5748, lines: ['green'] },
  { id: 'kr_market',           name: 'KR Market',                  lat: 12.9632, lon: 77.5757, lines: ['green'] },
  { id: 'national_college',    name: 'National College',           lat: 12.9520, lon: 77.5781, lines: ['green'] },
  { id: 'lalbagh',             name: 'Lalbagh',                    lat: 12.9458, lon: 77.5833, lines: ['green'] },
  { id: 'south_end_circle',    name: 'South End Circle',           lat: 12.9236, lon: 77.5852, lines: ['green'] },
  { id: 'jayanagar',           name: 'Jayanagar',                  lat: 12.9290, lon: 77.5852, lines: ['green'] },
  { id: 'rv_road',             name: 'RV Road',                    lat: 12.92158, lon: 77.5802, lines: ['green', 'yellow'] },
  { id: 'banashankari',        name: 'Banashankari',               lat: 12.9215, lon: 77.5702, lines: ['green'] },
  { id: 'jp_nagar',            name: 'JP Nagar',                   lat: 12.9099, lon: 77.5783, lines: ['green'] },
  { id: 'yelachenahalli',      name: 'Yelachenahalli',             lat: 12.8988, lon: 77.5866, lines: ['green'] },
  { id: 'konanakunte_cross',   name: 'Konanakunte Cross',          lat: 12.8847, lon: 77.5746, lines: ['green'] },
  { id: 'doddakallasandra',    name: 'Doddakallasandra',           lat: 12.8763, lon: 77.5683, lines: ['green'] },
  { id: 'vajarahalli',         name: 'Vajarahalli',                lat: 12.8688, lon: 77.5617, lines: ['green'] },
  { id: 'thalaghattapura',     name: 'Thalaghattapura',            lat: 12.8601, lon: 77.5540, lines: ['green'] },
  { id: 'silk_institute',      name: 'Silk Institute',             lat: 12.8512, lon: 77.5450, lines: ['green'] },

  // ── Yellow Line (RV Road – Bommasandra) ───────────────────────────────────
  { id: 'ragigudda',           name: 'Ragigudda',                  lat: 12.9150, lon: 77.5855, lines: ['yellow'] },
  { id: 'jayadeva',            name: 'Jayadeva Hospital',          lat: 12.9150, lon: 77.5950, lines: ['yellow'] },
  { id: 'btm_layout',          name: 'BTM Layout',                 lat: 12.9166, lon: 77.6101, lines: ['yellow'] },
  { id: 'silk_board',          name: 'Central Silk Board',         lat: 12.9172, lon: 77.6228, lines: ['yellow'] },
  { id: 'bommanahalli',        name: 'Bommanahalli',               lat: 12.9065, lon: 77.6255, lines: ['yellow'] },
  { id: 'hongasandra',         name: 'Hongasandra',                lat: 12.8996, lon: 77.6329, lines: ['yellow'] },
  { id: 'kudlu_gate',          name: 'Kudlu Gate',                 lat: 12.8890, lon: 77.6405, lines: ['yellow'] },
  { id: 'singasandra',         name: 'Singasandra',                lat: 12.8790, lon: 77.6480, lines: ['yellow'] },
  { id: 'hosa_road',           name: 'Hosa Road',                  lat: 12.8519, lon: 77.6562, lines: ['yellow'] },
  { id: 'beratena_agrahara',   name: 'Beratena Agrahara',          lat: 12.8480, lon: 77.6600, lines: ['yellow'] },
  { id: 'electronics_city',    name: 'Electronic City',            lat: 12.8399, lon: 77.6773, lines: ['yellow'] },
  { id: 'infosys_konappana',   name: 'Infosys Foundation',         lat: 12.8330, lon: 77.6710, lines: ['yellow'] },
  { id: 'huskur_road',         name: 'Huskur Road',                lat: 12.8250, lon: 77.6750, lines: ['yellow'] },
  { id: 'biocon_hebbagodi',    name: 'Biocon - Hebbagodi',         lat: 12.8200, lon: 77.6800, lines: ['yellow'] },
  { id: 'bommasandra',         name: 'Bommasandra',                lat: 12.8151, lon: 77.6869, lines: ['yellow'] },
];

export const METRO_LINES: MetroLine[] = [
  {
    id: 'purple', name: 'Purple Line', color: '#7c3aed',
    stations: [
      'challaghatta', 'kengeri', 'kengeri_bus_terminal', 'pattanagere', 'jnanabharathi',
      'rr_nagar', 'pantharapalya', 'mysore_road', 'deepanjali_nagar',
      'attiguppe', 'vijayanagar', 'hosahalli', 'magadi_road', 'city_railway', 'majestic',
      'sir_m_v', 'vidhana_soudha', 'cubbon_park', 'mg_road', 'trinity', 'halasuru', 'indiranagar',
      'swami_vivekananda', 'baiyappanahalli', 'benniganahalli', 'kr_puram',
      'singayyanapalya', 'garudacharpalya', 'hoodi', 'seetharamapalya', 'kundalahalli', 'nallurhalli', 'sri_sathya_sai', 'pattandur_agrahara',
      'kadugodi_tree_park', 'whitefield_kadugodi'
    ],
  },
  {
    id: 'green', name: 'Green Line', color: '#16a34a',
    stations: [
      'madavara', 'chikkabidarakallu', 'manjunathanagar', 'nagasandra', 'dasarahalli', 'jalahalli', 'peenya_industry', 'peenya',
      'goraguntepalya', 'yeshwanthpur', 'sandal_soap', 'mahalakshmi', 'rajajinagar',
      'kuvempu_road', 'srirampura', 'sampige_road', 'majestic', 'chickpet', 'kr_market',
      'national_college', 'lalbagh', 'south_end_circle', 'jayanagar', 'rv_road',
      'banashankari', 'jp_nagar', 'yelachenahalli', 'konanakunte_cross', 'doddakallasandra',
      'vajarahalli', 'thalaghattapura', 'silk_institute'
    ],
  },
  {
    id: 'yellow', name: 'Yellow Line', color: '#ca8a04',
    stations: [
      'rv_road', 'ragigudda', 'jayadeva', 'btm_layout', 'silk_board', 'bommanahalli', 'hongasandra',
      'kudlu_gate', 'singasandra', 'hosa_road', 'beratena_agrahara', 'electronics_city', 
      'infosys_konappana', 'huskur_road', 'biocon_hebbagodi', 'bommasandra'
    ],
  },
];

/** Haversine distance in km */
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

/** Find nearest metro station candidates */
export function candidateStations(lat: number, lon: number, limit = 3): MetroStation[] {
  return [...METRO_STATIONS]
    .sort((a, b) => haversine(lat, lon, a.lat, a.lon) - haversine(lat, lon, b.lat, b.lon))
    .slice(0, limit);
}

export interface MetroPathHop {
  station: MetroStation;
  line: string;
}

export interface MetroPathResult {
  path: MetroStation[];
  timeMin: number;
  transfers: number;
  hops: MetroPathHop[];
}

export const TRANSFER_PENALTY_MIN = 5;
const METRO_SPEED_KMH = 33;
const CURVATURE_FACTOR = 1.2;

/** Dijkstra to find shortest metro path between two stations */
export function findMetroPath(fromId: string, toId: string): MetroPathResult | null {
  if (fromId === toId) {
    const st = METRO_STATIONS.find(s => s.id === fromId)!;
    return { path: [st], timeMin: 0, transfers: 0, hops: [{ station: st, line: st.lines[0] }] };
  }

  interface GraphEdge {
    to: string; // "stationId::lineId"
    weight: number; // time in mins
  }
  const adj: Record<string, GraphEdge[]> = {};
  
  // Initialize nodes for each station-line combo
  METRO_STATIONS.forEach(s => {
    s.lines.forEach(line => {
      adj[`${s.id}::${line}`] = [];
    });
  });

  // Add transfer edges
  METRO_STATIONS.forEach(s => {
    if (s.lines.length > 1) {
      for (let i = 0; i < s.lines.length; i++) {
        for (let j = i + 1; j < s.lines.length; j++) {
          const u = `${s.id}::${s.lines[i]}`;
          const v = `${s.id}::${s.lines[j]}`;
          adj[u].push({ to: v, weight: TRANSFER_PENALTY_MIN });
          adj[v].push({ to: u, weight: TRANSFER_PENALTY_MIN });
        }
      }
    }
  });

  // Add adjacent station edges
  METRO_LINES.forEach(line => {
    for (let i = 0; i < line.stations.length - 1; i++) {
      const uId = line.stations[i];
      const vId = line.stations[i + 1];
      const uNode = `${uId}::${line.id}`;
      const vNode = `${vId}::${line.id}`;
      
      const stU = METRO_STATIONS.find(s => s.id === uId);
      const stV = METRO_STATIONS.find(s => s.id === vId);
      if (!stU || !stV) continue;

      const dist = haversine(stU.lat, stU.lon, stV.lat, stV.lon) * CURVATURE_FACTOR;
      const time = (dist / METRO_SPEED_KMH) * 60;

      adj[uNode].push({ to: vNode, weight: time });
      adj[vNode].push({ to: uNode, weight: time });
    }
  });

  // Add virtual START and END nodes
  adj['START'] = [];
  adj['END'] = [];
  
  const fromSt = METRO_STATIONS.find(s => s.id === fromId)!;
  fromSt.lines.forEach(line => {
    adj['START'].push({ to: `${fromId}::${line}`, weight: 0 });
  });

  const toSt = METRO_STATIONS.find(s => s.id === toId)!;
  toSt.lines.forEach(line => {
    if (!adj[`${toId}::${line}`]) adj[`${toId}::${line}`] = [];
    adj[`${toId}::${line}`].push({ to: 'END', weight: 0 });
  });

  // Dijkstra
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();

  for (const node in adj) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist['START'] = 0;

  // Simple min priority queue array implementation
  const pq: { node: string, cost: number }[] = [{ node: 'START', cost: 0 }];

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const { node: u } = pq.shift()!;

    if (visited.has(u)) continue;
    visited.add(u);
    if (u === 'END') break;

    for (const edge of adj[u]) {
      const v = edge.to;
      if (visited.has(v)) continue;
      const newDist = dist[u] + edge.weight;
      if (newDist < dist[v]) {
        dist[v] = newDist;
        prev[v] = u;
        pq.push({ node: v, cost: newDist });
      }
    }
  }

  if (dist['END'] === Infinity) return null;

  // Backtrack
  const pathNodes: string[] = [];
  let curr: string | null = prev['END'];
  while (curr && curr !== 'START') {
    pathNodes.push(curr);
    curr = prev[curr];
  }
  pathNodes.reverse();

  const hops: MetroPathHop[] = pathNodes.map(pn => {
    const [sId, lId] = pn.split('::');
    return { station: METRO_STATIONS.find(s => s.id === sId)!, line: lId };
  });

  const path: MetroStation[] = [];
  let transfers = 0;
  for (let i = 0; i < hops.length; i++) {
    if (i === 0 || hops[i].station.id !== hops[i - 1].station.id) {
      path.push(hops[i].station);
    } else {
      transfers++; 
    }
  }

  return {
    path,
    hops,
    timeMin: Math.ceil(dist['END']),
    transfers
  };
}
