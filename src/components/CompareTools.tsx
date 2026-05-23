import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GitCompare, X, Sparkles, Check, Minus, Zap, Shield, Search } from 'lucide-react';
import { AITool } from '../data/tools';
import { useLanguage } from '../context/LanguageContext';

interface CompareToolsProps {
  selectedTools: AITool[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

export default function CompareTools({ selectedTools, onRemove, onClose }: CompareToolsProps) {
  const { isUrdu } = useLanguage();

  const features = [
    { key: 'category', label: 'Category' },
    { key: 'industry', label: 'Industry' },
    { key: 'isFree', label: 'Free Tier' },
    { key: 'rating', label: 'Neural Rating' },
    { key: 'verified', label: 'Verified' },
  ];

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500 rounded-[1.25rem] flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GitCompare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Neural Comparison Engine</h2>
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mt-1">Analyzing architectural differences...</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-4 rounded-2xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Grid */}
      <div className="flex-1 overflow-auto p-8 lg:p-12">
        <div className="max-w-7xl mx-auto">
          {selectedTools.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-8 text-center py-24">
              <div className="w-32 h-32 bg-slate-900 rounded-[3rem] flex items-center justify-center border border-white/10 animate-pulse">
                <Search className="w-12 h-12 text-slate-500" />
              </div>
              <div className="space-y-4">
                <h3 className="text-3xl font-black text-white italic">Neural Buffer Empty</h3>
                <p className="text-slate-500 max-w-md mx-auto">Select up to 3 tools from the directory to start a deep structural comparison analysis.</p>
                <button 
                  onClick={onClose}
                  className="bg-white text-slate-900 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all"
                >
                  Return to Directory
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Labels Column */}
              <div className="hidden lg:block space-y-8 pt-48">
                {features.map(f => (
                  <div key={f.key} className="h-12 flex items-center">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{f.label}</span>
                  </div>
                ))}
                <div className="h-12 flex items-center">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Key Pros</span>
                </div>
              </div>

              {/* Tools Columns */}
              {selectedTools.map((tool, index) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="space-y-8 relative group"
                >
                  {/* Tool Header */}
                  <div className="glass-card p-8 rounded-[2.5rem] border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent h-40 flex flex-col items-center justify-center text-center">
                    <button 
                      onClick={() => onRemove(tool.id)}
                      className="absolute top-4 right-4 p-2 text-slate-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4 border border-indigo-500/20 group-hover:scale-110 transition-all">
                      <Sparkles className="w-6 h-6 text-indigo-400" />
                    </div>
                    <h4 className="text-lg font-black text-white italic tracking-tighter">{tool.name}</h4>
                  </div>

                  {/* Feature Rows */}
                  {features.map(f => (
                    <div key={f.key} className="h-12 bg-white/5 rounded-2xl flex items-center px-6 border border-white/5">
                      {f.key === 'isFree' ? (
                        tool.isFree ? (
                          <div className="flex items-center gap-2 text-emerald-400">
                            <Check className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Free</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-rose-400">
                            <Minus className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Paid</span>
                          </div>
                        )
                      ) : f.key === 'rating' ? (
                        <div className="flex items-center gap-2">
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span className="text-sm font-bold text-white">{tool.rating}</span>
                        </div>
                      ) : f.key === 'verified' ? (
                        tool.rating >= 4.8 ? (
                          <Shield className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Minus className="w-4 h-4 text-slate-700" />
                        )
                      ) : (
                        <span className="text-xs font-bold text-slate-300">{(tool as any)[f.key]}</span>
                      )}
                    </div>
                  ))}

                  {/* Pros Section */}
                  <div className="space-y-3">
                    {tool.pros.slice(0, 3).map((pro, i) => (
                      <div key={i} className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 flex items-start gap-4">
                        <Check className="w-3 h-3 text-emerald-500 mt-1 flex-shrink-0" />
                        <span className="text-[10px] text-slate-400 leading-relaxed">{pro}</span>
                      </div>
                    ))}
                  </div>

                  <a 
                    href={tool.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all"
                  >
                    Launch Neural Interface
                  </a>
                </motion.div>
              ))}

              {/* Add More Placeholder */}
              {selectedTools.length < 3 && (
                <div className="border-2 border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center text-center p-8 space-y-4 opacity-50 hover:opacity-100 transition-all">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-slate-500" />
                  </div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Add Another Component</p>
                  <button 
                    onClick={onClose}
                    className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                  >
                    Browse Directory
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Footer Insight */}
      <div className="p-8 border-t border-white/5 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <div className="p-3 bg-amber-500/10 rounded-xl">
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed uppercase font-black tracking-widest">
            Structural comparison based on neural metadata evaluation. Some technical parameters are extracted dynamically.
          </p>
        </div>
      </div>
    </div>
  );
}
