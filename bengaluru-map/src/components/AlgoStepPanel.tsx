import React, { useEffect, useState } from 'react';
import { RotateCcw, ChevronDown, ChevronUp, Cpu, GitBranch } from 'lucide-react';
import type { DijkstraStep } from '../lib/dijkstra';
import './AlgoStepPanel.css';

/**
 * AlgoStepPanel — Algorithm Trace Visualiser
 * ============================================
 * Shows the step-by-step execution of whichever algorithm was used:
 *   • Dijkstra's SSSP  — for Car / Bike / Walk routing
 *   • BFS              — for Metro routing (min-station-hops)
 *
 * Each step shows:
 *   - The node currently being visited (extracted from min-heap)
 *   - All edge relaxations attempted on its neighbours
 *   - Whether the relaxation succeeded (new dist < old dist)
 *   - A snapshot of the top-5 priority queue items
 */

export type AlgoType = 'dijkstra' | 'astar' | 'floyd_warshall' | 'bfs' | 'none';

interface BFSStep {
  step: number;
  visiting: string;
  neighbours: string[];
  queue: string[];
}

export type AlgoStep = DijkstraStep | BFSStep;

interface AlgoStepPanelProps {
  steps: AlgoStep[];
  algoType: AlgoType;
  pathLabels?: string[]; // final computed path labels
}

const ALGO_META: Record<AlgoType, { name: string; complexity: string; dataStruct: string; color: string; desc: string }> = {
  dijkstra: {
    name: 'Dijkstra\'s SSSP',
    complexity: 'O((V+E) log V)',
    dataStruct: 'Min-Heap Priority Queue',
    color: '#2563eb',
    desc: 'Finds the single-source shortest path on weighted road graph. Greedily picks the lowest-cost unvisited node, then relaxes all outgoing edges.',
  },
  astar: {
    name: 'A* Search',
    complexity: 'O(E log V)',
    dataStruct: 'Min-Heap Priority Queue',
    color: '#3b82f6',
    desc: 'Uses Euclidean distances as heuristics to guide node exploration. Speeds up single-pair shortest path searches significantly.',
  },
  floyd_warshall: {
    name: 'Floyd-Warshall',
    complexity: 'O(V³)',
    dataStruct: '2D Distance Matrix',
    color: '#10b981',
    desc: 'All-Pairs Shortest Path dynamic programming algorithm. Returns results in O(1) query time from precomputed cache.',
  },
  bfs: {
    name: 'Breadth-First Search',
    complexity: 'O(V + E)',
    dataStruct: 'FIFO Queue',
    color: '#7c3aed',
    desc: 'Finds the path with the fewest metro station stops. Explores stations level-by-level from source, guaranteeing minimum hops.',
  },
  none: {
    name: '—',
    complexity: '—',
    dataStruct: '—',
    color: '#94a3b8',
    desc: '',
  },
};

function isDijkstraStep(s: AlgoStep): s is DijkstraStep {
  return 'relaxations' in s;
}

export const AlgoStepPanel: React.FC<AlgoStepPanelProps> = ({ steps, algoType, pathLabels }) => {
  const [isOpen, setIsOpen]               = useState(true);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying]         = useState(true);
  const [showMeta, setShowMeta]           = useState(false);

  useEffect(() => {
    setCurrentStepIdx(0);
    setIsPlaying(true);
  }, [steps]);

  useEffect(() => {
    if (!isPlaying || currentStepIdx >= steps.length - 1) {
      if (currentStepIdx >= steps.length - 1) setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setCurrentStepIdx(p => p + 1), 700);
    return () => clearTimeout(t);
  }, [isPlaying, currentStepIdx, steps.length]);

  if (!steps || steps.length === 0) return null;

  const meta = ALGO_META[algoType];
  const cur  = steps[currentStepIdx];
  const progress = ((currentStepIdx + 1) / steps.length) * 100;

  return (
    <div className={`algo-step-panel ${isOpen ? 'open' : 'closed'}`}>
      {/* ── Header ── */}
      <div className="algo-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="algo-header-left">
          <Cpu size={13} color={meta.color} />
          <span style={{ color: meta.color, fontWeight: 700 }}>{meta.name}</span>
          <span className="algo-complexity-badge" style={{ borderColor: meta.color + '55', color: meta.color }}>
            {meta.complexity}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <button
            className="icon-btn"
            onClick={e => { e.stopPropagation(); setCurrentStepIdx(0); setIsPlaying(true); }}
            title="Replay"
          >
            <RotateCcw size={12} />
          </button>
          {isOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </div>
      </div>

      {isOpen && (
        <div className="algo-content mono">

          {/* Progress bar */}
          <div className="algo-progress-bar">
            <div className="algo-progress-fill" style={{ width: `${progress}%`, background: meta.color }} />
          </div>
          <div className="step-counter">
            Step {currentStepIdx + 1} / {steps.length}
            {!isPlaying && currentStepIdx >= steps.length - 1 && (
              <span className="done-tag">✓ Done</span>
            )}
          </div>

          {/* Current node */}
          <div className="step-visiting">
            Visiting: <span className="highlight" style={{ borderColor: meta.color, color: meta.color }}>
              {cur.visiting}
            </span>
          </div>

          {/* Dijkstra: edge relaxations */}
          {isDijkstraStep(cur) && (
            <>
              <div className="step-relaxations">
                {cur.relaxations.length > 0
                  ? cur.relaxations.map((r, i) => (
                    <div key={i} className={`relaxation ${r.relaxed ? 'success' : ''}`}>
                      <div className="relax-edge">→ {r.edge}</div>
                      <div className="relax-cost">
                        {r.relaxed ? '✓ Updated' : '✗ Kept'}: {r.new_cost} (was {r.old_cost})
                      </div>
                    </div>
                  ))
                  : <div style={{ color: 'var(--text-muted)' }}>No outgoing edges to relax</div>
                }
              </div>

              <div className="step-divider" />
              <div className="pq-state">
                <div className="pq-label">
                  <GitBranch size={11} /> Priority Queue (top 5):
                </div>
                <div className="pq-items">
                  {cur.pq_state.length > 0
                    ? cur.pq_state.map((item, i) => (
                      <span key={i} className="pq-item">{item.node}: {item.cost}</span>
                    ))
                    : <span style={{ color: 'var(--text-muted)' }}>Empty</span>
                  }
                </div>
              </div>
            </>
          )}

          {/* BFS: neighbours */}
          {!isDijkstraStep(cur) && (
            <>
              <div className="step-relaxations">
                {'neighbours' in cur && cur.neighbours.map((n: string, i: number) => (
                  <div key={i} className="relaxation success">
                    <div className="relax-edge">→ {n}</div>
                  </div>
                ))}
              </div>
              <div className="step-divider" />
              <div className="pq-state">
                <div className="pq-label"><GitBranch size={11} /> BFS Queue:</div>
                <div className="pq-items">
                  {'queue' in cur && cur.queue.map((q: string, i: number) => (
                    <span key={i} className="pq-item">{q}</span>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Final path */}
          {!isPlaying && pathLabels && pathLabels.length > 0 && (
            <div className="algo-final-path">
              <div className="pq-label">📍 Optimal Path:</div>
              <div className="path-chain">
                {pathLabels.map((l, i) => (
                  <React.Fragment key={i}>
                    <span className="path-node">{l}</span>
                    {i < pathLabels.length - 1 && <span className="path-arrow">→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Meta toggle */}
          <button className="algo-meta-btn" onClick={() => setShowMeta(p => !p)}>
            {showMeta ? 'Hide' : 'Why this algorithm?'}
          </button>
          {showMeta && (
            <div className="algo-meta-box">
              <div><strong>Data structure:</strong> {meta.dataStruct}</div>
              <div style={{ marginTop: 4 }}>{meta.desc}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
