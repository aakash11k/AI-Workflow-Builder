import React from 'react';
import type { WorkflowNode, NodeType } from '../../../types/workflow';
import { Input } from '../../common/Input/Input';
import styles from './PropertyPanel.module.css';

interface PropertyPanelProps {
  node: WorkflowNode | null;
  onUpdate: (id: string, updates: Partial<WorkflowNode>) => void;
}

export const PropertyPanel: React.FC<PropertyPanelProps> = ({ node, onUpdate }) => {
  if (!node) {
    return (
      <div className={styles.panel}>
        <div className={styles.empty}>Select a node to view properties</div>
      </div>
    );
  }

  const handleChange = (field: keyof WorkflowNode, value: string) => {
    onUpdate(node.id, { [field]: value });
  };

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Properties</h3>
      <div className={styles.content}>
        <div className={styles.field}>
          <label className={styles.label}>Type</label>
          <select 
            className={styles.select}
            value={node.type}
            onChange={(e) => handleChange('type', e.target.value as NodeType)}
          >
            <option value="Start">Start</option>
            <option value="API">API</option>
            <option value="Condition">Condition</option>
            <option value="Delay">Delay</option>
            <option value="Email">Email</option>
            <option value="Database">Database</option>
            <option value="Custom">Custom</option>
          </select>
        </div>
        <Input 
          label="Title"
          value={node.title}
          onChange={(e) => handleChange('title', e.target.value)}
        />
        <div className={styles.field}>
          <label className={styles.label}>Description</label>
          <textarea 
            className={styles.textarea}
            value={node.description}
            onChange={(e) => handleChange('description', e.target.value)}
            rows={4}
          />
        </div>
        <div className={styles.info}>
          <div>ID: {node.id}</div>
          <div>Pos: {Math.round(node.x)}, {Math.round(node.y)}</div>
        </div>
      </div>
    </div>
  );
};
