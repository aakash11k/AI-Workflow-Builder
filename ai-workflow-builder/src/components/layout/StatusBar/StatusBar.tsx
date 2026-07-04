import React from 'react';
import styles from './StatusBar.module.css';

interface StatusBarProps {
  nodeCount: number;
  selectedNodeId: string | null;
}

export const StatusBar: React.FC<StatusBarProps> = React.memo(({ nodeCount, selectedNodeId }) => {
  return (
    <div className={styles.statusBar}>
      <span>Nodes: {nodeCount}</span>
      <span>{selectedNodeId ? `Selected: ${selectedNodeId}` : 'Ready'}</span>
    </div>
  );
});
