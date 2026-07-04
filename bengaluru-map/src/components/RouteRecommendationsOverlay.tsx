import React from 'react';
import type { RecommendationsResponse } from '../lib/api';
import { Zap, Ruler, ShieldAlert, Scale, ChevronDown, ChevronUp } from 'lucide-react';
import './RouteRecommendationsOverlay.css';

interface Props {
  recommendations: RecommendationsResponse | null;
  activeKey: 'fastest' | 'shortest' | 'least_traffic' | 'balanced';
  onSelect: (key: 'fastest' | 'shortest' | 'least_traffic' | 'balanced') => void;
  isSearching?: boolean;
}

const CARD_CONFIG = [
  {
    key: 'fastest' as const,
    title: 'Fastest',
    icon: Zap,
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.12)',
    border: 'rgba(59,130,246,0.4)',
  },
  {
    key: 'shortest' as const,
    title: 'Shortest',
    icon: Ruler,
    color: '#10b981',
    bg: 'rgba(16,185,129,0.12)',
    border: 'rgba(16,185,129,0.4)',
  },
  {
    key: 'least_traffic' as const,
    title: 'Low Traffic',
    icon: ShieldAlert,
    color: '#a855f7',
    bg: 'rgba(168,85,247,0.12)',
    border: 'rgba(168,85,247,0.4)',
  },
  {
    key: 'balanced' as const,
    title: 'Balanced',
    icon: Scale,
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)',
    border: 'rgba(245,158,11,0.4)',
  },
];

export const RouteRecommendationsOverlay: React.FC<Props> = ({
  recommendations,
  activeKey,
  onSelect,
  isSearching,
}) => {
  const [collapsed, setCollapsed] = React.useState(false);

  if (!recommendations && !isSearching) return null;

  return (
    <div className="rec-overlay">
      {/* Header */}
      <div className="rec-overlay-header" onClick={() => setCollapsed(c => !c)}>
        <div className="rec-overlay-title">
          <span className="rec-overlay-icon">✨</span>
          <span>Smart Recommendations</span>
        </div>
        <button className="rec-overlay-collapse-btn">
          {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {!collapsed && (
        <div className="rec-overlay-body">
          {isSearching && !recommendations ? (
            <div className="rec-overlay-loading">
              <span className="rec-spinner" />
              <span>Computing routes…</span>
            </div>
          ) : (
            <div className="rec-overlay-cards">
              {CARD_CONFIG.map(cfg => {
                const det = recommendations?.[cfg.key];
                const isActive = activeKey === cfg.key;
                const Icon = cfg.icon;

                return (
                  <div
                    key={cfg.key}
                    className={`rec-overlay-card ${isActive ? 'active' : ''} ${!det?.found ? 'unavailable' : ''}`}
                    style={{
                      borderColor: isActive ? cfg.border : 'rgba(255,255,255,0.06)',
                      background: isActive ? cfg.bg : 'rgba(15,23,42,0.5)',
                    }}
                    onClick={() => det?.found && onSelect(cfg.key)}
                    title={!det?.found ? 'Route not found' : undefined}
                  >
                    {/* Card Top */}
                    <div className="rec-card-top">
                      <span className="rec-card-icon" style={{ color: cfg.color }}>
                        <Icon size={13} />
                      </span>
                      <span className="rec-card-title" style={{ color: isActive ? cfg.color : '#f1f5f9' }}>
                        {cfg.title}
                      </span>
                      {isActive && (
                        <span className="rec-active-dot" style={{ background: cfg.color }} />
                      )}
                    </div>

                    {/* Stats */}
                    {det?.found ? (
                      <div className="rec-card-stats">
                        <div className="rec-stat-item">
                          <span className="rec-stat-val" style={{ color: isActive ? cfg.color : '#e2e8f0' }}>
                            {det.duration_min?.toFixed(0)}
                          </span>
                          <span className="rec-stat-label">min</span>
                        </div>
                        <div className="rec-stat-divider" />
                        <div className="rec-stat-item">
                          <span className="rec-stat-val">{det.distance_km?.toFixed(1)}</span>
                          <span className="rec-stat-label">km</span>
                        </div>
                        <div className="rec-stat-divider" />
                        <div className="rec-stat-item">
                          <span className="rec-stat-val">{det.traffic_score?.toFixed(1)}</span>
                          <span className="rec-stat-label">×traf</span>
                        </div>
                      </div>
                    ) : (
                      <div className="rec-card-unavail">No route</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
