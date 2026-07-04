import React from 'react';
import { Route as RouteIcon } from 'lucide-react';
import './Header.css';

interface HeaderProps {
  isSearching?: boolean;
  routeFound?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isSearching = false, routeFound = false }) => {
  const statusLabel = isSearching ? 'Computing…' : routeFound ? 'Route Found' : 'Dijkstra Ready';
  const dotClass    = isSearching ? 'computing'  : routeFound ? 'found'       : 'ready';

  return (
    <header className="header">
      <div className="header-left">
        <RouteIcon size={22} color="var(--primary-accent)" />
        <h1 className="app-title">Smart Route Optimizer</h1>
      </div>
      <div className="header-right">
        <span className="stats-badge mono">O((V+E) log V)</span>
        <div className="status-indicator">
          <span className={`status-dot ${dotClass}`}></span>
          <span className="status-text">{statusLabel}</span>
        </div>
      </div>
    </header>
  );
};
