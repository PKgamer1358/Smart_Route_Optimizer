import React from 'react';
import type { TransportMode } from '../../lib/routing';
import { MODE_CONFIG } from '../../lib/routing';
import './ModeSelector.css';

interface ModeSelectorProps {
  mode: TransportMode;
  onChange: (m: TransportMode) => void;
}

const MODES: TransportMode[] = ['car', 'bike', 'metro', 'walk'];

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onChange }) => (
  <div className="mode-selector">
    {MODES.map(m => {
      const cfg = MODE_CONFIG[m];
      return (
        <button
          key={m}
          className={`mode-btn ${mode === m ? 'active' : ''}`}
          onClick={() => onChange(m)}
          title={cfg.description}
          id={`mode-${m}`}
        >
          <span className="mode-icon">{cfg.icon}</span>
          <span className="mode-label">{cfg.label}</span>
        </button>
      );
    })}
  </div>
);
