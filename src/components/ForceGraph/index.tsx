import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { SpeciesNode, GraphLink, CLASS_COLORS, SimNode } from '../../types';
import { useGraphStore } from '../../store/graphStore';
import { getNodeRadius, getVisibleNodes, getVisibleLinks } from '../../utils/graphUtils';
import { useDebounce } from '../../hooks/useDebounce';

interface ForceGraphProps {
  onNodeDoubleClick: (node: SpeciesNode) => void;
  centerOnNodeId?: string | null;
}

export default function ForceGraph({ onNodeDoubleClick, centerOnNodeId }: ForceGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const simulationRef = useRef<d3.Simulation<SimNode, d3.SimulationLinkDatum<SimNode>> | null>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const transformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [, forceUpdate] = useState(0);

  const nodes = useGraphStore((s) => s.nodes);
  const links = useGraphStore((s) => s.links);
  const collapsedNodeIds = useGraphStore((s) => s.collapsedNodeIds);
  const highlightedNodeIds = useGraphStore((s) => s.highlightedNodeIds);
  const toggleCollapsed = useGraphStore((s) => s.toggleCollapsed);
  const searchQuery = useGraphStore((s) => s.searchQuery);

  const debouncedDimensions = useDebounce(dimensions, 300);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const visibleNodes = getVisibleNodes(nodes, collapsedNodeIds);
  const visibleNodeIds = new Set(visibleNodes.map((n) => n.id));
  const visibleLinks = getVisibleLinks(links, visibleNodeIds);

  useEffect(() => {
    if (!svgRef.current || !debouncedDimensions.width || !debouncedDimensions.height) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');
    const glowFilter = defs
      .append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    glowFilter
      .append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const g = svg.append('g');
    gRef.current = g.node();

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        transformRef.current = event.transform;
        g.attr('transform', event.transform.toString());
      });
    zoomRef.current = zoom;
    svg.call(zoom);

    const { width, height } = debouncedDimensions;

    const simNodes: SimNode[] = visibleNodes.map((n, i) => ({
      ...n,
      x: n.x ?? width / 2 + (Math.random() - 0.5) * 200,
      y: n.y ?? height / 2 + (Math.random() - 0.5) * 200,
      vx: n.vx ?? 0,
      vy: n.vy ?? 0,
      index: i,
    }));

    const nodeMap = new Map(simNodes.map((n) => [n.id, n]));

    const linkForce = d3
      .forceLink<SimNode, d3.SimulationLinkDatum<SimNode>>(
        visibleLinks.map((l) => ({
          source: l.source,
          target: l.target,
          ...l,
        })),
      )
      .id((d) => (d as SimNode).id)
      .distance((d) => {
        const linkType = (d as unknown as GraphLink).type;
        return linkType === 'taxonomy' ? 80 : 150;
      })
      .strength(0.5);

    const simulation = d3
      .forceSimulation<SimNode>(simNodes)
      .force('link', linkForce)
      .force(
        'charge',
        d3.forceManyBody<SimNode>().strength((d) => {
          const radius = getNodeRadius(d.urgencyWeight);
          return -radius * 15;
        }),
      )
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.05))
      .force(
        'collide',
        d3.forceCollide<SimNode>().radius((d) => getNodeRadius(d.urgencyWeight) + 8),
      )
      .alphaDecay(0.02)
      .velocityDecay(0.3);

    simulationRef.current = simulation;

    const linkGroup = g.append('g').attr('class', 'links');
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const labelGroup = g.append('g').attr('class', 'labels');

    const linkElements = linkGroup
      .selectAll('line')
      .data(visibleLinks)
      .enter()
      .append('line')
      .attr('stroke', (d) => (d.type === 'taxonomy' ? '#9ca3af' : '#d4a853'))
      .attr('stroke-width', (d) => (d.type === 'taxonomy' ? 1.5 : 2))
      .attr('stroke-dasharray', (d) => (d.type === 'symbiosis' ? '6,4' : 'none'))
      .attr('stroke-opacity', 0.7);

    const drag = d3
      .drag<SVGGElement, SimNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    const isHighlighted = (nodeId: string) =>
      highlightedNodeIds.length > 0 ? highlightedNodeIds.includes(nodeId) : true;
    const highlightOpacity = (nodeId: string) =>
      highlightedNodeIds.length > 0 ? (highlightedNodeIds.includes(nodeId) ? 1 : 0.25) : 1;

    const nodeElements = nodeGroup
      .selectAll('g')
      .data(simNodes)
      .enter()
      .append('g')
      .attr('cursor', 'grab')
      .style('opacity', (d) => highlightOpacity(d.id))
      .call(drag)
      .on('click', (event, d) => {
        event.stopPropagation();
        if (d.rank !== 'species') {
          toggleCollapsed(d.id);
        }
      })
      .on('dblclick', (event, d) => {
        event.stopPropagation();
        onNodeDoubleClick(d);
      });

    nodeElements
      .append('circle')
      .attr('r', (d) => getNodeRadius(d.urgencyWeight))
      .attr('fill', (d) => CLASS_COLORS[d.classType] || '#6b7280')
      .attr('stroke', (d) => (isHighlighted(d.id) && searchQuery ? '#d4a853' : '#ffffff'))
      .attr('stroke-width', (d) => (isHighlighted(d.id) && searchQuery ? 4 : 2))
      .attr('filter', (d) => (isHighlighted(d.id) && searchQuery ? 'url(#glow)' : 'none'))
      .style('transition', 'stroke 0.2s, stroke-width 0.2s')
      .on('mouseenter', function () {
        d3.select(this).attr('stroke', '#d4a853').attr('stroke-width', 3);
      })
      .on('mouseleave', function (event, d) {
        d3.select(this)
          .attr('stroke', isHighlighted(d.id) && searchQuery ? '#d4a853' : '#ffffff')
          .attr('stroke-width', isHighlighted(d.id) && searchQuery ? 4 : 2);
      });

    nodeElements
      .filter((d) => d.rank !== 'species')
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', (d) => {
        const r = getNodeRadius(d.urgencyWeight);
        return Math.max(10, r * 0.6);
      })
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff')
      .style('pointer-events', 'none')
      .text((d) => (collapsedNodeIds.has(d.id) ? '+' : '−'));

    nodeElements
      .filter((d) => d.rank !== 'species' && d.childCount !== undefined)
      .append('circle')
      .attr('r', 10)
      .attr('cx', (d) => getNodeRadius(d.urgencyWeight) * 0.7)
      .attr('cy', (d) => -getNodeRadius(d.urgencyWeight) * 0.7)
      .attr('fill', '#d4a853')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5);

    nodeElements
      .filter((d) => d.rank !== 'species' && d.childCount !== undefined)
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', 10)
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff')
      .attr('x', (d) => getNodeRadius(d.urgencyWeight) * 0.7)
      .attr('y', (d) => -getNodeRadius(d.urgencyWeight) * 0.7)
      .style('pointer-events', 'none')
      .text((d) => d.childCount || 0);

    const labelElements = labelGroup
      .selectAll('g')
      .data(simNodes)
      .enter()
      .append('g')
      .style('opacity', (d) => highlightOpacity(d.id))
      .style('pointer-events', 'none');

    labelElements
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', 12)
      .attr('font-weight', 600)
      .attr('fill', '#1a3c2a')
      .attr('dy', (d) => getNodeRadius(d.urgencyWeight) + 16)
      .text((d) => d.name);

    labelElements
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', 9)
      .attr('fill', '#6b7280')
      .attr('font-style', 'italic')
      .attr('dy', (d) => getNodeRadius(d.urgencyWeight) + 28)
      .text((d) => d.latinName);

    simulation.on('tick', () => {
      linkElements
        .attr('x1', (d) => {
          const s = nodeMap.get((d as unknown as GraphLink).source);
          return s ? s.x : 0;
        })
        .attr('y1', (d) => {
          const s = nodeMap.get((d as unknown as GraphLink).source);
          return s ? s.y : 0;
        })
        .attr('x2', (d) => {
          const t = nodeMap.get((d as unknown as GraphLink).target);
          return t ? t.x : 0;
        })
        .attr('y2', (d) => {
          const t = nodeMap.get((d as unknown as GraphLink).target);
          return t ? t.y : 0;
        });

      nodeElements.attr('transform', (d) => `translate(${d.x}, ${d.y})`);
      labelElements.attr('transform', (d) => `translate(${d.x}, ${d.y})`);

      forceUpdate((n) => n + 1);
    });

    return () => {
      simulation.stop();
    };
  }, [
    debouncedDimensions.width,
    debouncedDimensions.height,
    visibleNodes.map((n) => n.id).join(','),
  ]);

  useEffect(() => {
    if (!simulationRef.current) return;
    simulationRef.current.force('center',
      d3.forceCenter(debouncedDimensions.width / 2, debouncedDimensions.height / 2).strength(0.05)
    );
    simulationRef.current.alpha(0.3).restart();
  }, [debouncedDimensions.width, debouncedDimensions.height]);

  useEffect(() => {
    if (!centerOnNodeId || !simulationRef.current || !svgRef.current || !zoomRef.current) return;
    const sim = simulationRef.current;
    const targetNode = sim.nodes().find((n) => n.id === centerOnNodeId);
    if (!targetNode || targetNode.x === undefined || targetNode.y === undefined) return;

    const svg = d3.select(svgRef.current);
    const t = transformRef.current;
    const scale = t.k;
    const tx = debouncedDimensions.width / 2 - targetNode.x * scale;
    const ty = debouncedDimensions.height / 2 - targetNode.y * scale;

    svg
      .transition()
      .duration(800)
      .call(zoomRef.current.transform, d3.zoomIdentity.translate(tx, ty).scale(Math.min(scale, 1.5)));
  }, [centerOnNodeId, debouncedDimensions.width, debouncedDimensions.height]);

  useEffect(() => {
    if (!simulationRef.current || !gRef.current) return;
    const sim = simulationRef.current;
    const g = d3.select(gRef.current);

    const isHighlighted = (nodeId: string) =>
      highlightedNodeIds.length > 0 ? highlightedNodeIds.includes(nodeId) : true;
    const highlightOpacity = (nodeId: string) =>
      highlightedNodeIds.length > 0 ? (highlightedNodeIds.includes(nodeId) ? 1 : 0.25) : 1;

    g.selectAll('.nodes g')
      .data(sim.nodes(), (d) => (d as SimNode).id)
      .style('opacity', (d) => highlightOpacity((d as SimNode).id));

    g.selectAll('.labels g')
      .data(sim.nodes(), (d) => (d as SimNode).id)
      .style('opacity', (d) => highlightOpacity((d as SimNode).id));

    g.selectAll<SVGCircleElement, SimNode>('.nodes circle')
      .data(sim.nodes(), (d) => (d as SimNode).id)
      .attr('stroke', (d) => {
        return isHighlighted(d.id) && searchQuery ? '#d4a853' : '#ffffff';
      })
      .attr('stroke-width', (d) => {
        return isHighlighted(d.id) && searchQuery ? 4 : 2;
      })
      .attr('filter', (d) => {
        return isHighlighted(d.id) && searchQuery ? 'url(#glow)' : 'none';
      });
  }, [highlightedNodeIds.join(','), searchQuery]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-[#f5f1e8]">
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block"
      />
    </div>
  );
}
