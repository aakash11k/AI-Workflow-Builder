import React, { useState, useMemo } from 'react';
import type { WorkflowNode } from '../../../types/workflow';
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
