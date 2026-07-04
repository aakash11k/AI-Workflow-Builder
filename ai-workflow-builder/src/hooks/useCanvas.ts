import { useState, useCallback, useRef } from 'react';
import type { WorkflowNode, NodeType, Position } from '../types/workflow';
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
      title: `New ${type} Node`,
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
