export interface Table {
  full_name: string;
  schema: string;
  name: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  schema: string;
  color: string;
  name: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  type: string;
  label: string;
}

export interface ImpactReport {
  critical_objects: [string, number][];
}

export interface AnalysisResult {
  all_objects: {
    full_name: string;
    schema: string;
    type: string;
  }[];
  dependencies: {
    source: { full_name: string };
    target: { full_name: string };
    dependency_type: string;
  }[];
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  impact_report: ImpactReport;
}