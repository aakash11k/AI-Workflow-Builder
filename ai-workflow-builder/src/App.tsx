import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header/Header';
import { Toolbar } from './components/layout/Toolbar/Toolbar';
import { StatusBar } from './components/layout/StatusBar/StatusBar';
import { Canvas } from './components/workflow/Canvas/Canvas';
import { PropertyPanel } from './components/workflow/PropertyPanel/PropertyPanel';
import { useCanvas } from './hooks/useCanvas';
import { useSelection } from './hooks/useSelection';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { loadFromStorage, saveToStorage } from './utils/storage';
import type { WorkflowNode } from './types/workflow';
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
