import React from 'react';
import { LocationSearch }  from '../ui/LocationSearch';
import { ModeSelector }    from '../ui/ModeSelector';
import type { SelectedLocation, TransportMode } from '../../lib/routing';
import { Navigation, MapPin } from 'lucide-react';
import './Sidebar.css';

interface SearchPanelProps {
  origin: SelectedLocation | null;
  setOrigin: (l: SelectedLocation | null) => void;
  destination: SelectedLocation | null;
  setDestination: (l: SelectedLocation | null) => void;
  mode: TransportMode;
  setMode: (m: TransportMode) => void;
  onSearch: () => void;
  onUseMyLocation: () => void;
  isSearching: boolean;
  hasLocation: boolean;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({
  origin, setOrigin, destination, setDestination,
  mode, setMode, onSearch, onUseMyLocation,
  isSearching, hasLocation,
}) => (
  <div className="sidebar-panel search-panel">
    <h2 className="panel-title">Route Planner</h2>

    <ModeSelector mode={mode} onChange={setMode} />

    <div className="input-group">
      <label htmlFor="origin-input">From</label>
      <LocationSearch id="origin-input" placeholder="Search origin in Bangalore…" value={origin} onSelect={setOrigin} />
    </div>

    <div className="input-group">
      <label htmlFor="dest-input">To</label>
      <LocationSearch id="dest-input" placeholder="Search destination in Bangalore…" value={destination} onSelect={setDestination} />
    </div>

    <div className="action-buttons">
      <button id="find-route-btn" className="primary-button" onClick={onSearch} disabled={!origin || !destination || isSearching}>
        {isSearching
          ? <><span className="spinner" /> Computing…</>
          : <><Navigation size={16} /> Find Route</>}
      </button>
      <button id="use-location-btn" className="secondary-button" onClick={onUseMyLocation}>
        <MapPin size={16} color={hasLocation ? 'var(--primary-accent)' : undefined} />
        {hasLocation ? 'Use My Location' : 'Waiting for GPS…'}
      </button>
    </div>

    {!origin && !destination && (
      <p className="empty-hint">Type any landmark, area, or address in Bangalore.</p>
    )}
  </div>
);
