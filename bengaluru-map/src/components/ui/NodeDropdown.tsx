import React from 'react';
import './ui.css';

interface NodeDropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  nodes: string[];
  placeholder?: string;
}

export const NodeDropdown: React.FC<NodeDropdownProps> = ({ 
  nodes, 
  placeholder = "Select a node",
  ...props 
}) => {
  return (
    <select className="node-dropdown" {...props}>
      <option value="" disabled>
        {placeholder}
      </option>
      {nodes.map((node) => (
        <option key={node} value={node}>
          {node}
        </option>
      ))}
    </select>
  );
};
