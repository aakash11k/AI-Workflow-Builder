export type NodeType = 'Start' | 'API' | 'Condition' | 'Delay' | 'Email' | 'Database' | 'Custom';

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
