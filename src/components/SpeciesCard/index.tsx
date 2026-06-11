import { X, MapPin, Shield, AlertTriangle } from 'lucide-react';
import { SpeciesNode, CLASS_COLORS } from '../../types';

interface SpeciesCardProps {
  node: SpeciesNode | null;
  onClose: () => void;
}

export default function SpeciesCard({ node, onClose }: SpeciesCardProps) {
  if (!node) return null;

  const isSpecies = node.rank === 'species';
  const nodeColor = CLASS_COLORS[node.classType] || '#6b7280';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-slideUp max-h-[90vh] overflow-y-auto">
        <div
          className="h-2"
          style={{ backgroundColor: nodeColor }}
        />
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800 mb-1" style={{ fontFamily: '"Noto Serif SC", serif' }}>
                {node.name}
              </h2>
              <p className="text-sm text-gray-500 italic">{node.latinName}</p>
            </div>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg"
              style={{ backgroundColor: nodeColor }}
            >
              {node.classType === '分类' ? '📁' : node.name.charAt(0)}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium text-white"
              style={{ backgroundColor: nodeColor }}
            >
              {node.classType}
            </span>
            {isSpecies && node.conservationLevel && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                <Shield className="w-3 h-3" />
                {node.conservationLevel}
              </span>
            )}
            {isSpecies && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                <AlertTriangle className="w-3 h-3" />
                紧迫度: {node.urgencyWeight}/10
              </span>
            )}
          </div>

          {isSpecies && (
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                {node.distributionMapUrl ? (
                  <img
                    src={node.distributionMapUrl}
                    alt={`${node.name}分布图`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    暂无分布图
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-center">
                <div className="flex items-start gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#1a3c2a] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">分布区域</p>
                    <p className="text-sm text-gray-700">{node.distribution}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">科普介绍</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {node.description}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              双击物种节点查看详情 · 点击分类节点折叠/展开
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
