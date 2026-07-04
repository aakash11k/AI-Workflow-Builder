import React from 'react';
import { Button } from '../../common/Button/Button';
import { Input } from '../../common/Input/Input';
import styles from './Toolbar.module.css';
import type { NodeType } from '../../../types/workflow';

interface ToolbarProps {
  onAddNode: (type: NodeType) => void;
  onDeleteSelected: () => void;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(({
  onAddNode,
  onDeleteSelected,
  onSave,
  onLoad,
  onClear,
  searchQuery,
  onSearchChange
}) => {
  return (
    <div className={styles.toolbar}>
      <div className={styles.actions}>
        <select 
          className={styles.select} 
          onChange={(e) => onAddNode(e.target.value as NodeType)}
          value=""
        >
          <option value="" disabled>Add Node...</option>
          <option value="Start">Start</option>
          <option value="API">API</option>
          <option value="Condition">Condition</option>
          <option value="Delay">Delay</option>
          <option value="Email">Email</option>
          <option value="Database">Database</option>
          <option value="Custom">Custom</option>
        </select>
        <Button variant="danger" onClick={onDeleteSelected}>Delete Node</Button>
        <div className={styles.separator} />
        <Button variant="secondary" onClick={onSave}>Save</Button>
        <Button variant="secondary" onClick={onLoad}>Load</Button>
        <Button variant="danger" onClick={onClear}>Clear</Button>
      </div>
      <div className={styles.search}>
        <Input 
          placeholder="Search nodes..." 
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className={styles.searchInput}
        />
      </div>
    </div>
  );
});
