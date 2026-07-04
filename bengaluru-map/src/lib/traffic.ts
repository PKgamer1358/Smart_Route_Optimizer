export type TrafficLevel = 'free' | 'low' | 'moderate' | 'high' | 'severe';

export interface TrafficCondition {
  level: TrafficLevel;
  label: string;
  multiplier: number;
  color: string;
  hour: number;
}

export interface TrafficHotspot {
  name: string;
  lat: number;
  lon: number;
  /** Base severity 0-4: 0=rarely congested, 4=always severe */
  baseSeverity: number;
  zone: string;
}

// -----------------------------------------------------------------
// 60+ real Bengaluru congestion points, spread across all zones
// -----------------------------------------------------------------
export const BENGALURU_HOTSPOTS: TrafficHotspot[] = [
  // South
  { name: 'Silk Board Junction',        lat: 12.9172, lon: 77.6228, baseSeverity: 4, zone: 'South' },
  { name: 'Madiwala Junction',          lat: 12.9228, lon: 77.6199, baseSeverity: 3, zone: 'South' },
  { name: 'Jayadeva Junction',          lat: 12.9235, lon: 77.5969, baseSeverity: 3, zone: 'South' },
  { name: 'Bannerghatta Road',          lat: 12.8995, lon: 77.5902, baseSeverity: 2, zone: 'South' },
  { name: 'Electronic City Toll',       lat: 12.8352, lon: 77.6758, baseSeverity: 3, zone: 'South' },
  { name: 'HSR Layout Sector 7',        lat: 12.9116, lon: 77.6473, baseSeverity: 2, zone: 'South' },
  { name: 'BTM Layout Flyover',         lat: 12.9165, lon: 77.6101, baseSeverity: 2, zone: 'South' },
  { name: 'JP Nagar Signal',            lat: 12.9064, lon: 77.5857, baseSeverity: 2, zone: 'South' },
  { name: 'Arekere Gate',               lat: 12.8836, lon: 77.6122, baseSeverity: 1, zone: 'South' },
  { name: 'Hulimavu Junction',          lat: 12.8716, lon: 77.6084, baseSeverity: 1, zone: 'South' },

  // East
  { name: 'KR Puram Bridge',            lat: 12.9907, lon: 77.6829, baseSeverity: 3, zone: 'East'  },
  { name: 'Marathahalli Bridge',        lat: 12.9569, lon: 77.7011, baseSeverity: 3, zone: 'East'  },
  { name: 'ORR Marathahalli',           lat: 12.9488, lon: 77.6948, baseSeverity: 3, zone: 'East'  },
  { name: 'Tin Factory Junction',       lat: 12.9966, lon: 77.6609, baseSeverity: 3, zone: 'East'  },
  { name: 'Whitefield Road',            lat: 12.9698, lon: 77.7499, baseSeverity: 2, zone: 'East'  },
  { name: 'ITPL Main Gate',             lat: 12.9856, lon: 77.7272, baseSeverity: 3, zone: 'East'  },
  { name: 'Domlur Flyover',             lat: 12.9601, lon: 77.6398, baseSeverity: 2, zone: 'East'  },
  { name: 'HAL Old Airport Road',       lat: 12.9601, lon: 77.6540, baseSeverity: 2, zone: 'East'  },
  { name: 'Indiranagar 100ft Road',     lat: 12.9784, lon: 77.6408, baseSeverity: 2, zone: 'East'  },
  { name: 'Hoodi Junction',             lat: 12.9998, lon: 77.7076, baseSeverity: 2, zone: 'East'  },
  { name: 'Varthur Road',               lat: 12.9401, lon: 77.7399, baseSeverity: 2, zone: 'East'  },
  { name: 'Bellandur Lake Road',        lat: 12.9254, lon: 77.6756, baseSeverity: 1, zone: 'East'  },

  // North
  { name: 'Hebbal Flyover',             lat: 13.0354, lon: 77.5988, baseSeverity: 3, zone: 'North' },
  { name: 'Yeshwanthpur Junction',      lat: 13.0258, lon: 77.5449, baseSeverity: 3, zone: 'North' },
  { name: 'Mehkri Circle',              lat: 13.0097, lon: 77.5800, baseSeverity: 3, zone: 'North' },
  { name: 'Bellary Road (NH-44)',       lat: 13.0534, lon: 77.5928, baseSeverity: 2, zone: 'North' },
  { name: 'Nagawara Junction',          lat: 13.0455, lon: 77.6260, baseSeverity: 2, zone: 'North' },
  { name: 'HBR Layout Signal',          lat: 13.0296, lon: 77.6401, baseSeverity: 1, zone: 'North' },
  { name: 'Thanisandra Main Road',      lat: 13.0605, lon: 77.6252, baseSeverity: 2, zone: 'North' },
  { name: 'Devanahalli Road',           lat: 13.1028, lon: 77.6094, baseSeverity: 1, zone: 'North' },
  { name: 'Yelahanka Junction',         lat: 13.1003, lon: 77.5963, baseSeverity: 2, zone: 'North' },
  { name: 'Jalahalli Cross',            lat: 13.0534, lon: 77.5360, baseSeverity: 2, zone: 'North' },

  // West
  { name: 'Cauvery Theatre Junction',   lat: 12.9745, lon: 77.5760, baseSeverity: 2, zone: 'West'  },
  { name: 'Rajajinagar 8th Block',      lat: 12.9977, lon: 77.5476, baseSeverity: 2, zone: 'West'  },
  { name: 'Magadi Road Junction',       lat: 12.9669, lon: 77.5365, baseSeverity: 2, zone: 'West'  },
  { name: 'Tumkur Road Flyover',        lat: 13.0176, lon: 77.5399, baseSeverity: 2, zone: 'West'  },
  { name: 'Chord Road Signal',          lat: 12.9976, lon: 77.5621, baseSeverity: 1, zone: 'West'  },
  { name: 'Vijayanagar Circle',         lat: 12.9722, lon: 77.5360, baseSeverity: 1, zone: 'West'  },
  { name: 'Kengeri Junction',           lat: 12.9128, lon: 77.4824, baseSeverity: 1, zone: 'West'  },

  // Central / CBD
  { name: 'MG Road Junction',           lat: 12.9759, lon: 77.6060, baseSeverity: 3, zone: 'Central' },
  { name: 'Trinity Circle',             lat: 12.9742, lon: 77.6110, baseSeverity: 3, zone: 'Central' },
  { name: 'Shivajinagar Bus Stand',     lat: 12.9862, lon: 77.6000, baseSeverity: 3, zone: 'Central' },
  { name: 'KH Road (Richmond Circle)', lat: 12.9590, lon: 77.5996, baseSeverity: 2, zone: 'Central' },
  { name: 'Brigade Road Junction',      lat: 12.9718, lon: 77.6072, baseSeverity: 2, zone: 'Central' },
  { name: 'Residency Road',             lat: 12.9687, lon: 77.6040, baseSeverity: 2, zone: 'Central' },
  { name: 'Cunningham Road',            lat: 12.9913, lon: 77.5900, baseSeverity: 2, zone: 'Central' },
  { name: 'Vasanth Nagar Signal',       lat: 13.0009, lon: 77.5861, baseSeverity: 2, zone: 'Central' },

  // SE Corridor
  { name: 'Koramangala 80ft Road',      lat: 12.9352, lon: 77.6245, baseSeverity: 2, zone: 'SE'     },
  { name: 'Outer Ring Road (Bellandur)',lat: 12.9347, lon: 77.6790, baseSeverity: 3, zone: 'SE'     },
  { name: 'Sarjapur Road Signal',       lat: 12.9077, lon: 77.6670, baseSeverity: 2, zone: 'SE'     },
  { name: 'Agara Junction',             lat: 12.9224, lon: 77.6435, baseSeverity: 2, zone: 'SE'     },
  { name: 'Ecospace Junction',          lat: 12.9173, lon: 77.6888, baseSeverity: 2, zone: 'SE'     },

  // Airport Corridor
  { name: 'BIAL Road KIA',              lat: 13.1986, lon: 77.7066, baseSeverity: 1, zone: 'Airport'},
  { name: 'Trumpet Interchange',        lat: 13.1342, lon: 77.6116, baseSeverity: 1, zone: 'Airport'},
  { name: 'NH-44 Doddaballapur Road',   lat: 13.1600, lon: 77.5849, baseSeverity: 1, zone: 'Airport'},

  // Metro Corridors
  { name: 'Majestic Metro Hub',         lat: 12.9767, lon: 77.5713, baseSeverity: 4, zone: 'Metro'  },
  { name: 'KSR Bengaluru Station',      lat: 12.9774, lon: 77.5712, baseSeverity: 3, zone: 'Metro'  },
  { name: 'Kempegowda Bus Stand',       lat: 12.9780, lon: 77.5706, baseSeverity: 3, zone: 'Metro'  },
  { name: 'Banashankari Metro',         lat: 12.9250, lon: 77.5483, baseSeverity: 2, zone: 'Metro'  },
  { name: 'Byappanahalli Metro',        lat: 12.9982, lon: 77.6520, baseSeverity: 2, zone: 'Metro'  },
];

// -----------------------------------------------------------------
// Level lookup: maps baseSeverity + global peak factor → TrafficLevel
// -----------------------------------------------------------------
export type PeakFactor = 0 | 1 | 2 | 3; // none, mild, moderate, peak

const LEVEL_MATRIX: TrafficLevel[][] = [
  //  peak=0       peak=1       peak=2       peak=3
  ['free',      'low',       'low',       'moderate'], // baseSeverity 0
  ['low',       'low',       'moderate',  'high'    ], // baseSeverity 1
  ['low',       'moderate',  'high',      'high'    ], // baseSeverity 2
  ['moderate',  'high',      'high',      'severe'  ], // baseSeverity 3
  ['high',      'severe',    'severe',    'severe'  ], // baseSeverity 4
];

export const LEVEL_META: Record<TrafficLevel, { color: string; label: string }> = {
  free:     { color: '#22c55e', label: 'Free Flow'  },
  low:      { color: '#84cc16', label: 'Light'      },
  moderate: { color: '#f59e0b', label: 'Moderate'   },
  high:     { color: '#ea580c', label: 'Heavy'      },
  severe:   { color: '#ef4444', label: 'Severe'     },
};

// -----------------------------------------------------------------
// Global traffic condition (time-based)
// -----------------------------------------------------------------
export const getCurrentTraffic = (): TrafficCondition => {
  const now = new Date();
  const h   = now.getHours();
  const wkd = now.getDay();
  const weekend = wkd === 0 || wkd === 6;

  if (weekend) {
    if (h >= 10 && h <= 14) return { level:'moderate', label:'Weekend Afternoon Traffic', multiplier:1.35, color:'#f59e0b', hour:h };
    if (h >= 18 && h <= 21) return { level:'high',     label:'Weekend Evening Traffic',   multiplier:1.6,  color:'#ea580c', hour:h };
    return                         { level:'low',      label:'Light Weekend Traffic',      multiplier:1.0,  color:'#84cc16', hour:h };
  }
  if (h >= 7  && h <= 10) return { level:'severe',   label:'Morning Rush (7–10 AM)',     multiplier:2.3,  color:'#ef4444', hour:h };
  if (h >= 17 && h <= 20) return { level:'severe',   label:'Evening Rush (5–8 PM)',      multiplier:2.6,  color:'#ef4444', hour:h };
  if (h >= 10 && h <= 13) return { level:'moderate', label:'Mid-Morning Traffic',        multiplier:1.4,  color:'#f59e0b', hour:h };
  if (h >= 13 && h <= 17) return { level:'high',     label:'Afternoon Traffic',          multiplier:1.75, color:'#ea580c', hour:h };
  if (h >= 20 && h <= 22) return { level:'moderate', label:'Post-Evening Traffic',       multiplier:1.3,  color:'#f59e0b', hour:h };
  return                         { level:'free',     label:'Light Traffic (Night)',       multiplier:1.0,  color:'#22c55e', hour:h };
};

// -----------------------------------------------------------------
// Derive peak factor from global traffic
// -----------------------------------------------------------------
const getPeakFactor = (globalLevel: TrafficLevel): PeakFactor => {
  switch (globalLevel) {
    case 'free':     return 0;
    case 'low':      return 1;
    case 'moderate': return 1;
    case 'high':     return 2;
    case 'severe':   return 3;
  }
};

// -----------------------------------------------------------------
// Get the live level for a specific hotspot
// -----------------------------------------------------------------
export const getHotspotLiveLevel = (
  hotspot: TrafficHotspot,
  globalLevel: TrafficLevel,
): TrafficLevel => {
  const peak = getPeakFactor(globalLevel);
  return LEVEL_MATRIX[hotspot.baseSeverity][peak];
};

// -----------------------------------------------------------------
// Get all hotspots with their current live levels (for map + sidebar)
// -----------------------------------------------------------------
export interface LiveHotspot extends TrafficHotspot {
  liveLevel: TrafficLevel;
  color: string;
  radius: number; // map circle radius in metres
}

export const getLiveHotspots = (): LiveHotspot[] => {
  const { level: globalLevel } = getCurrentTraffic();
  return BENGALURU_HOTSPOTS.map(h => {
    const liveLevel = getHotspotLiveLevel(h, globalLevel);
    const meta = LEVEL_META[liveLevel];
    // radius proportional to severity
    const radiusMap: Record<TrafficLevel, number> = {
      free: 150, low: 250, moderate: 350, high: 450, severe: 600,
    };
    return { ...h, liveLevel, color: meta.color, radius: radiusMap[liveLevel] };
  }).filter(h => h.liveLevel !== 'free'); // hide free-flow spots (no circle needed)
};
