export type FlowNodeType = "action" | "condition";

export interface FlowNode {
  id: string;
  type: FlowNodeType;
  title: string;
  x: number;
  y: number;
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
}

export interface Scenario {
  id: string;
  name: string;
  updatedAt: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface ScenarioSummary {
  id: string;
  name: string;
  updatedAt: string;
}
