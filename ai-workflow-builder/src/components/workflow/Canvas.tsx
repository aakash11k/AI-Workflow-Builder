import type { WorkflowNode } from "../../types/WorkflowNode";

interface CanvasProps {
  nodes: WorkflowNode[];
}

function Canvas({ nodes }: CanvasProps) {
  console.log("Canvas Rendered");

  return (
    <main>
      <h2>Canvas</h2>

      {nodes.map((node) => (
        <div key={node.id}>{node.title}</div>
      ))}
    </main>
  );
}

export default Canvas;
