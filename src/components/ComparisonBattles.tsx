import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Swords, Zap, Shield, Target, ArrowRight, GitCompare, Sparkles, Loader2 } from 'lucide-react';
import { tools } from '../data/tools';
import { Link } from 'react-router-dom';
import { AIService } from '../services/aiService';
import { soundService } from '../services/soundService';

import { getHostname } from '../lib/utils';

const battles = [
  {
    id: 'battle-1',
    title: 'The LLM Heavyweights',
    toolA: tools.find(t => t.name === 'ChatGPT'),
    toolB: tools.find(t => t.name === 'Claude 3.5 Sonnet'),
    metrics: [
      { label: 'Reasoning', valA: 98, valB: 96 },
      { label: 'Speed', valA: 99, valB: 85 },
      { label: 'Safety', valA: 82, valB: 98 },
    ],
    winner: 'ChatGPT (for Speed) / Claude (for Nuance)'
  },
  {
    id: 'battle-2',
    title: 'Visual Supremacy',
    toolA: tools.find(t => t.name === 'Midjourney'),
    toolB: tools.find(t => t.name === 'Leonardo.ai'),
    metrics: [
      { label: 'Artistry', valA: 99, valB: 92 },
      { label: 'Control', valA: 75, valB: 98 },
      { label: 'Speed', valA: 88, valB: 90 },
    ],
    winner: 'Midjourney (Quality) / Leonardo (Usability)'
  }
];

export default function ComparisonBattles({ isCompact = false }: { isCompact?: boolean }) {
  const [selectedIdA, setSelectedIdA] = React.useState(tools[0]?.id || '');
  const [selectedIdB, setSelectedIdB] = React.useState(tools[1]?.id || '');
  const [challenge, setChallenge] = React.useState('');
  const [battleReport, setBattleReport] = React.useState<any | null>(null);
  const [isSynthesizing, setIsSynthesizing] = React.useState(false);

  const toolAOption = React.useMemo(() => tools.find(t => t.id === selectedIdA), [selectedIdA]);
  const toolBOption = React.useMemo(() => tools.find(t => t.id === selectedIdB), [selectedIdB]);

  const handleCustomBattle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolAOption || !toolBOption || isSynthesizing) return;
    
    setIsSynthesizing(true);
    setBattleReport(null);
    soundService.playWhoosh();

    try {
      const report = await AIService.conductBattle(toolAOption.name, toolBOption.name, challenge);
      setBattleReport(report);
      soundService.playSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSynthesizing(false);
    }
  };

  return (
    <section className={`${isCompact ? 'py-8' : 'py-32'} relative overflow-hidden bg-white h-full overflow-y-auto custom-scrollbar`}>
      <div className={`${isCompact ? 'max-w-full' : 'max-w-7xl'} mx-auto px-6`}>
        {!isCompact && (
          <div className="text-center mb-24 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-slate-50 text-indigo-600 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border border-slate-100 shadow-sm">
              <Swords className="w-5 h-5 animate-pulse" />
              <span>Architectural Protocol Duel</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 tracking-tight uppercase italic leading-[1.1]">
              Neural <span className="text-indigo-600">Versus Battles.</span>
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto font-medium text-lg leading-relaxed tracking-tight">
              Side-by-side technical evaluations of the industry's most powerful neural networks, strictly calibrated for performance synthesis.
            </p>
          </div>
        )}

        {/* Dynamic Sandbox Arena (Only on main page) */}
        {!isCompact && (
          <div className="mb-24 bg-slate-50 border border-slate-100 p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-10">
                <Sparkles className="w-6 h-6 text-indigo-600 animate-spin-slow" />
                <h3 className="text-[12px] font-black uppercase tracking-[0.4em] text-slate-900 italic leading-none">Custom Arena Sandbox (Dono Tools Select Karein)</h3>
              </div>

              <form onSubmit={handleCustomBattle} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Select Tool A */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block italic">Fighter A Protocol</label>
                    <select
                      value={selectedIdA}
                      onChange={(e) => { soundService.playSelect(); setSelectedIdA(e.target.value); }}
                      className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-5 text-sm font-bold placeholder:text-slate-400 outline-none focus:border-indigo-600 transition-colors cursor-pointer appearance-none shadow-sm italic"
                    >
                      {tools.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                      ))}
                    </select>
                  </div>

                  {/* Select Tool B */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block italic">Fighter B Protocol</label>
                    <select
                      value={selectedIdB}
                      onChange={(e) => { soundService.playSelect(); setSelectedIdB(e.target.value); }}
                      className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-5 text-sm font-bold placeholder:text-slate-400 outline-none focus:border-indigo-600 transition-colors cursor-pointer appearance-none shadow-sm italic"
                    >
                      {tools.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Challenge input */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block italic font-mono">Custom Battleground Scenario / Task (Sawal ya use case likhin)</label>
                  <input
                    type="text"
                    value={challenge}
                    onChange={(e) => setChallenge(e.target.value)}
                    placeholder="e.g., Drafting clean Python microservices or generating abstract illustrations..."
                    className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-5 text-sm font-bold outline-none focus:border-indigo-600 transition-all placeholder:text-slate-200 shadow-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSynthesizing || selectedIdA === selectedIdB}
                  className="w-full py-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-20 text-white font-black text-xs uppercase tracking-[0.4em] rounded-[1.8rem] transition-all shadow-xl shadow-indigo-600/10 flex items-center justify-center gap-4 active:scale-95 cursor-pointer italic"
                >
                  {isSynthesizing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Synthesizing Quantum Duel...
                    </>
                  ) : (
                    <>
                      <Swords className="w-5 h-5" />
                      Engage Simulated Versus Duel
                    </>
                  )}
                </button>
              </form>

              {/* Battle result area */}
              <AnimatePresence>
                {battleReport && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="mt-12 p-10 bg-white border border-slate-200/60 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600" />
                    
                    <div className="flex items-center justify-between mb-8">
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] italic leading-none font-mono">Telemetry Outcome Generated</span>
                      <span className="px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-[9px] font-black text-emerald-600 uppercase tracking-widest italic">{battleReport.winner} Wins!</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-center">
                      {/* Technical metric meters */}
                      <div className="md:col-span-2 space-y-6">
                        {battleReport.metrics.map((metric: any) => (
                          <div key={metric.label} className="space-y-2">
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-wider text-slate-400 font-mono">
                              <span className="text-indigo-600">{toolAOption?.name} ({metric.valA}%)</span>
                              <span className="text-slate-300 italic">{metric.label}</span>
                              <span className="text-slate-800">{toolBOption?.name} ({metric.valB}%)</span>
                            </div>
                            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex p-0.5">
                              <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: `${(metric.valA / (metric.valA + metric.valB)) * 100}%` }} />
                              <div className="h-full bg-slate-800 rounded-full transition-all duration-1000" style={{ width: `${(metric.valB / (metric.valA + metric.valB)) * 100}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Verdict */}
                      <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Arena Consensus</span>
                        </div>
                        <p className="text-xs text-slate-600 font-bold leading-relaxed italic">
                          {battleReport.verdict}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        <div className={`grid grid-cols-1 ${isCompact ? 'gap-8' : 'lg:grid-cols-2 gap-12'}`}>
          {battles.map((battle, i) => (
            <motion.div
              key={battle.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group"
            >
              <div className={`bg-slate-50 border border-slate-100 ${isCompact ? 'rounded-2xl p-8' : 'rounded-[3rem] p-12'} hover:border-indigo-600/20 shadow-xl shadow-indigo-500/5 transition-all duration-500`}>
                <div className={`flex items-center justify-between ${isCompact ? 'mb-10' : 'mb-16'}`}>
                  <h3 className={`${isCompact ? 'text-[10px]' : 'text-[12px]'} font-bold text-slate-400 uppercase tracking-[0.3em]`}>{battle.title}</h3>
                  {!isCompact && (
                    <div className="px-4 py-1.5 bg-white border border-slate-100 shadow-sm rounded-full text-[9px] font-bold text-indigo-600 uppercase tracking-widest">
                      Live Telemetry
                    </div>
                  )}
                </div>

                <div className={`flex items-center justify-between gap-6 ${isCompact ? 'mb-12' : 'mb-20'} px-6 relative`}>
                  <div className="text-center space-y-4 flex-1">
                    <div className={`${isCompact ? 'w-16 h-16 rounded-2xl' : 'w-24 h-24 rounded-[2rem]'} mx-auto overflow-hidden border border-slate-100 shadow-sm bg-white flex items-center justify-center p-4 transition-all group-hover:scale-110 group-hover:-rotate-3 duration-700`}>
                      <img 
                        src={`https://www.google.com/s2/favicons?domain=${getHostname(battle.toolA?.link)}&sz=128`} 
                        className="w-full h-full object-contain grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700" 
                        alt={battle.toolA?.name} 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <p className={`${isCompact ? 'text-xs' : 'text-xl'} font-display font-bold text-slate-900 tracking-tight uppercase italic`}>{battle.toolA?.name}</p>
                  </div>
                  
                  <div className="relative z-10">
                    <div className={`${isCompact ? 'w-10 h-10' : 'w-14 h-14'} bg-slate-900 rounded-full flex items-center justify-center shadow-2xl shadow-indigo-600/20`}>
                      <span className={`${isCompact ? 'text-[10px]' : 'text-[11px]'} font-bold text-white uppercase tracking-widest`}>VS</span>
                    </div>
                  </div>

                  <div className="text-center space-y-4 flex-1">
                    <div className={`${isCompact ? 'w-16 h-16 rounded-2xl' : 'w-24 h-24 rounded-[2rem]'} mx-auto overflow-hidden border border-slate-100 shadow-sm bg-white flex items-center justify-center p-4 transition-all group-hover:scale-110 group-hover:rotate-3 duration-700`}>
                      <img 
                        src={`https://www.google.com/s2/favicons?domain=${getHostname(battle.toolB?.link)}&sz=128`} 
                        className="w-full h-full object-contain grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700" 
                        alt={battle.toolB?.name} 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <p className={`${isCompact ? 'text-xs' : 'text-xl'} font-display font-bold text-slate-900 tracking-tight uppercase italic`}>{battle.toolB?.name}</p>
                  </div>
                </div>

                <div className={`${isCompact ? 'space-y-6 mb-10' : 'space-y-8 mb-16'}`}>
                  {battle.metrics.map(metric => (
                    <div key={metric.label} className="space-y-3">
                      <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
                        <span className="text-slate-600 font-bold">{metric.valA}%</span>
                        <span className="text-slate-300">{metric.label}</span>
                        <span className="text-slate-600 font-bold">{metric.valB}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden flex gap-1 p-0.5">
                        <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(79,70,229,0.3)]" style={{ width: `${(metric.valA / (metric.valA + metric.valB)) * 100}%` }} />
                        <div className="h-full bg-slate-800 rounded-full transition-all duration-1000" style={{ width: `${(metric.valB / (metric.valA + metric.valB)) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className={`${isCompact ? 'p-6' : 'p-8'} rounded-3xl bg-white border border-slate-100 shadow-sm space-y-4`}>
                   <div className="flex items-center gap-3">
                     <Sparkles className="w-4 h-4 text-emerald-500" />
                     <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Neural Verdict Synthesis</span>
                   </div>
                   <p className={`${isCompact ? 'text-sm' : 'text-[15px]'} text-slate-600 font-medium tracking-tight mb-6 leading-relaxed italic`}>
                     Winner: <span className="text-indigo-600 font-bold">{battle.winner}</span>
                   </p>
                   {!isCompact && (
                     <div className="flex gap-4">
                       <Link to={`/tool/${battle.toolA?.id}`} className="flex-1 bg-slate-50 hover:bg-white text-slate-900 py-4 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all text-center border border-slate-100 shadow-sm active:scale-95">Analyze {battle.toolA?.name}</Link>
                       <Link to={`/tool/${battle.toolB?.id}`} className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all text-center border border-slate-950 shadow-xl shadow-black/10 active:scale-95">Analyze {battle.toolB?.name}</Link>
                     </div>
                   )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
