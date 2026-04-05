import { Edge, Node } from "@xyflow/react";

export interface Scenario {
  id: string;
  name: string;
  date: string;
  nodes: Node[];
  edges: Edge[];
}