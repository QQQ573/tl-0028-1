import { SpeciesNode, GraphLink, URGENCY_MIN, URGENCY_MAX } from '../types';

export const getNodeRadius = (urgencyWeight: number): number => {
  return URGENCY_MIN + ((URGENCY_MAX - URGENCY_MIN) * (urgencyWeight - 1)) / 9;
};

export const getDescendantIds = (
  nodeId: string,
  allNodes: SpeciesNode[],
): string[] => {
  const result: string[] = [];
  const stack = [nodeId];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const children = allNodes.filter((n) => n.parentId === current);
    children.forEach((child) => {
      result.push(child.id);
      stack.push(child.id);
    });
  }
  return result;
};

export const getVisibleNodes = (
  nodes: SpeciesNode[],
  collapsedNodeIds: Set<string>,
): SpeciesNode[] => {
  const hiddenIds = new Set<string>();
  collapsedNodeIds.forEach((collapsedId) => {
    getDescendantIds(collapsedId, nodes).forEach((id) => hiddenIds.add(id));
  });
  return nodes.filter((n) => !hiddenIds.has(n.id));
};

export const getVisibleLinks = (
  links: GraphLink[],
  visibleNodeIds: Set<string>,
): GraphLink[] => {
  return links.filter(
    (link) => visibleNodeIds.has(link.source) && visibleNodeIds.has(link.target),
  );
};

export const searchNodes = (
  nodes: SpeciesNode[],
  query: string,
): string[] => {
  if (!query.trim()) return [];
  const lowerQuery = query.toLowerCase().trim();
  return nodes
    .filter(
      (n) =>
        n.name.toLowerCase().includes(lowerQuery) ||
        n.latinName.toLowerCase().includes(lowerQuery),
    )
    .map((n) => n.id);
};

export const getClassColorsLegend = (): { label: string; color: string }[] => {
  return [
    { label: '哺乳纲', color: '#b87333' },
    { label: '爬行纲', color: '#2d8659' },
    { label: '鸟纲', color: '#4a90b8' },
    { label: '两栖纲', color: '#6b8e4e' },
    { label: '硬骨鱼纲', color: '#5b7fa8' },
    { label: '分类节点', color: '#d4a853' },
  ];
};
