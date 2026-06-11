import { useCallback, useState } from 'react';
import { Leaf } from 'lucide-react';
import ForceGraph from '@/components/ForceGraph';
import SearchBar from '@/components/SearchBar';
import SpeciesCard from '@/components/SpeciesCard';
import Legend from '@/components/Legend';
import { SpeciesNode } from '@/types';
import { useGraphStore } from '@/store/graphStore';

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<SpeciesNode | null>(null);
  const [centerOnNodeId, setCenterOnNodeId] = useState<string | null>(null);
  const nodes = useGraphStore((s) => s.nodes);

  const handleNodeDoubleClick = useCallback((node: SpeciesNode) => {
    setSelectedNode(node);
  }, []);

  const handleCenterNode = useCallback((nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (node && node.rank === 'species') {
      setCenterOnNodeId(nodeId);
      setTimeout(() => setCenterOnNodeId(null), 1000);
    }
  }, [nodes]);

  return (
    <div className="w-full h-full flex flex-col bg-[#f5f1e8]">
      <header className="relative z-20 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1a3c2a] flex items-center justify-center">
            <Leaf className="w-5 h-5 text-[#d4a853]" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#1a3c2a]" style={{ fontFamily: '"Noto Serif SC", serif' }}>
              北京动物园
            </h1>
            <p className="text-xs text-gray-500">国家二级保护动物 · 互动科普图谱</p>
          </div>
        </div>
        <SearchBar onCenterNode={handleCenterNode} />
        <div className="hidden md:flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>12 种物种在线</span>
          </div>
        </div>
      </header>

      <main className="flex-1 relative">
        <ForceGraph onNodeDoubleClick={handleNodeDoubleClick} centerOnNodeId={centerOnNodeId} />
        <Legend />
      </main>

      <footer className="relative z-10 px-6 py-2 bg-white/60 backdrop-blur border-t border-gray-200 text-center text-xs text-gray-500">
        拖拽节点调整布局 · 双击查看详情 · 单击分类节点可折叠
      </footer>

      <SpeciesCard node={selectedNode} onClose={() => setSelectedNode(null)} />
    </div>
  );
}
