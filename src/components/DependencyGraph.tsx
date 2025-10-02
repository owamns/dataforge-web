import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: string;
  schema: string;
  color: string;
  name: string;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  type: string;
  label: string;
}

interface DependencyGraphProps {
  graphData: {
    nodes: GraphNode[];
    edges: { from: string; to: string; type: string; label: string }[];
  };
}

const DependencyGraph: React.FC<DependencyGraphProps> = ({ graphData }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!graphData || !graphData.nodes || graphData.nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    const width = svg.node()?.getBoundingClientRect().width || 800;
    const height = 600;

    const nodes: GraphNode[] = graphData.nodes.map(n => ({ ...n }));
    const links: GraphLink[] = graphData.edges.map(e => ({
      source: e.from,
      target: e.to,
      type: e.type,
      label: e.label,
    }));

    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(20));

    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 18)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#999');

    const link = svg.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.8)
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    const node = svg.append('g')
      .attr('class', 'nodes')
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('r', 12)
      .attr('fill', (d: any) => d.color)
      .attr('stroke', '#fff')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .call(drag(simulation) as any);

    const labels = svg.append('g')
      .attr('class', 'labels')
      .selectAll('text')
      .data(nodes)
      .join('text')
      .text((d: any) => d.name || d.label.split('.')[1] || d.label)
      .attr('font-size', 11)
      .attr('font-weight', '500')
      .attr('text-anchor', 'middle')
      .attr('dy', -18)
      .attr('fill', '#2c3e50')
      .style('pointer-events', 'none');

    node.append('title')
      .text((d: any) => `${d.label}\nTipo: ${d.type}\nEsquema: ${d.schema}`);

    node
      .on('mouseover', (event, d) => {
        d3.select(event.currentTarget)
          .transition()
          .duration(200)
          .attr('r', 16);
        link
          .style('stroke-opacity', (l: any) => (l.source.id === (d as any).id || l.target.id === (d as any).id) ? 1 : 0.2)
          .style('stroke-width', (l: any) => (l.source.id === (d as any).id || l.target.id === (d as any).id) ? 3 : 2);
      })
      .on('mouseout', (event, d) => {
        d3.select(event.currentTarget)
          .transition()
          .duration(200)
          .attr('r', 12);
        link
          .style('stroke-opacity', 0.8)
          .style('stroke-width', 2);
      });

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);
      node
        .attr('cx', (d: any) => d.x = Math.max(20, Math.min(width - 20, d.x)))
        .attr('cy', (d: any) => d.y = Math.max(20, Math.min(height - 20, d.y)));
      labels
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => d.y);
    });

    addGraphLegend(svg, width);

  }, [graphData]);

  const drag = (simulation: d3.Simulation<GraphNode, undefined>) => {
    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }
    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }
    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }
    return d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  };

  const addGraphLegend = (svg: d3.Selection<SVGSVGElement, unknown, null, undefined>, width: number) => {
    const legendData = [
        { type: 'TABLE', color: '#FF6B6B', label: 'Tablas' },
        { type: 'VIEW', color: '#4ECDC4', label: 'Vistas' },
        { type: 'PROCEDURE', color: '#45B7D1', label: 'Procedimientos' },
        { type: 'FUNCTION', color: '#96CEB4', label: 'Funciones' },
        { type: 'TRIGGER', color: '#FECA57', label: 'Triggers' }
    ];
    const legend = svg.append('g')
      .attr('class', 'legend')
      .attr('transform', `translate(20, 20)`);

    legendData.forEach((item, index) => {
      const legendItem = legend.append('g')
        .attr('transform', `translate(0, ${index * 20})`);
      legendItem.append('circle').attr('r', 6).attr('fill', item.color);
      legendItem.append('text').attr('x', 15).attr('y', 4).text(item.label).attr('font-size', '12px');
    });
  };

  if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-[600px] text-gray-500 text-lg font-medium">
        No hay datos para mostrar en el gráfico.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-inner border border-gray-200">
      <svg ref={svgRef} width="100%" height="600px" className="bg-gray-50 rounded-lg"></svg>
    </div>
  );
};

export default DependencyGraph;