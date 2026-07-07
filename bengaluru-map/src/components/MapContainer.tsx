import React, { useEffect, useState, useCallback } from 'react';
import {
  MapContainer as LeafletMap, TileLayer, Marker, Popup,
  Polyline, Circle, useMap, useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapContainer.css';
import { getLiveHotspots } from '../lib/traffic';
import type { LiveHotspot } from '../lib/traffic';
import type { RouteOption, SelectedLocation } from '../lib/routing';
import type { NetworkNode, NetworkEdge } from '../lib/api';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon   from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

const BENGALURU: [number, number] = [12.9716, 77.5946];

const ROUTE_COLORS = ['#2563eb', '#64748b', '#94a3b8']; // Blue, Slate, Light Slate

const makePin = (fill: string, letter: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="40" viewBox="0 0 30 40">
    <path d="M15 0C6.716 0 0 6.716 0 15c0 9.75 15 25 15 25S30 24.75 30 15C30 6.716 23.284 0 15 0z"
          fill="${fill}" stroke="white" stroke-width="2"/>
    <text x="15" y="20" text-anchor="middle" font-size="13" font-weight="bold"
          font-family="Inter,sans-serif" fill="white">${letter}</text>
  </svg>`;
  return L.divIcon({ html: svg, className: '', iconSize: [30,40], iconAnchor:[15,40], popupAnchor:[0,-42] });
};

const blockIcon = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <circle cx="14" cy="14" r="13" fill="#ef4444" stroke="white" stroke-width="2"/>
    <line x1="8" y1="8" x2="20" y2="20" stroke="white" stroke-width="3" stroke-linecap="round"/>
    <line x1="20" y1="8" x2="8"  y2="20" stroke="white" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  return L.divIcon({ html: svg, className: '', iconSize: [28,28], iconAnchor:[14,14], popupAnchor:[0,-16] });
};

const gpsIcon = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="8" fill="#2563eb" stroke="white" stroke-width="3"/>
    <circle cx="10" cy="10" r="3" fill="white"/>
  </svg>`;
  return L.divIcon({ html: svg, className: '', iconSize:[20,20], iconAnchor:[10,10], popupAnchor:[0,-12] });
};

/* Auto-fit map to route bounds */
const FitBounds = ({ coords }: { coords: [number,number][] }) => {
  const map = useMap();
  useEffect(() => {
    if (coords.length > 1) map.fitBounds(coords as any, { padding:[50,50] });
  }, [coords, map]);
  return null;
};

/* Click handler for placing road blocks */
const MapClickHandler = ({ active, onMapClick }: { active: boolean; onMapClick: (lat: number, lon: number) => void }) => {
  useMapEvents({ click: (e) => { if (active) onMapClick(e.latlng.lat, e.latlng.lng); } });
  return null;
};

interface Props {
  // Original Props
  routes:          RouteOption[];
  activeRouteIdx:  number;
  onRouteSelect:   (i: number) => void;
  currentPosition: [number,number] | null;
  originCoords:    [number,number] | null;
  destCoords:      [number,number] | null;
  blockLocations:  SelectedLocation[];
  showHotspots:    boolean;
  isAddingBlock:   boolean;
  onMapClick:      (lat: number, lon: number) => void;
  metroSegments?:  import('../lib/routing').MetroSegment[];

  // Custom Graph Props
  isCustomGraphMode?: boolean;
  networkNodes?: NetworkNode[];
  networkEdges?: NetworkEdge[];
  activePathIds?: string[];
  onNodeSelect?: (id: string, type: 'origin' | 'destination') => void;
  onToggleClosure?: (source: string, destination: string, isClosed: boolean) => void;
  onUpdateTraffic?: (source: string, destination: string, level: string) => void;
}

const MapContainer: React.FC<Props> = ({
  routes, activeRouteIdx, currentPosition,
  originCoords, destCoords, blockLocations,
  showHotspots, isAddingBlock, onMapClick, metroSegments,
  
  isCustomGraphMode = false,
  networkNodes = [],
  networkEdges = [],
  activePathIds = [],
  onNodeSelect,
  onToggleClosure,
  onUpdateTraffic,
}) => {
  const activeCoords = routes[activeRouteIdx]?.coords ?? null;
  const isMetroMode  = !isCustomGraphMode && !!metroSegments?.length;

  /* ---- Dynamic live hotspots: refresh every 60 s ---- */
  const [liveHotspots, setLiveHotspots] = useState<LiveHotspot[]>(() => getLiveHotspots());
  const refreshHotspots = useCallback(() => setLiveHotspots(getLiveHotspots()), []);
  useEffect(() => {
    refreshHotspots();
    const id = setInterval(refreshHotspots, 60_000);
    return () => clearInterval(id);
  }, [refreshHotspots]);

  // Traffic Colors map
  const TRAFFIC_COLORS = {
    LOW: '#22c55e',      // Green
    MEDIUM: '#eab308',   // Yellow
    HIGH: '#f97316',     // Orange
    SEVERE: '#ef4444'    // Red
  };

  // Helper to find node coordinates
  const nodeCoordsMap = React.useMemo(() => {
    const map: Record<string, [number, number]> = {};
    networkNodes.forEach(n => {
      map[n.id] = [n.lat, n.lng];
    });
    return map;
  }, [networkNodes]);

  // Helper to check if edge is part of active path
  const isEdgeInActivePath = useCallback((u: string, v: string) => {
    if (!activePathIds || activePathIds.length < 2) return false;
    for (let i = 0; i < activePathIds.length - 1; i++) {
      const p1 = activePathIds[i];
      const p2 = activePathIds[i+1];
      if ((p1 === u && p2 === v) || (p1 === v && p2 === u)) {
        return true;
      }
    }
    return false;
  }, [activePathIds]);

  // Get active path coordinates for fitting bounds in Custom Mode
  const activePathCoords = React.useMemo(() => {
    if (!isCustomGraphMode || !activePathIds.length) return null;
    return activePathIds
      .map(id => nodeCoordsMap[id])
      .filter((coord): coord is [number, number] => !!coord);
  }, [isCustomGraphMode, activePathIds, nodeCoordsMap]);

  return (
    <LeafletMap center={currentPosition || BENGALURU} zoom={12} style={{ width:'100%', height:'100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapClickHandler active={isAddingBlock} onMapClick={onMapClick} />

      {/* Fit bounds dynamically */}
      {!isCustomGraphMode && activeCoords && <FitBounds coords={activeCoords} />}
      {isCustomGraphMode && activePathCoords && activePathCoords.length > 1 && <FitBounds coords={activePathCoords} />}

      {/* GPS dot */}
      {currentPosition && (
        <Marker position={currentPosition} icon={gpsIcon()}>
          <Popup>📍 Your location</Popup>
        </Marker>
      )}

      {/* Origin A pin */}
      {originCoords && (
        <Marker position={originCoords} icon={makePin('#16a34a','A')}>
          <Popup>🟢 Origin</Popup>
        </Marker>
      )}

      {/* Destination B pin */}
      {destCoords && (
        <Marker position={destCoords} icon={makePin('#dc2626','B')}>
          <Popup>🔴 Destination</Popup>
        </Marker>
      )}

      {/* ────────────────── MODE 1: MULTI-MODAL ROUTING (DEFAULT) ────────────────── */}
      {!isCustomGraphMode && (
        <>
          {/* All alternative route polylines (non-metro) */}
          {!isMetroMode && routes.map((r, i) => {
            const isActive = i === activeRouteIdx;
            const color    = ROUTE_COLORS[i] ?? '#6b7280';
            return (
              <React.Fragment key={i}>
                {isActive && <Polyline positions={r.coords} pathOptions={{ color, weight:10, opacity:0.15 }} />}
                <Polyline
                  positions={r.coords}
                  pathOptions={{
                    color, weight: isActive ? 5 : 3, opacity: isActive ? 0.9 : 0.4,
                    dashArray: isActive ? undefined : '8 6',
                    className: isActive ? 'route-polyline' : '',
                  }}
                />
              </React.Fragment>
            );
          })}

          {/* Metro mode: draw walk + metro segments in their own colors */}
          {isMetroMode && metroSegments!.map((seg, i) => (
            <React.Fragment key={i}>
              <Polyline
                positions={seg.coords}
                pathOptions={{
                  color: seg.color,
                  weight: seg.type === 'metro' ? 6 : 4,
                  opacity: 0.9,
                  dashArray: seg.type === 'walk' ? '6 5' : undefined,
                  className: seg.type === 'metro' ? 'route-polyline' : '',
                }}
              />
            </React.Fragment>
          ))}

          {/* Traffic hotspot circles — dynamic live levels */}
          {showHotspots && liveHotspots.map(h => (
            <React.Fragment key={h.name}>
              <Circle
                center={[h.lat, h.lon]}
                radius={h.radius}
                pathOptions={{
                  color: h.color,
                  fillColor: h.color,
                  fillOpacity: h.liveLevel === 'severe' ? 0.28 : 0.18,
                  weight: h.liveLevel === 'severe' ? 2 : 1.5,
                }}
              />
              <Marker
                position={[h.lat, h.lon]}
                icon={L.divIcon({
                  html: `<div style="background:${h.color};color:white;font-size:10px;font-weight:700;
                         border-radius:4px;padding:2px 6px;white-space:nowrap;
                         border:1px solid rgba(0,0,0,0.2);box-shadow:0 1px 4px rgba(0,0,0,0.25);
                         font-family:Inter,sans-serif;max-width:160px;overflow:hidden;text-overflow:ellipsis">
                         ${h.name}
                       </div>`,
                  className: '', iconAnchor: [0, 0],
                })}
              >
                <Popup>
                  <strong>{h.name}</strong><br />
                  Zone: {h.zone}<br />
                  Live Status: <strong style={{color: h.color}}>{h.liveLevel.toUpperCase()}</strong>
                </Popup>
              </Marker>
            </React.Fragment>
          ))}
        </>
      )}

      {/* ────────────────── MODE 2: CUSTOM GRAPH ROUTING ────────────────── */}
      {isCustomGraphMode && (
        <>
          {/* Render road edges */}
          {networkEdges.map((edge, i) => {
            const startPoint = nodeCoordsMap[edge.source];
            const endPoint = nodeCoordsMap[edge.destination];
            if (!startPoint || !endPoint) return null;
            
            const isPath = isEdgeInActivePath(edge.source, edge.destination);
            
            let color = TRAFFIC_COLORS[edge.traffic] || '#94a3b8';
            let dash = undefined;
            let weight = 4;
            let opacity = 0.6;
            
            if (edge.closed) {
              color = '#ef4444'; // Red dash for closed
              dash = '5 10';
              weight = 3;
            } else if (isPath) {
              weight = 8; // Highlight active path
              opacity = 0.95;
            }

            return (
              <React.Fragment key={`edge-${i}`}>
                {/* Thick highlight backdrop for active route */}
                {isPath && !edge.closed && (
                  <Polyline 
                    positions={[startPoint, endPoint]} 
                    pathOptions={{ color, weight: 14, opacity: 0.25 }}
                  />
                )}
                <Polyline
                  positions={[startPoint, endPoint]}
                  pathOptions={{
                    color,
                    weight,
                    opacity,
                    dashArray: dash,
                    className: isPath ? 'route-polyline' : ''
                  }}
                >
                  <Popup>
                    <div style={{ fontFamily: 'Inter, sans-serif' }}>
                      <strong style={{ fontSize: 13 }}>Road Segment</strong><br />
                      Connection: <strong>{edge.source.toUpperCase()} ⟷ {edge.destination.toUpperCase()}</strong><br />
                      Distance: {edge.distance} km<br />
                      Base Time: {edge.base_time} min<br />
                      Traffic Status: <strong style={{ color: TRAFFIC_COLORS[edge.traffic] }}>{edge.traffic} ({edge.multiplier}x)</strong><br />
                      Status: <strong>{edge.closed ? '⛔ CLOSED' : '🟢 OPEN'}</strong>
                      
                      <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          onClick={() => onToggleClosure?.(edge.source, edge.destination, edge.closed)}
                          style={{
                            fontSize: 10, padding: '4px 8px', borderRadius: 4, cursor: 'pointer',
                            background: edge.closed ? '#22c55e' : '#ef4444', color: 'white', border: 'none'
                          }}
                        >
                          {edge.closed ? 'Open Road' : 'Close Road'}
                        </button>
                        
                        {!edge.closed && (
                          <select
                            value={edge.traffic}
                            onChange={(e) => onUpdateTraffic?.(edge.source, edge.destination, e.target.value)}
                            style={{ fontSize: 10, padding: '3px 6px', borderRadius: 4, cursor: 'pointer' }}
                          >
                            <option value="LOW">LOW</option>
                            <option value="MEDIUM">MEDIUM</option>
                            <option value="HIGH">HIGH</option>
                            <option value="SEVERE">SEVERE</option>
                          </select>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Polyline>
                
                {/* Closure indicator icon center-point */}
                {edge.closed && (
                  <Marker
                    position={[
                      (startPoint[0] + endPoint[0]) / 2,
                      (startPoint[1] + endPoint[1]) / 2
                    ]}
                    icon={blockIcon()}
                  >
                    <Popup>⛔ Road closed by simulation</Popup>
                  </Marker>
                )}
              </React.Fragment>
            );
          })}

          {/* Render graph nodes */}
          {networkNodes.map((node) => {
            const isOrigin = originCoords && Math.abs(originCoords[0] - node.lat) < 0.001 && Math.abs(originCoords[1] - node.lng) < 0.001;
            const isDest = destCoords && Math.abs(destCoords[0] - node.lat) < 0.001 && Math.abs(destCoords[1] - node.lng) < 0.001;
            
            let circleColor = '#1e293b';
            let fillColor = '#64748b';
            let radius = 180;
            
            if (isOrigin) {
              circleColor = '#ffffff';
              fillColor = '#22c55e';
              radius = 250;
            } else if (isDest) {
              circleColor = '#ffffff';
              fillColor = '#ef4444';
              radius = 250;
            }

            return (
              <React.Fragment key={node.id}>
                <Circle
                  center={[node.lat, node.lng]}
                  radius={radius}
                  pathOptions={{
                    color: circleColor,
                    fillColor: fillColor,
                    fillOpacity: 0.9,
                    weight: 2
                  }}
                >
                  <Popup>
                    <div style={{ fontFamily: 'Inter, sans-serif' }}>
                      <strong style={{ fontSize: 14 }}>{node.name}</strong><br />
                      ID: <code>{node.id}</code><br />
                      Coordinates: {node.lat.toFixed(4)}, {node.lng.toFixed(4)}
                      
                      <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                        <button
                          onClick={() => onNodeSelect?.(node.id, 'origin')}
                          style={{
                            fontSize: 10, padding: '4px 8px', borderRadius: 4, cursor: 'pointer',
                            background: '#22c55e', color: 'white', border: 'none'
                          }}
                        >
                          🟢 Set Origin
                        </button>
                        <button
                          onClick={() => onNodeSelect?.(node.id, 'destination')}
                          style={{
                            fontSize: 10, padding: '4px 8px', borderRadius: 4, cursor: 'pointer',
                            background: '#ef4444', color: 'white', border: 'none'
                          }}
                        >
                          🔴 Set Destination
                        </button>
                      </div>
                    </div>
                  </Popup>
                </Circle>
                
                {/* Node Text Label on Map */}
                <Marker
                  position={[node.lat, node.lng]}
                  icon={L.divIcon({
                    html: `<div style="background:rgba(15,23,42,0.85);color:#cbd5e1;font-size:9px;font-weight:600;
                           border-radius:3px;padding:1px 4px;white-space:nowrap;
                           border:1px solid rgba(255,255,255,0.1);
                           font-family:Inter,sans-serif;margin-left:12px;margin-top:-6px">
                           ${node.name}
                         </div>`,
                    className: '', iconAnchor: [0, 0]
                  })}
                  interactive={false}
                />
              </React.Fragment>
            );
          })}
        </>
      )}

      {/* Road block markers (standard) */}
      {!isCustomGraphMode && blockLocations.map((b, i) => (
        <Marker key={i} position={[b.lat, b.lon]} icon={blockIcon()}>
          <Popup>🚫 Road Block: {b.name}</Popup>
        </Marker>
      ))}
    </LeafletMap>
  );
};

export default MapContainer;
