import React, { useState } from 'react';
import { CollapsibleSection } from '../ui/CollapsibleSection';
import { NodeDropdown } from '../ui/NodeDropdown';
import { updateTraffic } from '../../lib/api';
import './Sidebar.css';

interface RoadClosureProps {
  nodes: string[];
  onClosureApplied: (msg: string) => void;
  onError: (msg: string) => void;
  onRecalculate: () => void;
}

export const RoadClosure: React.FC<RoadClosureProps> = ({ nodes, onClosureApplied, onError, onRecalculate }) => {
  const [fromNode, setFromNode] = useState('');
  const [toNode, setToNode] = useState('');
  const [closures, setClosures] = useState<string[]>([]);

  const handleToggleClosure = async () => {
    if (!fromNode || !toNode || fromNode === toNode) {
      onError("Select valid distinct nodes");
      return;
    }
    
    const edgeKey = `${fromNode} → ${toNode}`;
    const isClosed = closures.includes(edgeKey);
    const penalty = isClosed ? 0 : 9999;
    
    try {
      await updateTraffic(fromNode, toNode, String(penalty));
      if (isClosed) {
        setClosures(prev => prev.filter(c => c !== edgeKey));
        onClosureApplied(`Road reopened between ${fromNode} and ${toNode}`);
      } else {
        setClosures(prev => [...prev, edgeKey]);
        onClosureApplied(`Road closed between ${fromNode} and ${toNode}`);
      }
    } catch (e) {
      onError("Failed to apply closure. Edge might not exist.");
    }
  };

  return (
    <CollapsibleSection title="Road Closures">
      <div className="road-closure-inner">
        <div style={{ display: 'flex', gap: '8px' }}>
          <NodeDropdown nodes={nodes} value={fromNode} onChange={e => setFromNode(e.target.value)} placeholder="From Node" />
          <NodeDropdown nodes={nodes} value={toNode} onChange={e => setToNode(e.target.value)} placeholder="To Node" />
        </div>
        
        <button className="secondary-button" onClick={handleToggleClosure} style={{ borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}>
          Toggle Closure
        </button>
        
        {closures.length > 0 && (
          <div style={{ marginTop: '12px' }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Active Closures:</h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem' }}>
              {closures.map(c => (
                <li key={c} style={{ color: 'var(--danger-color)', marginBottom: '4px' }}>• {c}</li>
              ))}
            </ul>
            <button className="primary-button" onClick={onRecalculate} style={{ marginTop: '16px' }}>
              Recalculate Route
            </button>
          </div>
        )}
      </div>
    </CollapsibleSection>
  );
};
