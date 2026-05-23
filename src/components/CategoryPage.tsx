import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Sparkles, LayoutGrid, List, Zap, Search } from 'lucide-react';
import { tools as initialTools, AITool } from '../data/tools';
import ToolCard from './ToolCard';
import { soundService } from '../services/soundService';

export default function CategoryPage() {
  const { categoryId } = useParams();
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = React.useState('');

  const categoryName = categoryId?.replace(/-/g, ' ');

  const filteredTools = React.useMemo(() => {
    return initialTools.filter(tool => {
      const matchesCategory = tool.category.toLowerCase() === categoryName?.toLowerCase();
      const query = searchQuery.toLowerCase();
      const matchesSearch = tool.name.toLowerCase().includes(query) || tool.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [categoryName, searchQuery]);

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#020617] relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px] -z-10" />
      
      <div className="max-w-7xl mx-auto px-6">
        <Link 
          to="/directory"
          onClick={() => soundService.playSelect()}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest mb-12 group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Neural Directory Index
        </Link>

        <div className="mb-16">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Target Sector Partition</span>
          </div>
          <h1 className="text-6xl font-black text-white tracking-tighter uppercase italic mb-6">
            Sector: <span className="text-gradient leading-tight block sm:inline">{categoryName}</span>
          </h1>
          <p className="text-slate-500 max-w-2xl text-lg italic font-medium leading-relaxed">
            Synthesized list of all neural nodes specializing in {categoryName}. 
            Optimized for sector-specific workflow orchestration.
          </p>
        </div>

        <div className="glass-card p-6 rounded-[2rem] border-white/5 mb-12 flex flex-col md:flex-row items-center gap-6">
          <div className="relative flex-grow group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              type="text"
              placeholder={`Search within ${categoryName}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-16 pr-6 py-4 bg-slate-900/50 border border-white/10 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium placeholder:italic text-sm"
            />
          </div>

          <div className="flex gap-2 p-1.5 bg-slate-950/50 border border-white/10 rounded-2xl">
            <button 
              onClick={() => { soundService.playHover(); setViewMode('grid'); }}
              className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button 
              onClick={() => { soundService.playHover(); setViewMode('list'); }}
              className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {filteredTools.length > 0 ? (
          <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            <AnimatePresence>
              {filteredTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-slate-900/50 border border-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-700">
               <Zap className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black text-white italic uppercase tracking-widest mb-2">No Signals Detected</h3>
            <p className="text-slate-500 text-sm italic font-medium">Try recalibrating your search query.</p>
          </div>
        )}
      </div>
    </div>
  );
}
