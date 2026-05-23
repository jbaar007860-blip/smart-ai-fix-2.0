import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, GitCompare, Check, Minus, Star } from 'lucide-react';
import { AITool } from '../data/tools';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  tools: AITool[];
}

export default function ComparisonModal({ isOpen, onClose, tools }: ComparisonModalProps) {
  if (tools.length < 2) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-5xl glass-card rounded-[2.5rem] border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-white/10 flex justify-between items-center bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-2 rounded-xl">
                  <GitCompare className="w-6 h-6 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight">Tool Comparison</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="overflow-x-auto p-8">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-4 border-b border-white/5 text-slate-500 font-black text-[10px] uppercase tracking-widest">Feature</th>
                    {tools.map(tool => (
                      <th key={tool.id} className="p-4 border-b border-white/5 min-w-[200px]">
                        <div className="flex items-center gap-3">
                          <img src={tool.image} alt={tool.name} className="w-10 h-10 rounded-lg object-cover" />
                          <span className="text-white font-bold">{tool.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Category</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5 text-white">{tool.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Industry</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5 text-white">{tool.industry || 'General'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Model Type</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5 text-white">{tool.modelType || 'N/A'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Pricing</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${tool.isFree ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                          {tool.isFree ? 'Free' : 'Paid'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Rating</td>
                    {tools.map(tool => {
                      const isWinner = tool.rating === Math.max(...tools.map(t => t.rating));
                      return (
                        <td key={tool.id} className="p-4 border-b border-white/5">
                          <div className={`flex items-center gap-2 ${isWinner ? 'text-amber-400' : 'text-slate-400'}`}>
                            <Star className={`w-4 h-4 ${isWinner ? 'fill-current' : ''}`} />
                            <span className="font-bold">{tool.rating}</span>
                            {isWinner && (
                              <span className="text-[8px] font-black uppercase tracking-widest bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/30">
                                Top Rated
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Best For</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5">
                        <span className="text-[10px] font-medium text-slate-300 italic">
                          {(tool as any).bestFor || 'General use cases'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Tags</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5">
                        <div className="flex flex-wrap gap-1">
                          {tool.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[9px] bg-white/5 px-2 py-0.5 rounded text-slate-400">{tag}</span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Pros</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5">
                        <ul className="space-y-1">
                          {tool.pros?.map(pro => (
                            <li key={pro} className="flex items-center gap-1 text-[10px] text-emerald-400">
                              <Check className="w-3 h-3" />
                              {pro}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Cons</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5">
                        <ul className="space-y-1">
                          {tool.cons?.map(con => (
                            <li key={con} className="flex items-center gap-1 text-[10px] text-rose-400">
                              <Minus className="w-3 h-3" />
                              {con}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Verdict</td>
                    {tools.map(tool => {
                      const isTopRated = tool.rating === Math.max(...tools.map(t => t.rating));
                      const isCheapest = tool.isFree;
                      return (
                        <td key={tool.id} className="p-4 border-b border-white/5">
                          <div className="flex flex-col gap-1">
                            {isTopRated && <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest">Premium Choice</span>}
                            {isCheapest && <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Budget Friendly</span>}
                            {!isTopRated && !isCheapest && <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Solid Alternative</span>}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 border-b border-white/5 text-slate-400 font-bold">Action</td>
                    {tools.map(tool => (
                      <td key={tool.id} className="p-4 border-b border-white/5">
                        <a 
                          href={tool.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-400 transition-all"
                        >
                          Visit Site
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="p-8 bg-slate-900/30 border-t border-white/10 text-center">
              <p className="text-slate-500 text-xs">Comparison based on verified data and user feedback.</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
