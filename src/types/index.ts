export type TaxonomyRank = 'class' | 'order' | 'family' | 'species';

export type LinkType = 'taxonomy' | 'symbiosis';

export interface SpeciesNode {
  id: string;
  name: string;
  latinName: string;
  rank: TaxonomyRank;
  parentId?: string;
  urgencyWeight: number;
  classType: string;
  description: string;
  distribution: string;
  distributionMapUrl: string;
  conservationLevel: string;
  collapsed?: boolean;
  childCount?: number;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
  vx?: number;
  vy?: number;
}

export interface GraphLink {
  id: string;
  source: string;
  target: string;
  type: LinkType;
  label?: string;
}

export interface SimNode extends SpeciesNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  index: number;
}

export interface SimLink {
  id: string;
  source: SimNode | string;
  target: SimNode | string;
  type: LinkType;
  label?: string;
  index: number;
}

export interface Transform {
  x: number;
  y: number;
  k: number;
}

export const CLASS_COLORS: Record<string, string> = {
  哺乳纲: '#b87333',
  爬行纲: '#2d8659',
  鸟纲: '#4a90b8',
  两栖纲: '#6b8e4e',
  硬骨鱼纲: '#5b7fa8',
  分类: '#d4a853',
};

export const URGENCY_MIN = 12;
export const URGENCY_MAX = 32;
