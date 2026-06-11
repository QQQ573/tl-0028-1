import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useGraphStore } from '../../store/graphStore';
import { searchNodes } from '../../utils/graphUtils';

interface SearchBarProps {
  onCenterNode: (nodeId: string) => void;
}

export default function SearchBar({ onCenterNode }: SearchBarProps) {
  const [inputValue, setInputValue] = useState('');
  const nodes = useGraphStore((s) => s.nodes);
  const setSearchQuery = useGraphStore((s) => s.setSearchQuery);
  const setHighlightedNodes = useGraphStore((s) => s.setHighlightedNodes);

  useEffect(() => {
    const matchedIds = searchNodes(nodes, inputValue);
    setHighlightedNodes(matchedIds);
    setSearchQuery(inputValue);
    if (matchedIds.length === 1) {
      onCenterNode(matchedIds[0]);
    }
  }, [inputValue, nodes, setHighlightedNodes, setSearchQuery, onCenterNode]);

  const handleClear = () => {
    setInputValue('');
    setHighlightedNodes([]);
    setSearchQuery('');
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
        <Search className="w-5 h-5 text-gray-400" />
      </div>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="搜索中文名或拉丁学名..."
        className="w-full pl-12 pr-12 py-3 bg-white rounded-xl shadow-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#d4a853] focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
      />
      {inputValue && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
