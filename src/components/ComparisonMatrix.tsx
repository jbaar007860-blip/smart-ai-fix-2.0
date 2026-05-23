import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, Check, Minus, Info, AlertTriangle, Shield, Cpu, Target, Star, ArrowRight, BrainCircuit, Loader2, Sparkles, Clock } from 'lucide-react';
import { AITool } from '../data/tools';
import { soundService } from '../services/soundService';
import { GeminiService } from '../services/geminiService';
import { getHostname } from '../lib/utils';

interface ComparisonMatrixProps {
  tools: AITool[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export default function ComparisonMatrix({ tools, onClose, onRemove }: ComparisonMatrixProps) {
  const [aiSynthesis, setAiSynthesis] = React.useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = React.useState(false);

  if (tools.length === 0) return null;

  const handleSynthesize = async () => {
    setIsSynthesizing(true);
    soundService.playWhoosh();
    try {
      const result = await GeminiService.compareTools(tools);
      setAiSynthesis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const features = [
    { label: 'Technology Core', key: 'modelType' as keyof AITool, icon: Cpu },
    { label: 'Model Version', key: 'modelVersion' as keyof AITool, icon: Zap },
    { label: 'Primary Use', key: 'industry' as keyof AITool, icon: Shield },
    { label: 'Last Updated', key: 'lastUpdated' as keyof AITool, icon: Clock },
    { label: 'System Efficiency', key: 'id' as keyof AITool, icon: BrainCircuit },
    { label: 'Access Type', key: 'isFree' as keyof AITool, icon: Target },
    { label: 'User Satisfaction', key: 'rating' as keyof AITool, icon: Star },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6 md:p-12 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")' }} />
      
      <div className="w-full max-w-7xl h-full flex flex-col relative z-10">
        {/* Matrix Header */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <div className="badge-premium mb-4">
              <Zap className="w-4 h-4" />
              <span>Architectural Audit Mode</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic">
              Neural <span className="text-indigo-400">Matrix Analysis.</span>
            </h2>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleSynthesize}
              disabled={isSynthesizing || tools.length < 2}
              className={`flex items-center gap-3 px-8 h-16 rounded-full border transition-all duration-500 font-black uppercase tracking-widest text-[10px] italic shadow-2xl ${
                isSynthesizing 
                ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                : 'bg-brand-gold border-brand-gold-muted text-black hover:scale-105 active:scale-95 shadow-brand-gold/20'
              }`}
            >
              {isSynthesizing ? (
                <>
                   <Loader2 className="w-4 h-4 animate-spin" />
                   Synthesizing Signal...
                </>
              ) : (
                <>
                   <BrainCircuit className="w-4 h-4" />
                   AI Comparative Audit
                </>
              )}
            </button>
            <button 
              onClick={() => {
                soundService.playSelect();
                onClose();
              }}
              className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-emerald-500/50 transition-all group"
            >
              <X className="w-8 h-8 group-hover:rotate-90 transition-transform duration-500" />
            </button>
          </div>
        </div>

        {/* AI Synthesis Result */}
        <AnimatePresence>
          {aiSynthesis && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 40 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-card p-10 rounded-[2.5rem] border-indigo-500/20 bg-indigo-500/[0.02] relative group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500/0 via-indigo-500/50 to-indigo-500/0" />
                <div className="flex gap-8 items-start">
                   <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shrink-0">
                      <Sparkles className="w-6 h-6 text-indigo-400" />
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">AI Synthesis Result</span>
                        <div className="h-px flex-1 bg-indigo-500/10" />
                      </div>
                      <p className="text-xl md:text-2xl font-light text-slate-200 leading-relaxed italic tracking-tight">
                        "{aiSynthesis}"
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Neural Link Synchronized</span>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Matrix Table */}
        <div className="flex-1 overflow-x-auto custom-scrollbar">
          <div className="min-w-[1000px] inline-block w-full">
            <div className="grid grid-cols-[300px_repeat(auto-fit,minmax(250px,1fr))] gap-px bg-white/2 overflow-hidden rounded-[3rem] border border-white/5">
              {/* Sidebar Header */}
              <div className="bg-[#0b1120]/80 p-12 flex flex-col justify-end border-r border-white/5 backdrop-blur-xl">
                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 italic">Comparison Specs</div>
              </div>

              {/* Tool Headers */}
              {tools.map(tool => (
                <div key={tool.id} className="bg-[#0b1120]/40 p-12 relative group backdrop-blur-xl transition-all duration-500 hover:bg-white/[0.03]">
                  <button 
                    onClick={() => {
                      soundService.playSelect();
                      onRemove(tool.id);
                    }}
                    className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 border border-white/10 text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className="relative">
                      <div className="w-28 h-28 rounded-[2rem] overflow-hidden glass-card border-indigo-500/10 p-4 bg-white/[0.02] transform transition-all duration-700 group-hover:scale-110 group-hover:rotate-6">
                        <img 
                          src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`} 
                          alt="" 
                          className="w-full h-full object-contain grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-indigo-500 border-4 border-black flex items-center justify-center text-white font-black italic text-xs shadow-xl">
                        {tool.rating.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-white tracking-tighter uppercase italic">{tool.name}</h3>
                      <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[8px] font-black uppercase tracking-[0.2em] text-indigo-400 mt-3">{tool.category}</div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Data Rows */}
              {features.map((feature, fIdx) => (
                <React.Fragment key={feature.label}>
                   <div className="bg-slate-900/60 p-8 border-r border-white/5 flex items-center gap-4 backdrop-blur-md sticky left-0 z-20">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                         <feature.icon className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 italic">
                        {feature.label}
                      </span>
                   </div>
                   {tools.map(tool => (
                      <div key={`${tool.id}-${feature.key}`} className="bg-white/[0.01] p-8 flex items-center justify-center text-center group/cell hover:bg-indigo-500/[0.03] transition-all duration-300">
                        {typeof tool[feature.key] === 'boolean' ? (
                          tool[feature.key] ? (
                            <div className="flex items-center gap-2 text-cyan-400 bg-cyan-400/5 px-4 py-2 rounded-xl border border-cyan-400/10 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
                               <Check className="w-3.5 h-3.5" />
                               <span className="text-[9px] font-black uppercase tracking-widest italic">Signal Clear</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-slate-700 bg-white/5 px-4 py-2 rounded-xl border border-white/5 opacity-50">
                               <Minus className="w-3.5 h-3.5" />
                               <span className="text-[9px] font-black uppercase tracking-widest italic">Restricted</span>
                            </div>
                          )
                        ) : feature.label === 'Neural Compatibility' ? (
                          <div className="w-full flex flex-col items-center gap-3">
                             <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${90 + (tool.id.split('').reduce((acc, char: string) => acc + char.charCodeAt(0), 0) % 10)}%` }}
                                  transition={{ duration: 1.5, ease: "easeOut" }}
                                  className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 shadow-[0_0_10px_#6366f1]"
                                />
                             </div>
                             <div className="flex items-center justify-between w-full">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Efficiency</span>
                                <span className="text-[10px] font-black text-indigo-400 italic">
                                  {90 + (tool.id.split('').reduce((acc, char: string) => acc + char.charCodeAt(0), 0) % 10)}%
                                </span>
                             </div>
                          </div>
                        ) : feature.label === 'Access Protocol' ? (
                           <div className={`px-4 py-2 rounded-xl border font-black text-[10px] uppercase tracking-widest italic transition-all ${tool.isFree ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'bg-violet-500/10 border-violet-500/30 text-violet-400'}`}>
                              {tool.isFree ? 'Open Source' : 'Enterprise'}
                           </div>
                        ) : feature.label === 'Trust Index' ? (
                           <div className="flex flex-col items-center gap-2">
                             <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/5 border border-indigo-500/20 rounded-xl text-indigo-400 shadow-[inner_0_0_10px_rgba(99,102,241,0.05)]">
                                <Star className="w-3.5 h-3.5 fill-current" />
                                <span className="text-xl font-black italic tracking-tighter">{tool.rating.toFixed(1)}</span>
                             </div>
                             <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < Math.floor(tool.rating) ? 'bg-indigo-500 shadow-[0_0_5px_#6366f1]' : 'bg-slate-800'}`} />
                                ))}
                             </div>
                           </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="text-base font-black text-white italic tracking-wide group-hover/cell:text-indigo-400 transition-colors uppercase">
                              {String(tool[feature.key] || 'N/A')}
                            </span>
                          </div>
                        )}
                      </div>
                   ))}
                </React.Fragment>
              ))}

              {/* Bottom Row - CTA */}
              <div className="bg-[#0b1120]/80 p-8 border-r border-white/5 backdrop-blur-xl" />
              {tools.map(tool => (
                <div key={`${tool.id}-cta`} className="bg-white/[0.02] p-10 flex items-center justify-center">
                   <a 
                    href={tool.link} 
                    onClick={() => soundService.playSelect()}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="button-premium !py-4 !px-8 !text-[10px] italic !rounded-2xl w-full flex items-center justify-center gap-3 overflow-hidden group"
                   >
                     <span className="relative z-10 font-black uppercase tracking-[0.2em]">Launch Project</span>
                     <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-2 transition-transform" />
                   </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Advice */}
        <div className="mt-12 flex items-center justify-between p-6 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10">
           <div className="flex items-center gap-4">
              <Info className="w-5 h-5 text-indigo-400" />
              <p className="text-[10px] font-medium text-slate-400 italic uppercase tracking-widest">
                Matrix Analysis provided by <span className="text-indigo-400 font-black tracking-normal italic">Neural Oracle Engine</span>. Dynamic data calibrated for high-precision auditing.
              </p>
           </div>
           <div className="flex gap-4">
              {/* Optional: Add aggregate score here */}
           </div>
        </div>
      </div>
    </motion.div>
  );
}
