import { useState } from 'react';
import { Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { getClassColorsLegend, getNodeRadius } from '../../utils/graphUtils';
import { URGENCY_MIN, URGENCY_MAX } from '../../types';

export default function Legend() {
  const [collapsed, setCollapsed] = useState(false);
  const colors = getClassColorsLegend();

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-white/90 backdrop-blur border border-gray-200 rounded-l-xl px-2 py-4 shadow-lg hover:bg-white transition-all"
        title="展开图例"
      >
        <ChevronLeft className="w-5 h-5 text-gray-600" />
      </button>
    );
  }

  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-30 w-64 bg-white/95 backdrop-blur rounded-2xl shadow-xl border border-gray-200 overflow-hidden animate-slideInRight">
      <div className="flex items-center justify-between px-4 py-3 bg-[#1a3c2a]">
        <div className="flex items-center gap-2 text-white">
          <Info className="w-4 h-4" />
          <span className="text-sm font-semibold">图例说明</span>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          className="text-white/70 hover:text-white transition-colors"
          title="收起图例"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-5">
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            分类颜色
          </h4>
          <div className="space-y-2">
            {colors.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full shadow-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-700">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            节点大小 · 保护紧迫度
          </h4>
          <div className="flex items-end justify-between px-2">
            <div className="flex flex-col items-center gap-1">
              <div
                className="rounded-full bg-[#1a3c2a] opacity-70"
                style={{ width: URGENCY_MIN, height: URGENCY_MIN }}
              />
              <span className="text-xs text-gray-500">低</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div
                className="rounded-full bg-[#1a3c2a] opacity-70"
                style={{ width: (URGENCY_MIN + URGENCY_MAX) / 2, height: (URGENCY_MIN + URGENCY_MAX) / 2 }}
              />
              <span className="text-xs text-gray-500">中</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div
                className="rounded-full bg-[#1a3c2a] opacity-70"
                style={{ width: URGENCY_MAX, height: URGENCY_MAX }}
              />
              <span className="text-xs text-gray-500">高</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">
            节点直径 12-32px
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            连线类型
          </h4>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <svg width="40" height="16">
                <line x1="0" y1="8" x2="40" y2="8" stroke="#9ca3af" strokeWidth="2" />
              </svg>
              <span className="text-sm text-gray-700">分类学关系</span>
            </div>
            <div className="flex items-center gap-3">
              <svg width="40" height="16">
                <line x1="0" y1="8" x2="40" y2="8" stroke="#d4a853" strokeWidth="2" strokeDasharray="6 4" />
              </svg>
              <span className="text-sm text-gray-700">生态共生关系</span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            操作提示
          </h4>
          <ul className="space-y-1.5 text-xs text-gray-600">
            <li>• 拖拽节点可重新布局</li>
            <li>• 双击物种节点查看详情</li>
            <li>• 单击分类节点折叠/展开</li>
            <li>• 滚轮缩放，空白处拖拽平移</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
