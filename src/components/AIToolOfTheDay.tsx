import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, Zap, Target, TrendingUp, Clock, BrainCircuit, Loader2 } from 'lucide-react';
import { tools } from '../data/tools';
import { Link } from 'react-router-dom';
import { GeminiService } from '../services/geminiService';
import { soundService } from '../services/soundService';
import { getHostname } from '../lib/utils';

const AIToolOfTheDay = React.memo(({ isCompact = false }: { isCompact?: boolean }) => {
  const [aiInsight, setAiInsight] = React.useState<string | null>(null);
  const [isLoadingInsight, setIsLoadingInsight] = React.useState(false);

  // Select a tool based on current day to simulate "daily" updates
  const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const toolIndex = dayOfYear % tools.length;
  const tool = tools[toolIndex];

  const handleGetInsight = async () => {
    setIsLoadingInsight(true);
    soundService.playWhoosh();
    try {
      // Use the compare method with a single tool to get a unique insight
      const insight = await GeminiService.compareTools([tool]);
      setAiInsight(insight);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingInsight(false);
    }
  };

  return (
    <section className={`${isCompact ? 'py-8' : 'py-24'} relative overflow-hidden h-full overflow-y-auto custom-scrollbar bg-white`}>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[400px] bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent opacity-30 blur-3xl" />
      
      <div className={`${isCompact ? 'max-w-full' : 'max-w-7xl'} mx-auto px-6 relative z-10`}>
        <div className={`glass-card ${isCompact ? 'rounded-2xl' : 'rounded-[2rem]'} p-0.5 bg-zinc-100/50 border-zinc-200/50 shadow-2xl shadow-black/[0.02]`}>
          <div className={`bg-white ${isCompact ? 'rounded-2xl p-6 md:p-10' : 'rounded-[1.9rem] p-8 md:p-16'} relative overflow-hidden`}>
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full -mr-32 -mt-32" />
            
            <div className={`grid grid-cols-1 ${isCompact ? 'gap-10' : 'lg:grid-cols-2 gap-16'} items-center`}>
              <div className="space-y-6">
                <div className="inline-flex items-center space-x-3 px-3 py-1.5 bg-zinc-50 border border-zinc-100 rounded-full">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                  </span>
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Neural Pick</span>
                </div>
                
                <h2 className={`${isCompact ? 'text-2xl md:text-4xl' : 'text-4xl md:text-7xl'} font-display font-bold text-zinc-900 leading-tight tracking-tight`}>
                  The Future of <br /> 
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Evolution.</span>
                </h2>
                
                <p className={`${isCompact ? 'text-sm' : 'text-xl'} text-zinc-500 leading-relaxed font-medium max-w-xl tracking-tight`}>
                  {tool.name} represents the current pinnacle of {tool.modelType || 'AI Innovation'} within the {tool.category} sector.
                </p>
                
                <div className={`flex flex-wrap ${isCompact ? 'gap-6' : 'gap-8'} pt-2`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center border border-zinc-100">
                      <Zap className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-[7px] font-black text-zinc-400 uppercase tracking-widest">Version</p>
                      <p className="text-sm font-black text-zinc-900">{tool.modelVersion || 'v1.0'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center border border-zinc-100">
                      <Clock className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-[7px] font-black text-zinc-400 uppercase tracking-widest">Updated</p>
                      <p className="text-sm font-black text-zinc-900">{tool.lastUpdated || 'Initial Release'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-6">
                  <Link 
                    to={`/tool/${tool.id}`}
                    className="flex justify-center items-center gap-2 bg-zinc-900 hover:bg-black text-white px-8 py-3.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg shadow-black/10 active:scale-95"
                  >
                    View Specs
                  </Link>
                  <button 
                    onClick={handleGetInsight}
                    disabled={isLoadingInsight}
                    className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-900 px-8 py-3.5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-50 shadow-sm transition-all group"
                  >
                    {isLoadingInsight ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <BrainCircuit className="w-3 h-3 group-hover:scale-125 transition-transform text-indigo-600" />
                    )}
                    Oracle Insight
                  </button>
                </div>

                <AnimatePresence>
                  {aiInsight && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10"
                    >
                      <p className="text-[10px] text-indigo-300 leading-relaxed italic">
                        "{aiInsight}"
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="relative">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className={`relative ${isCompact ? 'aspect-video rounded-2xl' : 'aspect-square rounded-[3.5rem]'} overflow-hidden border border-slate-100 shadow-xl bg-slate-50 flex items-center justify-center p-12`}
                >
                  <div className="absolute inset-0 opacity-10 blur-3xl scale-150">
                    <img src={tool.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <img 
                    src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`} 
                    alt={tool.name} 
                    className="relative z-10 w-48 h-48 object-contain grayscale-[0.8] group-hover:grayscale-0 transition-all duration-1000 transform group-hover:scale-110 group-hover:rotate-6 shadow-2xl"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10" />
                  
                  <div className={`absolute ${isCompact ? 'bottom-4 left-4 right-4 p-5' : 'bottom-8 left-8 right-8 p-8'} glass-card rounded-2xl border-indigo-50 backdrop-blur-xl shadow-xl bg-white/90`}>
                    <div className="flex items-center justify-between mb-2">
                       <h3 className={`${isCompact ? 'text-lg' : 'text-2xl'} font-display font-bold text-slate-900 italic tracking-tight`}>{tool.name}</h3>
                       <TrendingUp className="w-4 h-4 text-indigo-600" />
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed line-clamp-1 font-medium tracking-tight">
                       {tool.description}
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

export default AIToolOfTheDay;
