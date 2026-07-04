import React, { useState } from 'react';
import type { ComparisonResponse } from '../lib/api';
import { BarChart2, ChevronDown, ChevronUp } from 'lucide-react';
import './AnalyticsOverlay.css';

interface Props {
  comparison: ComparisonResponse | null;
  activeAlgo: string;
}

const ALGOS = [
  { id: 'dijkstra'      as const, label: 'Dijkstra', color: '#8b5cf6' },
  { id: 'astar'         as const, label: 'A*',       color: '#3b82f6' },
  { id: 'floyd_warshall'as const, label: 'F-W',      color: '#10b981' },
];

export const AnalyticsOverlay: React.FC<Props> = ({ comparison, activeAlgo }) => {
  const [open, setOpen] = useState(true);

  if (!comparison) return null;

  const getTime    = (id: typeof ALGOS[number]['id']) => comparison[id]?.analytics?.execution_time_ms ?? 0;
  const getMem     = (id: typeof ALGOS[number]['id']) => comparison[id]?.analytics?.memory_usage_kb ?? 0;
  const getNodes   = (id: typeof ALGOS[number]['id']) => comparison[id]?.analytics?.nodes_visited ?? 0;
  const getDist    = (id: typeof ALGOS[number]['id']) => comparison[id]?.distance_km ?? 0;
  const getDur     = (id: typeof ALGOS[number]['id']) => comparison[id]?.duration_min ?? 0;

  const maxTime  = Math.max(...ALGOS.map(a => getTime(a.id)),  0.0001);
  const maxMem   = Math.max(...ALGOS.map(a => getMem(a.id)),   0.0001);
  const maxNodes = Math.max(...ALGOS.map(a => getNodes(a.id)), 0.0001);

  /** Render one horizontal bar row */
  const Bar = ({
    label, value, max, color, unit, isActive,
  }: { label: string; value: number; max: number; color: string; unit: string; isActive: boolean }) => {
    const pct = Math.max(4, (value / max) * 100);
    return (
      <div className={`ao-bar-row ${isActive ? 'ao-bar-active' : ''}`}>
        <span className="ao-bar-label">{label}</span>
        <div className="ao-bar-track">
          <div
            className="ao-bar-fill"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
        <span className="ao-bar-val">{unit === 'ms' ? value.toFixed(3) : unit === 'KB' ? value.toFixed(1) : value}{' '}{unit}</span>
      </div>
    );
  };

  return (
    <div className="ao-panel">
      {/* Header */}
      <div className="ao-header" onClick={() => setOpen(o => !o)}>
        <div className="ao-header-left">
          <BarChart2 size={13} color="#3b82f6" />
          <span>Algorithm Analytics</span>
          <span className="ao-live-badge">LIVE</span>
        </div>
        <button className="ao-collapse-btn">
          {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </button>
      </div>

      {open && (
        <div className="ao-body">
          {/* Summary row: distance + duration for active algo */}
          <div className="ao-summary-row">
            {ALGOS.map(a => {
              const isActive = activeAlgo === a.id;
              return (
                <div key={a.id} className={`ao-summary-card ${isActive ? 'ao-summary-active' : ''}`}
                     style={{ borderTopColor: isActive ? a.color : 'transparent' }}>
                  <span className="ao-sum-algo" style={{ color: isActive ? a.color : '#64748b' }}>{a.label}</span>
                  {comparison[a.id]?.found ? (
                    <>
                      <span className="ao-sum-stat">{getDur(a.id).toFixed(0)}<em>min</em></span>
                      <span className="ao-sum-stat">{getDist(a.id).toFixed(1)}<em>km</em></span>
                    </>
                  ) : (
                    <span className="ao-sum-na">—</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bar charts */}
          <div className="ao-section-title">Exec Time (ms)</div>
          {ALGOS.map(a => (
            <Bar key={a.id} label={a.label} value={getTime(a.id)} max={maxTime}
                 color={a.color} unit="ms" isActive={activeAlgo === a.id} />
          ))}

          <div className="ao-section-title" style={{ marginTop: 10 }}>Nodes Explored</div>
          {ALGOS.map(a => (
            <Bar key={a.id} label={a.label} value={getNodes(a.id)} max={maxNodes}
                 color={a.color} unit="" isActive={activeAlgo === a.id} />
          ))}

          <div className="ao-section-title" style={{ marginTop: 10 }}>Memory (KB)</div>
          {ALGOS.map(a => (
            <Bar key={a.id} label={a.label} value={getMem(a.id)} max={maxMem}
                 color={a.color} unit="KB" isActive={activeAlgo === a.id} />
          ))}

          {/* Complexity reference */}
          <div className="ao-complexity-row">
            <span style={{ color: '#8b5cf6' }}>Dijkstra: O((V+E)logV)</span>
            <span style={{ color: '#3b82f6' }}>A*: O(E logV)</span>
            <span style={{ color: '#10b981' }}>F-W: O(V³)</span>
          </div>
        </div>
      )}
    </div>
  );
};
