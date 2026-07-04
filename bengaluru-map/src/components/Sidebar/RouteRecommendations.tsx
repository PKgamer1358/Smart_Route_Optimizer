import React from 'react';
import type { RecommendationsResponse } from '../../lib/api';
import { Zap, Ruler, ShieldAlert, Scale } from 'lucide-react';
import './RouteRecommendations.css';

interface Props {
  recommendations: RecommendationsResponse | null;
  activeKey: 'fastest' | 'shortest' | 'least_traffic' | 'balanced';
  onSelect: (key: 'fastest' | 'shortest' | 'least_traffic' | 'balanced') => void;
}

export const RouteRecommendations: React.FC<Props> = ({ recommendations, activeKey, onSelect }) => {
  if (!recommendations) return null;

  const cards = [
    {
      key: 'fastest' as const,
      title: 'Fastest Route',
      icon: <Zap size={16} />,
      desc: 'Optimizes travel time',
      color: '#3b82f6',
      bgLight: 'rgba(59, 130, 246, 0.08)',
      detail: recommendations.fastest
    },
    {
      key: 'shortest' as const,
      title: 'Shortest Route',
      icon: <Ruler size={16} />,
      desc: 'Optimizes physical distance',
      color: '#10b981',
      bgLight: 'rgba(16, 185, 129, 0.08)',
      detail: recommendations.shortest
    },
    {
      key: 'least_traffic' as const,
      title: 'Least Traffic',
      icon: <ShieldAlert size={16} />,
      desc: 'Avoids highly congested roads',
      color: '#a855f7',
      bgLight: 'rgba(168, 85, 247, 0.08)',
      detail: recommendations.least_traffic
    },
    {
      key: 'balanced' as const,
      title: 'Balanced Route',
      icon: <Scale size={16} />,
      desc: '0.5 Time + 0.3 Dist + 0.2 Traffic',
      color: '#f59e0b',
      bgLight: 'rgba(245, 158, 11, 0.08)',
      detail: recommendations.balanced
    }
  ];

  return (
    <div className="recommendations-container">
      <h3 className="rec-section-title">Route Recommendations</h3>
      <div className="rec-grid">
        {cards.map(card => {
          const det = card.detail;
          if (!det || !det.found) return null;
          const isActive = activeKey === card.key;
          
          return (
            <div 
              key={card.key}
              className={`rec-card-item ${isActive ? 'active' : ''}`}
              style={{ 
                borderLeftColor: card.color,
                background: isActive ? card.bgLight : undefined
              }}
              onClick={() => onSelect(card.key)}
            >
              <div className="rec-card-header">
                <span className="rec-icon" style={{ color: card.color }}>{card.icon}</span>
                <span className="rec-title">{card.title}</span>
              </div>
              <p className="rec-desc">{card.desc}</p>
              
              <div className="rec-stats-row">
                <div className="rec-stat">
                  <span className="stat-label">TIME</span>
                  <span className="stat-val">{det.duration_min?.toFixed(0)} min</span>
                </div>
                <div className="rec-stat">
                  <span className="stat-label">DIST</span>
                  <span className="stat-val">{det.distance_km?.toFixed(1)} km</span>
                </div>
                <div className="rec-stat">
                  <span className="stat-label">TRAFFIC</span>
                  <span className="stat-val">{det.traffic_score?.toFixed(1)}x</span>
                </div>
              </div>
              
              {isActive && <div className="active-badge" style={{ backgroundColor: card.color }}>ACTIVE</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
