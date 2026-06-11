import { create } from 'zustand';
import { SpeciesNode, GraphLink } from '../types';
import { speciesNodes, speciesLinks } from '../data/species';

interface GraphStore {
  nodes: SpeciesNode[];
  links: GraphLink[];
  selectedNodeId: string | null;
  highlightedNodeIds: string[];
  collapsedNodeIds: Set<string>;
  searchQuery: string;
  setSelectedNode: (id: string | null) => void;
  setHighlightedNodes: (ids: string[]) => void;
  toggleCollapsed: (nodeId: string) => void;
  setSearchQuery: (query: string) => void;
}

export const useGraphStore = create<GraphStore>((set) => ({
  nodes: speciesNodes,
  links: speciesLinks,
  selectedNodeId: null,
  highlightedNodeIds: [],
  collapsedNodeIds: new Set<string>(),
  searchQuery: '',
  setSelectedNode: (id) => set({ selectedNodeId: id }),
  setHighlightedNodes: (ids) => set({ highlightedNodeIds: ids }),
  toggleCollapsed: (nodeId) =>
    set((state) => {
      const newSet = new Set(state.collapsedNodeIds);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return { collapsedNodeIds: newSet };
    }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
