import React from 'react';
import DependencyGraph from '../DependencyGraph';

const GraphTab: React.FC<{ result: any }> = ({ result }) => {
  if (!result || !result.graph) {
    return <div>No graph data available.</div>;
  }

  return (
    <div>
      <DependencyGraph graphData={result.graph} />
    </div>
  );
};

export default GraphTab;