const fs = require('fs');
const path = require('path');

const files = {
  'src/types/workflow.ts': `export type NodeType = 'Start' | 'API' | 'Condition' | 'Delay' | 'Email' | 'Database' | 'Custom';

export interface WorkflowNode {
  id: string;
  title: string;
  description: string;
  x: number;
  y: number;
  selected: boolean;
  type: NodeType;
}

export interface Position {
  x: number;
  y: number;
}
`,

  'src/utils/idGenerator.ts': `export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9) + '-' + Date.now().toString(36);
};
`,

  'src/utils/storage.ts': `export const saveToStorage = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to local storage', error);
  }
};

export const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Failed to load from local storage', error);
    return defaultValue;
  }
};
`,

  'src/hooks/useLocalStorage.ts': `import { useState, useEffect } from 'react';
import { saveToStorage, loadFromStorage } from '../utils/storage';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => loadFromStorage<T>(key, initialValue));

  useEffect(() => {
    saveToStorage(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
`,

  'src/hooks/useSelection.ts': `import { useState, useCallback } from 'react';

export const useSelection = () => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectNode = useCallback((id: string) => {
    setSelectedNodeId(id);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  return {
    selectedNodeId,
    selectNode,
    clearSelection,
  };
};
`,

  'src/hooks/useCanvas.ts': `import { useState, useCallback, useRef } from 'react';
import { WorkflowNode, NodeType, Position } from '../types/workflow';
import { generateId } from '../utils/idGenerator';

export const useCanvas = (
  initialNodes: WorkflowNode[], 
  selectedNodeId: string | null,
  clearSelection: () => void
) => {
  const [nodes, setNodes] = useState<WorkflowNode[]>(initialNodes);
  const isDragging = useRef(false);
  const dragTarget = useRef<string | null>(null);
  const dragOffset = useRef<Position>({ x: 0, y: 0 });

  const addNode = useCallback((type: NodeType = 'Start') => {
    const newNode: WorkflowNode = {
      id: generateId(),
      title: \`New \${type} Node\`,
      description: 'Enter description here',
      x: Math.random() * 200 + 100,
      y: Math.random() * 200 + 100,
      selected: false,
      type
    };
    setNodes(prev => [...prev, newNode]);
  }, []);

  const updateNode = useCallback((id: string, updates: Partial<WorkflowNode>) => {
    setNodes(prev => prev.map(node => node.id === id ? { ...node, ...updates } : node));
  }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes(prev => prev.filter(node => node.id !== id));
    if (selectedNodeId === id) {
      clearSelection();
    }
  }, [selectedNodeId, clearSelection]);

  const deleteSelectedNode = useCallback(() => {
    if (selectedNodeId) {
      deleteNode(selectedNodeId);
    }
  }, [selectedNodeId, deleteNode]);

  const clearNodes = useCallback(() => {
    setNodes([]);
    clearSelection();
  }, [clearSelection]);

  const duplicateNode = useCallback((id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    const duplicate: WorkflowNode = {
      ...node,
      id: generateId(),
      x: node.x + 50,
      y: node.y + 50,
      selected: false,
    };
    setNodes(prev => [...prev, duplicate]);
  }, [nodes]);

  const startDrag = useCallback((id: string, e: React.MouseEvent) => {
    isDragging.current = true;
    dragTarget.current = id;
    const node = nodes.find(n => n.id === id);
    if (node) {
      dragOffset.current = {
        x: e.clientX - node.x,
        y: e.clientY - node.y
      };
    }
  }, [nodes]);

  const handleDrag = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current || !dragTarget.current) return;
    const newX = e.clientX - dragOffset.current.x;
    const newY = e.clientY - dragOffset.current.y;
    
    setNodes(prev => prev.map(node => 
      node.id === dragTarget.current ? { ...node, x: newX, y: newY } : node
    ));
  }, []);

  const stopDrag = useCallback(() => {
    isDragging.current = false;
    dragTarget.current = null;
  }, []);

  return {
    nodes,
    setNodes,
    addNode,
    updateNode,
    deleteNode,
    deleteSelectedNode,
    clearNodes,
    duplicateNode,
    startDrag,
    handleDrag,
    stopDrag
  };
};
`,

  'src/hooks/useKeyboardShortcuts.ts': `import { useEffect } from 'react';

type KeyHandler = (e: KeyboardEvent) => void;

interface ShortcutMap {
  [key: string]: KeyHandler;
}

export const useKeyboardShortcuts = (shortcuts: ShortcutMap) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      for (const [keyCombination, handler] of Object.entries(shortcuts)) {
        const keys = keyCombination.split('+').map(k => k.trim().toLowerCase());
        const isCtrl = keys.includes('ctrl');
        const key = keys.find(k => k !== 'ctrl');
        
        if (
          (isCtrl ? e.ctrlKey || e.metaKey : true) &&
          e.key.toLowerCase() === key
        ) {
          e.preventDefault();
          handler(e);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};
`,

  'src/components/common/Button/Button.tsx': `import React from 'react';
import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className, children, ...props }) => {
  return (
    <button 
      className={\`\${styles.button} \${styles[variant]} \${className || ''}\`}
      {...props}
    >
      {children}
    </button>
  );
};
`,

  'src/components/common/Button/Button.module.css': `.button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary {
  background-color: #2563eb;
  color: white;
}

.primary:hover {
  background-color: #1d4ed8;
}

.secondary {
  background-color: #e5e7eb;
  color: #1f2937;
}

.secondary:hover {
  background-color: #d1d5db;
}

.danger {
  background-color: #ef4444;
  color: white;
}

.danger:hover {
  background-color: #dc2626;
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`,

  'src/components/common/Input/Input.tsx': `import React from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, className, ...props }) => {
  return (
    <div className={\`\${styles.container} \${className || ''}\`}>
      {label && <label className={styles.label}>{label}</label>}
      <input className={styles.input} {...props} />
    </div>
  );
};
`,

  'src/components/common/Input/Input.module.css': `.container {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.label {
  font-size: 12px;
  font-weight: 600;
  color: #4b5563;
}

.input {
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.input:focus {
  border-color: #2563eb;
}
`,

  'src/components/layout/Header/Header.tsx': `import React from 'react';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>AI Workflow Builder</div>
      <div className={styles.user}>Admin</div>
    </header>
  );
};
`,

  'src/components/layout/Header/Header.module.css': `.header {
  height: 60px;
  background-color: #1e1e2f;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.logo {
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 0.5px;
}

.user {
  font-size: 14px;
  opacity: 0.8;
}
`,

  'src/components/layout/Toolbar/Toolbar.tsx': `import React from 'react';
import { Button } from '../../common/Button/Button';
import { Input } from '../../common/Input/Input';
import styles from './Toolbar.module.css';
import { NodeType } from '../../../types/workflow';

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
`,

  'src/components/layout/Toolbar/Toolbar.module.css': `.toolbar {
  height: 50px;
  background-color: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.select {
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #d1d5db;
  outline: none;
  font-size: 14px;
}

.separator {
  width: 1px;
  height: 24px;
  background-color: #d1d5db;
  margin: 0 8px;
}

.search {
  display: flex;
  align-items: center;
}

.searchInput {
  margin-bottom: 0 !important;
}
`,

  'src/components/layout/StatusBar/StatusBar.tsx': `import React from 'react';
import styles from './StatusBar.module.css';

interface StatusBarProps {
  nodeCount: number;
  selectedNodeId: string | null;
}

export const StatusBar: React.FC<StatusBarProps> = React.memo(({ nodeCount, selectedNodeId }) => {
  return (
    <div className={styles.statusBar}>
      <span>Nodes: {nodeCount}</span>
      <span>{selectedNodeId ? \`Selected: \${selectedNodeId}\` : 'Ready'}</span>
    </div>
  );
});
`,

  'src/components/layout/StatusBar/StatusBar.module.css': `.statusBar {
  height: 30px;
  background-color: #1e1e2f;
  color: #9ca3af;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  font-size: 12px;
}
`,

  'src/components/workflow/Node/Node.tsx': `import React from 'react';
import { WorkflowNode } from '../../../types/workflow';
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
      className={\`\${styles.node} \${isSelected ? styles.selected : ''}\`}
      style={{ 
        transform: \`translate(\${node.x}px, \${node.y}px)\`,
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
`,

  'src/components/workflow/Node/Node.module.css': `.node {
  position: absolute;
  width: 200px;
  background-color: white;
  border: 2px solid;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  cursor: grab;
  user-select: none;
  overflow: hidden;
  transition: box-shadow 0.2s, border-color 0.2s;
  will-change: transform;
}

.node:active {
  cursor: grabbing;
}

.selected {
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.2);
  z-index: 10;
}

.header {
  padding: 6px 12px;
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.content {
  padding: 12px;
}

.title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
  color: #1f2937;
}

.description {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`,

  'src/components/workflow/PropertyPanel/PropertyPanel.tsx': `import React from 'react';
import { WorkflowNode, NodeType } from '../../../types/workflow';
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
`,

  'src/components/workflow/PropertyPanel/PropertyPanel.module.css': `.panel {
  width: 300px;
  background-color: white;
  border-left: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
}

.empty {
  padding: 24px;
  color: #6b7280;
  text-align: center;
  font-size: 14px;
}

.title {
  padding: 16px;
  margin: 0;
  font-size: 16px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
}

.content {
  padding: 16px;
  overflow-y: auto;
}

.field {
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.label {
  font-size: 12px;
  font-weight: 600;
  color: #4b5563;
}

.select, .textarea {
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  font-family: inherit;
}

.select:focus, .textarea:focus {
  border-color: #2563eb;
}

.textarea {
  resize: vertical;
}

.info {
  margin-top: 24px;
  padding-top: 12px;
  border-top: 1px dashed #e5e7eb;
  font-size: 11px;
  color: #9ca3af;
  font-family: monospace;
}
`,

  'src/components/workflow/ContextMenu/ContextMenu.tsx': `import React, { useEffect, useRef } from 'react';
import styles from './ContextMenu.module.css';

interface ContextMenuProps {
  x: number;
  y: number;
  nodeId: string | null;
  onClose: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x, y, nodeId, onClose, onRename, onDuplicate, onDelete
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (!nodeId) return null;

  return (
    <div 
      ref={menuRef}
      className={styles.menu} 
      style={{ left: x, top: y }}
    >
      <div className={styles.item} onClick={onRename}>Rename</div>
      <div className={styles.item} onClick={onDuplicate}>Duplicate</div>
      <div className={styles.divider} />
      <div className={\`\${styles.item} \${styles.danger}\`} onClick={onDelete}>Delete</div>
    </div>
  );
};
`,

  'src/components/workflow/ContextMenu/ContextMenu.module.css': `.menu {
  position: absolute;
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  padding: 4px 0;
  min-width: 150px;
  z-index: 1000;
}

.item {
  padding: 8px 16px;
  font-size: 14px;
  color: #374151;
  cursor: pointer;
}

.item:hover {
  background-color: #f3f4f6;
}

.danger {
  color: #ef4444;
}

.danger:hover {
  background-color: #fef2f2;
}

.divider {
  height: 1px;
  background-color: #e5e7eb;
  margin: 4px 0;
}
`,

  'src/components/workflow/Canvas/Canvas.tsx': `import React, { useState, useMemo } from 'react';
import { WorkflowNode } from '../../../types/workflow';
import { Node } from '../Node/Node';
import { ContextMenu } from '../ContextMenu/ContextMenu';
import styles from './Canvas.module.css';

interface CanvasProps {
  nodes: WorkflowNode[];
  selectedNodeId: string | null;
  searchQuery: string;
  onSelectNode: (id: string) => void;
  onClearSelection: () => void;
  onDragStart: (id: string, e: React.MouseEvent) => void;
  onDrag: (e: React.MouseEvent) => void;
  onDragStop: () => void;
  onDuplicateNode: (id: string) => void;
  onDeleteNode: (id: string) => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  nodes,
  selectedNodeId,
  searchQuery,
  onSelectNode,
  onClearSelection,
  onDragStart,
  onDrag,
  onDragStop,
  onDuplicateNode,
  onDeleteNode
}) => {
  const [contextMenu, setContextMenu] = useState<{x: number, y: number, nodeId: string | null} | null>(null);

  const filteredNodes = useMemo(() => {
    if (!searchQuery) return nodes;
    const lowerQuery = searchQuery.toLowerCase();
    return nodes.filter(node => 
      node.title.toLowerCase().includes(lowerQuery) || 
      node.description.toLowerCase().includes(lowerQuery)
    );
  }, [nodes, searchQuery]);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClearSelection();
      setContextMenu(null);
    }
  };

  const handleContextMenu = (id: string, e: React.MouseEvent) => {
    setContextMenu({
      x: e.clientX,
      y: e.clientY - 110,
      nodeId: id
    });
  };

  const closeContextMenu = () => setContextMenu(null);

  const handleRename = () => {
    if (contextMenu?.nodeId) {
      onSelectNode(contextMenu.nodeId);
      const titleInput = document.querySelector('input[label="Title"]') as HTMLInputElement;
      if (titleInput) titleInput.focus();
    }
    closeContextMenu();
  };

  const handleDuplicate = () => {
    if (contextMenu?.nodeId) onDuplicateNode(contextMenu.nodeId);
    closeContextMenu();
  };

  const handleDelete = () => {
    if (contextMenu?.nodeId) onDeleteNode(contextMenu.nodeId);
    closeContextMenu();
  };

  return (
    <div 
      className={styles.canvas}
      onMouseDown={handleCanvasClick}
      onMouseMove={onDrag}
      onMouseUp={onDragStop}
      onMouseLeave={onDragStop}
      onContextMenu={(e) => { e.preventDefault(); closeContextMenu(); }}
    >
      {filteredNodes.map(node => (
        <Node
          key={node.id}
          node={node}
          isSelected={node.id === selectedNodeId}
          onSelect={(id) => { onSelectNode(id); closeContextMenu(); }}
          onDragStart={onDragStart}
          onContextMenu={handleContextMenu}
        />
      ))}
      
      {contextMenu && (
        <ContextMenu 
          x={contextMenu.x}
          y={contextMenu.y}
          nodeId={contextMenu.nodeId}
          onClose={closeContextMenu}
          onRename={handleRename}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};
`,

  'src/components/workflow/Canvas/Canvas.module.css': `.canvas {
  flex: 1;
  background-color: #f8fafc;
  background-image: 
    linear-gradient(#e2e8f0 1px, transparent 1px),
    linear-gradient(90deg, #e2e8f0 1px, transparent 1px);
  background-size: 20px 20px;
  position: relative;
  overflow: hidden;
}
`,

  'src/App.tsx': `import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header/Header';
import { Toolbar } from './components/layout/Toolbar/Toolbar';
import { StatusBar } from './components/layout/StatusBar/StatusBar';
import { Canvas } from './components/workflow/Canvas/Canvas';
import { PropertyPanel } from './components/workflow/PropertyPanel/PropertyPanel';
import { useCanvas } from './hooks/useCanvas';
import { useSelection } from './hooks/useSelection';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { loadFromStorage, saveToStorage } from './utils/storage';
import { WorkflowNode } from './types/workflow';
import styles from './App.module.css';

const WORKFLOW_STORAGE_KEY = 'ai_workflow_builder_data';

const App: React.FC = () => {
  const { selectedNodeId, selectNode, clearSelection } = useSelection();
  const [searchQuery, setSearchQuery] = useState('');
  
  const {
    nodes,
    setNodes,
    addNode,
    updateNode,
    deleteNode,
    deleteSelectedNode,
    clearNodes,
    duplicateNode,
    startDrag,
    handleDrag,
    stopDrag
  } = useCanvas([], selectedNodeId, clearSelection);

  useEffect(() => {
    const savedNodes = loadFromStorage<WorkflowNode[]>(WORKFLOW_STORAGE_KEY, []);
    if (savedNodes.length > 0) {
      setNodes(savedNodes);
    }
  }, [setNodes]);

  const handleSave = () => {
    saveToStorage(WORKFLOW_STORAGE_KEY, nodes);
    alert('Workflow saved successfully!');
  };

  const handleLoad = () => {
    const savedNodes = loadFromStorage<WorkflowNode[]>(WORKFLOW_STORAGE_KEY, []);
    setNodes(savedNodes);
    clearSelection();
  };

  useKeyboardShortcuts({
    'Delete': deleteSelectedNode,
    'Backspace': (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      deleteSelectedNode();
    },
    'ctrl+s': handleSave,
    'ctrl+a': () => {
      console.log('Select all');
    },
    'Escape': clearSelection
  });

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || null;

  return (
    <div className={styles.app}>
      <Header />
      <Toolbar 
        onAddNode={addNode}
        onDeleteSelected={deleteSelectedNode}
        onSave={handleSave}
        onLoad={handleLoad}
        onClear={clearNodes}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      
      <div className={styles.main}>
        <Canvas 
          nodes={nodes}
          selectedNodeId={selectedNodeId}
          searchQuery={searchQuery}
          onSelectNode={selectNode}
          onClearSelection={clearSelection}
          onDragStart={startDrag}
          onDrag={handleDrag}
          onDragStop={stopDrag}
          onDuplicateNode={duplicateNode}
          onDeleteNode={deleteNode}
        />
        <PropertyPanel 
          node={selectedNode}
          onUpdate={updateNode}
        />
      </div>
      
      <StatusBar 
        nodeCount={nodes.length}
        selectedNodeId={selectedNodeId}
      />
    </div>
  );
};

export default App;
`,

  'src/App.module.css': `.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.main {
  display: flex;
  flex: 1;
  overflow: hidden;
}
`,

  'src/index.css': `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
`,
  'src/main.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
};

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log("Created " + filePath);
});
