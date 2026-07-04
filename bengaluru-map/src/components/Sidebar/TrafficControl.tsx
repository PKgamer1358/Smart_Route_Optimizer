import React, { useState } from 'react';
import { CollapsibleSection } from '../ui/CollapsibleSection';
import { NodeDropdown } from '../ui/NodeDropdown';
import { updateTraffic } from '../../lib/api';
import './Sidebar.css';

interface TrafficControlProps {
  nodes: string[];
  onPenaltyApplied: (msg: string) => void;
  onError: (msg: string) => void;
}

export const TrafficControl: React.FC<TrafficControlProps> = ({ nodes, onPenaltyApplied, onError }) => {
  const [fromNode, setFromNode] = useState('');
  const [toNode, setToNode] = useState('');
  const [level, setLevel] = useState<'Low' | 'Moderate' | 'High' | 'Severe'>('Low');
  
  const [penalties, setPenalties] = useState<{edge: string, level: string, penalty: number}[]>([]);

  const getPenaltyValue = (lvl: string) => {
    switch(lvl) {
      case 'Moderate': return 5;
      case 'High': return 15;
      case 'Severe': return 30;
      default: return 0;
    }
  };

  const handleApply = async () => {
    if (!fromNode || !toNode || fromNode === toNode) {
      onError("Select valid distinct nodes for an edge");
      return;
    }
    
    const penalty = getPenaltyValue(level);
    try {
      await updateTraffic(fromNode, toNode, String(penalty));
      onPenaltyApplied(`Traffic set to ${level} between ${fromNode} and ${toNode}`);
      
      const newPenalty = { edge: `${fromNode} → ${toNode}`, level, penalty };
      setPenalties(prev => {
        const filtered = prev.filter(p => p.edge !== newPenalty.edge);
        return [...filtered, newPenalty].filter(p => p.penalty > 0);
      });
      
    } catch (e) {
      onError("Failed to apply penalty. Edge might not exist.");
    }
  };

  return (
    <CollapsibleSection title="Traffic Manager">
      <div className="traffic-control-inner">
        <div style={{ display: 'flex', gap: '8px' }}>
          <NodeDropdown nodes={nodes} value={fromNode} onChange={e => setFromNode(e.target.value)} placeholder="From Node" />
          <NodeDropdown nodes={nodes} value={toNode} onChange={e => setToNode(e.target.value)} placeholder="To Node" />
        </div>
        
        <div className="segmented-control">
          {['Low', 'Moderate', 'High', 'Severe'].map(l => (
            <button 
              key={l}
              className={`segment-btn ${l.substring(0,3).toLowerCase()} ${level === l ? 'active' : ''}`}
              onClick={() => setLevel(l as any)}
            >
              {l}
            </button>
          ))}
        </div>
        
        <button className="primary-button" onClick={handleApply}>
          Apply Traffic Penalty
        </button>
        
        {penalties.length > 0 && (
          <table className="penalties-table">
            <thead>
              <tr>
                <th>Road Segment</th>
                <th>Traffic Level</th>
                <th>Penalty</th>
              </tr>
            </thead>
            <tbody>
              {penalties.map((p, i) => (
                <tr key={i}>
                  <td>{p.edge}</td>
                  <td><span className={`traffic-badge ${p.level}`}>{p.level}</span></td>
                  <td>+{p.penalty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </CollapsibleSection>
  );
};
