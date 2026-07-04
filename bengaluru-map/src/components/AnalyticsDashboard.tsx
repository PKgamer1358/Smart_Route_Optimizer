import React from 'react';
import type { ComparisonResponse } from '../lib/api';
import './AnalyticsDashboard.css';

interface Props {
  comparison: ComparisonResponse | null;
  activeAlgo: string;
}

export const AnalyticsDashboard: React.FC<Props> = ({ comparison, activeAlgo }) => {
  if (!comparison) {
    return (
      <div className="analytics-empty-state">
        <div className="empty-icon">📊</div>
        <h3>No Analytics Loaded</h3>
        <p>Plan a route between source and destination to view real-time algorithm performance analytics.</p>
      </div>
    );
  }

  const algos = [
    { id: 'dijkstra', name: 'Dijkstra' },
    { id: 'astar', name: 'A* Search' },
    { id: 'floyd_warshall', name: 'Floyd-Warshall' }
  ] as const;

  // Extract values
  const getTime = (id: 'dijkstra' | 'astar' | 'floyd_warshall') => comparison[id]?.analytics?.execution_time_ms ?? 0;
  const getMemory = (id: 'dijkstra' | 'astar' | 'floyd_warshall') => comparison[id]?.analytics?.memory_usage_kb ?? 0;
  const getVisited = (id: 'dijkstra' | 'astar' | 'floyd_warshall') => comparison[id]?.analytics?.nodes_visited ?? 0;
  const getDistance = (id: 'dijkstra' | 'astar' | 'floyd_warshall') => comparison[id]?.distance_km ?? 0;
  const getDuration = (id: 'dijkstra' | 'astar' | 'floyd_warshall') => comparison[id]?.duration_min ?? 0;

  const maxTime = Math.max(...algos.map(a => getTime(a.id)), 0.0001);
  const maxMemory = Math.max(...algos.map(a => getMemory(a.id)), 0.0001);
  const maxVisited = Math.max(...algos.map(a => getVisited(a.id)), 0.0001);

  return (
    <div className="analytics-dashboard">
      <div className="analytics-header">
        <h3 className="analytics-title">Algorithm Performance Analytics</h3>
        <span className="live-pill">LIVE BENCHMARK</span>
      </div>

      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Dijkstra</th>
              <th>A* Search</th>
              <th>Floyd-Warshall</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Execution Time</strong></td>
              <td className={activeAlgo === 'dijkstra' ? 'active-cell' : ''}>
                <span className="metric-val">{getTime('dijkstra').toFixed(3)} ms</span>
              </td>
              <td className={activeAlgo === 'astar' ? 'active-cell' : ''}>
                <span className="metric-val">{getTime('astar').toFixed(3)} ms</span>
              </td>
              <td className={activeAlgo === 'floyd_warshall' ? 'active-cell' : ''}>
                <span className="metric-val">{getTime('floyd_warshall').toFixed(3)} ms</span>
                <span className="subtext">(Reconstruction)</span>
              </td>
            </tr>
            <tr>
              <td><strong>Nodes Explored</strong></td>
              <td className={activeAlgo === 'dijkstra' ? 'active-cell' : ''}>
                <span className="metric-val">{getVisited('dijkstra')} nodes</span>
              </td>
              <td className={activeAlgo === 'astar' ? 'active-cell' : ''}>
                <span className="metric-val">{getVisited('astar')} nodes</span>
              </td>
              <td className={activeAlgo === 'floyd_warshall' ? 'active-cell' : ''}>
                <span className="metric-val">{getVisited('floyd_warshall')} nodes</span>
                <span className="subtext">(Global Matrix)</span>
              </td>
            </tr>
            <tr>
              <td><strong>Memory Allocated</strong></td>
              <td className={activeAlgo === 'dijkstra' ? 'active-cell' : ''}>
                <span className="metric-val">{getMemory('dijkstra').toFixed(2)} KB</span>
              </td>
              <td className={activeAlgo === 'astar' ? 'active-cell' : ''}>
                <span className="metric-val">{getMemory('astar').toFixed(2)} KB</span>
              </td>
              <td className={activeAlgo === 'floyd_warshall' ? 'active-cell' : ''}>
                <span className="metric-val">{getMemory('floyd_warshall').toFixed(2)} KB</span>
              </td>
            </tr>
            <tr>
              <td><strong>Route Distance</strong></td>
              <td className={activeAlgo === 'dijkstra' ? 'active-cell' : ''}>
                <span className="metric-val">{getDistance('dijkstra').toFixed(1)} km</span>
              </td>
              <td className={activeAlgo === 'astar' ? 'active-cell' : ''}>
                <span className="metric-val">{getDistance('astar').toFixed(1)} km</span>
              </td>
              <td className={activeAlgo === 'floyd_warshall' ? 'active-cell' : ''}>
                <span className="metric-val">{getDistance('floyd_warshall').toFixed(1)} km</span>
              </td>
            </tr>
            <tr>
              <td><strong>Route Cost (Duration)</strong></td>
              <td className={activeAlgo === 'dijkstra' ? 'active-cell' : ''}>
                <span className="metric-val text-primary">{getDuration('dijkstra').toFixed(0)} mins</span>
              </td>
              <td className={activeAlgo === 'astar' ? 'active-cell' : ''}>
                <span className="metric-val text-primary">{getDuration('astar').toFixed(0)} mins</span>
              </td>
              <td className={activeAlgo === 'floyd_warshall' ? 'active-cell' : ''}>
                <span className="metric-val text-primary">{getDuration('floyd_warshall').toFixed(0)} mins</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="analytics-charts-grid">
        {/* Chart 1: Execution Time */}
        <div className="chart-card">
          <h4>Execution Time (ms)</h4>
          <p className="chart-desc">Lower is better. A* uses goal-directed heuristics, Floyd-Warshall retrieves in O(V) via lookup.</p>
          <div className="svg-chart-container">
            <svg viewBox="0 0 320 120" className="bar-chart">
              {algos.map((algo, index) => {
                const val = getTime(algo.id);
                const pct = (val / maxTime) * 100;
                const barWidth = Math.max(5, pct * 2); // Map to 200px max width
                const isActive = activeAlgo === algo.id;
                
                return (
                  <g key={algo.id} transform={`translate(0, ${index * 35 + 10})`}>
                    <text x="10" y="18" className="chart-label">{algo.name}</text>
                    <rect x="110" y="5" width="180" height="15" rx="3" className="bar-bg" />
                    <rect 
                      x="110" y="5" 
                      width={barWidth} 
                      height="15" 
                      rx="3" 
                      className={`bar-fill bar-fill-${algo.id} ${isActive ? 'bar-active' : ''}`}
                    />
                    <text x={115 + barWidth} y="16" className="chart-value">
                      {val.toFixed(3)}ms
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Chart 2: Nodes Explored */}
        <div className="chart-card">
          <h4>Search Space (Nodes Explored)</h4>
          <p className="chart-desc">Fewer is better. A* limits search space by guiding the frontier toward the destination.</p>
          <div className="svg-chart-container">
            <svg viewBox="0 0 320 120" className="bar-chart">
              {algos.map((algo, index) => {
                const val = getVisited(algo.id);
                const pct = (val / maxVisited) * 100;
                const barWidth = Math.max(5, pct * 2);
                const isActive = activeAlgo === algo.id;
                
                return (
                  <g key={algo.id} transform={`translate(0, ${index * 35 + 10})`}>
                    <text x="10" y="18" className="chart-label">{algo.name}</text>
                    <rect x="110" y="5" width="180" height="15" rx="3" className="bar-bg" />
                    <rect 
                      x="110" y="5" 
                      width={barWidth} 
                      height="15" 
                      rx="3" 
                      className={`bar-fill bar-fill-${algo.id} ${isActive ? 'bar-active' : ''}`}
                      style={{ fill: '#3b82f6' }}
                    />
                    <text x={115 + barWidth} y="16" className="chart-value">
                      {val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Chart 3: Memory Usage */}
        <div className="chart-card">
          <h4>Memory Allocated (KB)</h4>
          <p className="chart-desc">Heap and traceback allocations. Floyd-Warshall caches precomputations to save active runtime overhead.</p>
          <div className="svg-chart-container">
            <svg viewBox="0 0 320 120" className="bar-chart">
              {algos.map((algo, index) => {
                const val = getMemory(algo.id);
                const pct = (val / maxMemory) * 100;
                const barWidth = Math.max(5, pct * 2);
                const isActive = activeAlgo === algo.id;
                
                return (
                  <g key={algo.id} transform={`translate(0, ${index * 35 + 10})`}>
                    <text x="10" y="18" className="chart-label">{algo.name}</text>
                    <rect x="110" y="5" width="180" height="15" rx="3" className="bar-bg" />
                    <rect 
                      x="110" y="5" 
                      width={barWidth} 
                      height="15" 
                      rx="3" 
                      className={`bar-fill bar-fill-${algo.id} ${isActive ? 'bar-active' : ''}`}
                      style={{ fill: '#10b981' }}
                    />
                    <text x={115 + barWidth} y="16" className="chart-value">
                      {val.toFixed(1)} KB
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
