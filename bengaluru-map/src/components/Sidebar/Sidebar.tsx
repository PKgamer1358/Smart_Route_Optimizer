import React from 'react';
import { SearchPanel }        from './SearchPanel';
import { RouteInfoCard }      from './RouteInfoCard';
import { TrafficPanel }       from './TrafficPanel';
import { RecommendationCard } from './RecommendationCard';
import type { SelectedLocation, OSRMResult, TransportMode } from '../../lib/routing';
import type { Recommendation } from '../../lib/recommender';
import type { NetworkNode, NetworkEdge } from '../../lib/api';
import { RefreshCw, AlertTriangle, Play } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
  // Mode toggle
  isCustomGraphMode: boolean;
  onToggleMode: (val: boolean) => void;

  // ── Mode 1: Multi-Modal ──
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
  routeResult: OSRMResult | null;
  activeRouteIdx: number;
  onSelectRoute: (i: number) => void;
  blockLocations: SelectedLocation[];
  onRemoveBlock: (i: number) => void;
  isAddingBlock: boolean;
  onToggleAddBlock: () => void;
  showHotspots: boolean;
  onToggleHotspots: () => void;
  recommendation: Recommendation | null;
  isRecommending: boolean;
  currentMode: TransportMode;

  // ── Mode 2: Custom Graph ──
  networkNodes: NetworkNode[];
  networkEdges: NetworkEdge[];
  customOrigin: string;
  onCustomOriginChange: (val: string) => void;
  customDestination: string;
  onCustomDestinationChange: (val: string) => void;
  customAlgorithm: 'dijkstra' | 'astar' | 'floyd_warshall';
  onCustomAlgorithmChange: (val: 'dijkstra' | 'astar' | 'floyd_warshall') => void;
  onCustomSearch: () => void;
  onRemoveClosure: (source: string, destination: string) => void;
  onRandomizeTraffic: () => void;
  isPollingActive: boolean;
  onTogglePolling: () => void;
}

export const Sidebar: React.FC<SidebarProps> = (p) => {
  const closedEdges    = p.networkEdges.filter(e => e.closed);
  const activeRoads    = p.networkEdges.length - closedEdges.length;

  return (
    <aside className="sidebar">

      {/* ── Mode Tabs ── */}
      <div className="mode-tabs">
        <button
          className={`mode-tab ${!p.isCustomGraphMode ? 'active' : ''}`}
          onClick={() => p.onToggleMode(false)}
        >
          🗺️ Multi-Modal
        </button>
        <button
          className={`mode-tab ${p.isCustomGraphMode ? 'active' : ''}`}
          onClick={() => p.onToggleMode(true)}
        >
          ⚙️ DAA Graph
        </button>
      </div>

      {/* ════════════════════════════════════
          MODE 1 – MULTI-MODAL ROUTING
         ════════════════════════════════════ */}
      {!p.isCustomGraphMode && (
        <>
          <SearchPanel
            origin={p.origin}           setOrigin={p.setOrigin}
            destination={p.destination} setDestination={p.setDestination}
            mode={p.mode}               setMode={p.setMode}
            onSearch={p.onSearch}       onUseMyLocation={p.onUseMyLocation}
            isSearching={p.isSearching} hasLocation={p.hasLocation}
          />

          <RouteInfoCard
            origin={p.origin}            destination={p.destination}
            result={p.routeResult}       mode={p.mode}
            activeIdx={p.activeRouteIdx} onSelectRoute={p.onSelectRoute}
          />

          {(p.isRecommending || p.recommendation) && (
            <RecommendationCard
              recommendation={p.recommendation}
              isLoading={p.isRecommending}
              currentMode={p.currentMode}
            />
          )}

          <TrafficPanel
            blockLocations={p.blockLocations}  onRemoveBlock={p.onRemoveBlock}
            isAddingBlock={p.isAddingBlock}    onToggleAddBlock={p.onToggleAddBlock}
            showHotspots={p.showHotspots}      onToggleHotspots={p.onToggleHotspots}
          />
        </>
      )}

      {/* ════════════════════════════════════
          MODE 2 – DAA CUSTOM GRAPH
         ════════════════════════════════════ */}
      {p.isCustomGraphMode && (
        <>
          {/* ── Route Planner ── */}
          <div className="sidebar-panel">
            <h2 className="panel-title">Graph Route Planner</h2>

            <div className="input-group">
              <label htmlFor="algo-select">Algorithm</label>
              <select
                id="algo-select"
                className="custom-select"
                value={p.customAlgorithm}
                onChange={e => p.onCustomAlgorithmChange(e.target.value as any)}
              >
                <option value="dijkstra">Dijkstra — O((V+E) log V)</option>
                <option value="astar">A* Search — O(E log V)</option>
                <option value="floyd_warshall">Floyd-Warshall — O(V³)</option>
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="origin-select">Origin (A)</label>
              <select
                id="origin-select"
                className="custom-select"
                value={p.customOrigin}
                onChange={e => p.onCustomOriginChange(e.target.value)}
              >
                <option value="">— Select or click map —</option>
                {p.networkNodes.map(n => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="dest-select">Destination (B)</label>
              <select
                id="dest-select"
                className="custom-select"
                value={p.customDestination}
                onChange={e => p.onCustomDestinationChange(e.target.value)}
              >
                <option value="">— Select or click map —</option>
                {p.networkNodes.map(n => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </div>

            <div className="action-buttons">
              <button
                id="custom-route-btn"
                className="primary-button"
                onClick={p.onCustomSearch}
                disabled={!p.customOrigin || !p.customDestination || p.isSearching}
              >
                {p.isSearching
                  ? <><span className="spinner" /> Computing…</>
                  : <><Play size={15} /> Find Route</>}
              </button>
            </div>

            {/* Hint for map interaction */}
            {(!p.customOrigin || !p.customDestination) && (
              <p className="empty-hint">
                💡 Click any node on the map to set origin then destination, or use the dropdowns above.
              </p>
            )}
          </div>

          {/* ── Traffic Simulation Control ── */}
          <div className="sidebar-panel">
            <div className="panel-header-row">
              <h2 className="panel-title">Traffic Simulator</h2>
              <button className="tp-refresh-btn" onClick={p.onRandomizeTraffic} title="Refresh traffic">
                <RefreshCw size={13} />
              </button>
            </div>

            <div className="traffic-status-box" style={{ borderLeftColor: '#3b82f6' }}>
              <div className="traffic-status-row">
                <span className="traffic-dot" style={{ background: '#22c55e' }} />
                <span className="traffic-label">Engine Running</span>
              </div>
              <div className="traffic-sub">
                {p.networkNodes.length} nodes · {activeRoads} roads open · {closedEdges.length} closed
              </div>
              <div className="traffic-sub" style={{ marginTop: 6 }}>
                <label className="tp-toggle-label">
                  <input
                    type="checkbox"
                    className="tp-checkbox"
                    checked={p.isPollingActive}
                    onChange={p.onTogglePolling}
                  />
                  Live recompute (5s polling)
                </label>
              </div>
            </div>

            {/* Closed roads list */}
            <div className="tp-section-title" style={{ marginTop: 10 }}>
              Closed Roads ({closedEdges.length})
            </div>

            {closedEdges.length === 0 ? (
              <p className="empty-hint">
                All roads open. Click a road segment on the map to close it.
              </p>
            ) : (
              <ul className="block-list">
                {closedEdges.map((edge, i) => {
                  const srcName = p.networkNodes.find(n => n.id === edge.source)?.name ?? edge.source;
                  const dstName = p.networkNodes.find(n => n.id === edge.destination)?.name ?? edge.destination;
                  return (
                    <li key={i} className="block-item">
                      <AlertTriangle size={13} color="#ef4444" />
                      <span className="block-name">{srcName} ↔ {dstName}</span>
                      <button
                        className="block-remove"
                        onClick={() => p.onRemoveClosure(edge.source, edge.destination)}
                        title="Reopen road"
                        style={{ color: '#22c55e', fontSize: '0.7rem', fontWeight: 700 }}
                      >
                        Open
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Map legend */}
            <div className="tp-section-title" style={{ marginTop: 12 }}>Traffic Legend</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {[
                { label: 'Low',    color: '#22c55e' },
                { label: 'Medium', color: '#eab308' },
                { label: 'High',   color: '#f97316' },
                { label: 'Severe', color: '#ef4444' },
                { label: 'Closed', color: '#ef4444', dash: true },
              ].map(item => (
                <div key={item.label} style={{ display:'flex', alignItems:'center', gap:4, fontSize:'0.72rem' }}>
                  <span style={{
                    display:'inline-block', width:22, height:3,
                    background: item.color,
                    borderRadius: 2,
                    borderTop: item.dash ? `2px dashed ${item.color}` : 'none',
                    opacity: item.dash ? 0.7 : 1,
                  }} />
                  <span style={{ color:'#94a3b8' }}>{item.label}</span>
                </div>
              ))}
            </div>

            <p className="empty-hint" style={{ marginTop: 10 }}>
              📊 Smart recommendations and algorithm analytics appear as overlays on the map →
            </p>
          </div>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
