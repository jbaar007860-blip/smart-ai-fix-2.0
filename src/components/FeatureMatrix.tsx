import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Dna, 
  Sword, 
  Map, 
  Terminal, 
  Activity,
  ArrowRight,
  TrendingUp,
  Search,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import NeuralProblemSolver from './NeuralProblemSolver';
import ComparisonBattles from './ComparisonBattles';
import AIToolOfTheDay from './AIToolOfTheDay';
import NeuralRoadmap from './NeuralRoadmap';
import NeuralStats from './NeuralStats';

const FEATURES = [
  { id: 'stats', name: 'Neural Pulse', icon: Activity, component: NeuralStats, description: 'Live database tracking' },
  { id: 'daily', name: 'Oracle Pick', icon: Zap, component: AIToolOfTheDay, description: 'Daily featured tool' },
  { id: 'battles', name: 'Conflict Engine', icon: Sword, component: ComparisonBattles, description: 'Tool vs Tool analysis' },
  { id: 'solver', name: 'Logic Forge', icon: Dna, component: NeuralProblemSolver, description: 'Direct problem matching' },
  { id: 'roadmap', name: 'Vector Path', icon: Map, component: NeuralRoadmap, description: 'Planned evolution' }
];

export default function FeatureMatrix() {
  const [activeTab, setActiveTab] = React.useState('stats');

  const ActiveComponent = FEATURES.find(f => f.id === activeTab)?.component || NeuralStats;

  return (
    <section className="py-20 bg-[#020617] border-t border-white/5 relative overflow-hidden" id="features">
       <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent" />
       
       <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Feature Selector Sidebar - Compact & Technical */}
            <div className="lg:w-80 flex-shrink-0 space-y-6">
               <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                    <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-700 italic font-mono">Advanced Modules</h2>
                  </div>
                  <h3 className="text-2xl font-light text-white font-serif italic tracking-tight italic">Technical Matrix.</h3>
               </div>

               <div className="grid grid-cols-1 gap-2">
                  {FEATURES.map((feature) => (
                    <button
                      key={feature.id}
                      onClick={() => setActiveTab(feature.id)}
                      className={`group flex items-center gap-4 p-4 rounded-xl border transition-all text-left relative overflow-hidden ${
                        activeTab === feature.id 
                          ? 'bg-emerald-500/5 border-emerald-500/20 shadow-lg shadow-emerald-500/10' 
                          : 'bg-white/[0.01] border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className={`p-2 rounded-lg transition-all ${
                        activeTab === feature.id ? 'bg-emerald-500 text-white' : 'bg-white/5 text-slate-600'
                      }`}>
                        <feature.icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
                          activeTab === feature.id ? 'text-emerald-400' : 'text-slate-500'
                        }`}>
                          {feature.name}
                        </div>
                        <div className="text-[9px] text-slate-800 font-mono italic mt-0.5">{feature.description}</div>
                      </div>
                      {activeTab === feature.id && (
                        <motion.div 
                          layoutId="activeFeature"
                          className="absolute right-4"
                        >
                          <ChevronRight className="w-3 h-3 text-emerald-500" />
                        </motion.div>
                      )}
                    </button>
                  ))}
               </div>

               <div className="glass-card p-6 rounded-2xl border-white/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-slate-700" />
                    <span className="text-[9px] font-black tracking-widest text-slate-800 uppercase italic">System Context</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-slate-600 italic font-medium">
                    Integrated neural modules designed to accelerate tool discovery through advanced logical synthesis.
                  </p>
               </div>
            </div>

            {/* Viewport - The Content Area */}
            <div className="flex-1 glass-card rounded-[2.5rem] border-white/5 overflow-hidden relative min-h-[600px]">
               <div className="absolute inset-0 bg-mesh opacity-30 pointer-events-none" />
               <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, scale: 0.98, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.98, x: -20 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full"
                  >
                     {/* We wrap the components with smaller padding and smaller titles internally if possible, 
                         but for now we just show them in this container */}
                     <div className="h-full overflow-y-auto custom-scrollbar">
                        <ActiveComponent isCompact={true} />
                     </div>
                  </motion.div>
               </AnimatePresence>
            </div>
          </div>
       </div>
    </section>
  );
}

function ChevronRight(props: any) {
  return (
    <svg 
      {...props} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
