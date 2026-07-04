import React, { useState, useEffect, useCallback } from 'react';
import { getCurrentTraffic, getLiveHotspots, LEVEL_META } from '../../lib/traffic';
import type { LiveHotspot, TrafficLevel } from '../../lib/traffic';
import type { SelectedLocation } from '../../lib/routing';
import { XCircle, AlertTriangle, MapPin, RefreshCw, Clock } from 'lucide-react';
import { CollapsibleSection } from '../ui/CollapsibleSection';
import './Sidebar.css';

interface TrafficPanelProps {
  blockLocations: SelectedLocation[];
  onRemoveBlock: (idx: number) => void;
  isAddingBlock: boolean;
  onToggleAddBlock: () => void;
  showHotspots: boolean;
  onToggleHotspots: () => void;
}

const LEVEL_ORDER: TrafficLevel[] = ['severe', 'high', 'moderate', 'low', 'free'];

export const TrafficPanel: React.FC<TrafficPanelProps> = ({
  blockLocations, onRemoveBlock,
  isAddingBlock, onToggleAddBlock,
  showHotspots, onToggleHotspots,
}) => {
  const [traffic,    setTraffic]    = useState(() => getCurrentTraffic());
  const [hotspots,   setHotspots]   = useState<LiveHotspot[]>(() => getLiveHotspots());
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [spinning,   setSpinning]   = useState(false);

  const refresh = useCallback(() => {
    setSpinning(true);
    setTraffic(getCurrentTraffic());
    setHotspots(getLiveHotspots());
    setLastUpdate(new Date());
    setTimeout(() => setSpinning(false), 600);
  }, []);

  /* Auto-refresh every 60 s */
  useEffect(() => {
    const id = setInterval(refresh, 60_000);
    return () => clearInterval(id);
  }, [refresh]);

  /* Group hotspots by zone */
  const byZone = hotspots.reduce<Record<string, LiveHotspot[]>>((acc, h) => {
    (acc[h.zone] ??= []).push(h);
    return acc;
  }, {});

  const zoneOrder = ['Central', 'South', 'East', 'North', 'West', 'SE', 'Metro', 'Airport'];

  const fmt = (d: Date) =>
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  /* Count by severity */
  const counts = LEVEL_ORDER.reduce<Record<TrafficLevel, number>>((a, l) => {
    a[l] = hotspots.filter(h => h.liveLevel === l).length;
    return a;
  }, {} as Record<TrafficLevel, number>);

  return (
    <CollapsibleSection title="Traffic & Road Blocks" defaultOpen>

      {/* ── Live Condition Banner ── */}
      <div className="traffic-status-box" style={{ borderLeftColor: traffic.color }}>
        <div className="traffic-status-row">
          <span className="traffic-dot" style={{ background: traffic.color }} />
          <span className="traffic-label">{traffic.label}</span>
          <button
            className="tp-refresh-btn"
            onClick={refresh}
            title="Refresh traffic"
            style={{ marginLeft: 'auto' }}
          >
            <RefreshCw size={13} className={spinning ? 'spin' : ''} />
          </button>
        </div>
        <div className="traffic-sub">
          Travel time ×{traffic.multiplier.toFixed(1)} vs free flow
        </div>
        <div className="traffic-sub" style={{ display:'flex', alignItems:'center', gap:4, marginTop:3 }}>
          <Clock size={11} />
          Updated {fmt(lastUpdate)}
        </div>
      </div>

      {/* ── Severity Summary Pills ── */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:5, margin:'8px 0' }}>
        {LEVEL_ORDER.filter(l => counts[l] > 0).map(l => (
          <span key={l} style={{
            background: LEVEL_META[l].color + '22',
            color: LEVEL_META[l].color,
            border: `1px solid ${LEVEL_META[l].color}55`,
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 700,
            padding: '2px 9px',
          }}>
            {counts[l]} {LEVEL_META[l].label}
          </span>
        ))}
      </div>

      {/* ── Hotspot Toggle ── */}
      <div className="tp-row">
        <label className="tp-toggle-label">
          <input
            type="checkbox"
            checked={showHotspots}
            onChange={onToggleHotspots}
            className="tp-checkbox"
          />
          Show all {hotspots.length} live hotspots on map
        </label>
      </div>

      {/* ── All Hotspots by Zone ── */}
      <div className="tp-section-title" style={{ marginTop: 10 }}>
        Live Congestion — All Zones
      </div>

      {zoneOrder.filter(z => byZone[z]?.length).map(zone => (
        <div key={zone} style={{ marginBottom: 8 }}>
          <div style={{
            fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
            color: '#94a3b8', letterSpacing: '0.07em', marginBottom: 4,
          }}>
            {zone}
          </div>
          <ul className="hotspot-list" style={{ margin: 0 }}>
            {(byZone[zone] ?? [])
              .slice()
              .sort((a, b) => LEVEL_ORDER.indexOf(a.liveLevel) - LEVEL_ORDER.indexOf(b.liveLevel))
              .map(h => (
                <li key={h.name} className="hotspot-item">
                  <span className="hotspot-dot" style={{ background: h.color }} />
                  <span className="hotspot-name">{h.name}</span>
                  <span className="hotspot-badge" style={{ color: h.color, fontWeight: 700 }}>
                    {LEVEL_META[h.liveLevel].label}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      ))}

      {/* ── Road Block Section ── */}
      <div className="tp-section-title" style={{ marginTop: 14 }}>Road Blocks</div>

      <button
        className={`tp-block-btn ${isAddingBlock ? 'active' : ''}`}
        onClick={onToggleAddBlock}
      >
        <MapPin size={15} />
        {isAddingBlock ? 'Click on map to place block…' : 'Add Road Block'}
      </button>

      {isAddingBlock && (
        <p className="tp-hint">Click anywhere on the map to mark a road as blocked. Route will avoid it.</p>
      )}

      {blockLocations.length > 0 && (
        <ul className="block-list">
          {blockLocations.map((b, i) => (
            <li key={i} className="block-item">
              <AlertTriangle size={13} color="#ef4444" />
              <span className="block-name">{b.name}</span>
              <button className="block-remove" onClick={() => onRemoveBlock(i)} title="Remove block">
                <XCircle size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </CollapsibleSection>
  );
};
