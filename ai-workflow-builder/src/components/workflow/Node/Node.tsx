import React from 'react';
import type { WorkflowNode } from '../../../types/workflow';
import styles from './Node.module.css';

interface NodeProps {
  node: WorkflowNode;
  isSelected: boolean;
  onSelect: (id: string, e: React.MouseEvent) => void;
  onDragStart: (id: string, e: React.MouseEvent) => void;
  onContextMenu: (id: string, e: React.MouseEvent) => void;
}

const typeColors: Record<string, string> = {
  Start: '#22c55e',
  API: '#3b82f6',
  Condition: '#eab308',
  Delay: '#a855f7',
  Email: '#ef4444',
  Database: '#f97316',
  Custom: '#64748b'
};

export const Node: React.FC<NodeProps> = React.memo(({ 
  node, 
  isSelected, 
  onSelect, 
  onDragStart,
  onContextMenu
}) => {
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      onSelect(node.id, e);
      onDragStart(node.id, e);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onSelect(node.id, e);
    onContextMenu(node.id, e);
  };

  return (
    <div
      className={`${styles.node} ${isSelected ? styles.selected : ''}`}
      style={{ 
        transform: `translate(${node.x}px, ${node.y}px)`,
        borderColor: isSelected ? '#2563eb' : typeColors[node.type]
      }}
      onMouseDown={handleMouseDown}
      onContextMenu={handleContextMenu}
    >
      <div 
        className={styles.header}
        style={{ backgroundColor: typeColors[node.type] }}
      >
        <span className={styles.type}>{node.type}</span>
      </div>
      <div className={styles.content}>
        <div className={styles.title}>{node.title}</div>
        <div className={styles.description}>{node.description}</div>
      </div>
    </div>
  );
});
