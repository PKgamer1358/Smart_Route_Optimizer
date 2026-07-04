import React from 'react';
import { ArrowRight, Clock, Milestone, AlertTriangle, Train, Footprints } from 'lucide-react';
import type { SelectedLocation, OSRMResult, RouteOption, TransportMode } from '../../lib/routing';
import { MODE_CONFIG } from '../../lib/routing';
import './Sidebar.css';

const ROUTE_COLORS = ['#2563eb', '#9333ea', '#16a34a'];

interface Props {
  origin: SelectedLocation | null;
  destination: SelectedLocation | null;
  result: OSRMResult | null;
  mode: TransportMode;
  activeIdx: number;
  onSelectRoute: (i: number) => void;
}

export const RouteInfoCard: React.FC<Props> = ({ origin, destination, result, mode, activeIdx, onSelectRoute }) => {
  if (!result || !origin || !destination) return null;
  const best = result.routes[activeIdx] ?? result.routes[0];
  const cfg  = MODE_CONFIG[mode];
  const hasTraffic = best.trafficDurationMin > best.durationMin;

  const fmtMin = (m: number) => m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m} min`;

  return (
    <div className="sidebar-panel">
      <div className="route-info-card">
        {/* Mode tag */}
        <div className="mode-tag">
          <span>{cfg.icon}</span>
          <span>{cfg.label} — {cfg.description}</span>
        </div>

        {/* Origin → Destination */}
        <div className="route-path">
          <span className="route-place">{origin.name}</span>
          <ArrowRight size={13} className="route-arrow" />
          <span className="route-place">{destination.name}</span>
        </div>

        {/* Stats */}
        <div className="route-stats">
          <div className="stat-box">
            <Milestone size={13} className="stat-icon" />
            <span className="stat-label">Distance</span>
            <span className="stat-value">{best.distanceKm} km</span>
          </div>
          <div className="stat-box">
            <Clock size={13} className="stat-icon" />
            <span className="stat-label">{mode === 'car' ? 'Free Flow' : 'Est. Time'}</span>
            <span className="stat-value">{fmtMin(best.durationMin)}</span>
          </div>
          {hasTraffic && (
            <div className="stat-box" style={{ gridColumn:'1/-1' }}>
              <AlertTriangle size={13} className="stat-icon" style={{ color:'var(--danger-color)' }} />
              <span className="stat-label">With Traffic</span>
              <span className="stat-value" style={{ color:'var(--danger-color)' }}>~{fmtMin(best.trafficDurationMin)}</span>
            </div>
          )}
        </div>

        {/* Metro breakdown */}
        {mode === 'metro' && result.metroSegments && (
          <div className="metro-breakdown">
            {result.metroSegments.map((seg, i) => (
              <div key={i} className="metro-seg">
                {seg.type === 'walk'
                  ? <Footprints size={13} color="#16a34a" />
                  : <Train size={13} color="#7c3aed" />}
                <span className="metro-seg-label">{seg.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alternative routes */}
      {result.routes.length > 1 && (
        <div className="alt-routes-panel">
          <div className="alt-routes-title">Route Options</div>
          {result.routes.map((r: RouteOption, i: number) => (
            <div key={i} className={`alt-route-item ${i === activeIdx ? 'active' : ''}`} onClick={() => onSelectRoute(i)}>
              <div className="alt-color-bar" style={{ background: ROUTE_COLORS[i] ?? '#6b7280' }} />
              <div className="alt-route-info">
                <div className="alt-route-label">{r.label}</div>
                <div className="alt-route-stats">
                  {r.distanceKm} km · {fmtMin(r.durationMin)}
                  {r.trafficDurationMin > r.durationMin && <> · <strong>~{fmtMin(r.trafficDurationMin)} w/ traffic</strong></>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
