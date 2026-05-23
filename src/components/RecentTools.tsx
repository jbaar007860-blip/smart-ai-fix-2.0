import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Zap, ArrowUpRight } from 'lucide-react';
import { tools as initialTools, AITool } from '../data/tools';
import { Link, useNavigate } from 'react-router-dom';
import { soundService } from '../services/soundService';
import { getHostname } from '../lib/utils';

export default function RecentTools() {
  const navigate = useNavigate();
  const [recentTools, setRecentTools] = React.useState<AITool[]>([]);

  React.useEffect(() => {
    const stored = localStorage.getItem('recent_tools');
    if (stored) {
      try {
        const ids = JSON.parse(stored) as string[];
        const tools = ids
          .map(id => initialTools.find(t => t.id === id))
          .filter(Boolean) as AITool[];
        setRecentTools(tools.slice(0, 4));
      } catch (e) {
        console.error('Failed to parse recent tools', e);
      }
    }
  }, []);

  if (recentTools.length === 0) return null;

  return (
    <section className="py-24 relative overflow-hidden bg-zinc-50 border-y border-zinc-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-6 mb-12">
          <div className="flex items-center gap-2 bg-zinc-100 border border-zinc-200 px-4 py-2 rounded-full">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Neural History</span>
          </div>
          <h2 className="text-3xl font-display font-bold text-zinc-900 tracking-tight uppercase">Recently Synchronized</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentTools.map((tool, idx) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="h-full"
            >
              <div
                onClick={() => {
                   soundService.playSelect();
                   navigate(`/tool/${tool.id}`);
                }}
                className="group block bg-white p-7 rounded-[2rem] border border-zinc-100 hover:border-indigo-500/20 shadow-sm hover:shadow-2xl hover:shadow-black/[0.02] transition-all relative overflow-hidden h-full cursor-pointer"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="w-14 h-14 rounded-2xl border border-zinc-100 overflow-hidden bg-zinc-50 flex items-center justify-center p-3 group-hover:bg-indigo-50/50 transition-colors duration-700">
                    <img 
                      src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`} 
                      alt={tool.name} 
                      className="w-full h-full object-contain grayscale-[0.8] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="bg-zinc-50 px-2.5 py-1 rounded-lg border border-zinc-100 flex items-center gap-1.5 text-indigo-600">
                     <Zap className="w-2.5 h-2.5" />
                     <span className="text-[10px] font-bold text-zinc-900 tracking-tight">{tool.rating}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-display font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors tracking-tight">{tool.name}</h3>
                  <p className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold tracking-[0.2em]">{tool.category}</p>
                </div>

                <div className="absolute top-7 right-7 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
