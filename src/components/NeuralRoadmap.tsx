import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Map as MapIcon, 
  CheckCircle2, 
  ArrowRight, 
  BookOpen, 
  Terminal, 
  Palette, 
  PieChart,
  Navigation
} from 'lucide-react';

const roadmaps = [
  {
    id: 'creator',
    title: 'Content Creator Path',
    icon: Palette,
    color: 'emerald',
    steps: [
      { id: 1, title: 'Generative Art Mastery', tool: 'Midjourney', time: '1 Week' },
      { id: 2, title: 'AI Copywriting Ops', tool: 'ChatGPT & Jasper', time: '2 Weeks' },
      { id: 3, title: 'Neural Video Synthesis', tool: 'HeyGen & Sora', time: '3 Weeks' },
      { id: 4, title: 'Neural Brand Deployment', tool: 'SmartAIFix Tools', time: 'Ongoing' },
    ]
  },
  {
    id: 'developer',
    title: 'AI Native Developer',
    icon: Terminal,
    color: 'indigo',
    steps: [
      { id: 1, title: 'LLM Prompt Engineering', tool: 'Anthropic Claude', time: '10 Days' },
      { id: 2, title: 'AI-First Coding Sync', tool: 'Cursor & Copilot', time: '2 Weeks' },
      { id: 3, title: 'Agentic Workflows', tool: 'LangChain / AutoGPT', time: '4 Weeks' },
      { id: 4, title: 'Deployment & Scaling', tool: 'Vercel / Replicate', time: 'Ongoing' },
    ]
  },
  {
    id: 'entrepreneur',
    title: 'AI Business Strategist',
    icon: PieChart,
    color: 'amber',
    steps: [
      { id: 1, title: 'AI Feasibility Audit', tool: 'Custom Oracle', time: '1 Week' },
      { id: 2, title: 'Automated CRM Sync', tool: 'Zendesk AI', time: '2 Weeks' },
      { id: 3, title: 'Neural Market Analysis', tool: 'Perplexity & Scite', time: '3 Weeks' },
      { id: 4, title: 'Executive Data Science', tool: 'Akkio & DataRobot', time: 'Ongoing' },
    ]
  }
];

export default function NeuralRoadmap({ isCompact = false }: { isCompact?: boolean }) {
  const [activeTab, setActiveTab] = React.useState(roadmaps[0].id);

  return (
    <section className={`${isCompact ? 'py-8' : 'py-32'} relative overflow-hidden bg-[#020617] h-full overflow-y-auto custom-scrollbar`}>
      {/* Blueprint Grid Lines - Conditional opacity */}
      {!isCompact && (
        <>
          <div className="absolute inset-x-0 top-0 h-px bg-white/5" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/5" />
          <div className="absolute inset-y-0 left-0 w-px bg-white/5" />
          <div className="absolute inset-y-0 right-0 w-px bg-white/5" />
        </>
      )}

      <div className={`${isCompact ? 'max-w-full' : 'max-w-7xl'} mx-auto px-6 relative z-10`}>
        <div className={`flex flex-col ${isCompact ? 'mb-10' : 'md:flex-row justify-between items-end mb-24'} gap-8`}>
          <div className="space-y-4">
            {!isCompact && (
              <div className="badge-premium">
                <Navigation className="w-3.5 h-3.5" />
                <span>Architectural Guidance</span>
              </div>
            )}
            <h2 className={`${isCompact ? 'text-2xl' : 'text-5xl md:text-7xl'} font-light text-white tracking-tighter font-serif italic leading-tight`}>
              Initialize Your <br />
              <span className="text-gradient">Neural Evolution.</span>
            </h2>
            {!isCompact && (
              <p className="text-slate-500 max-w-xl font-medium text-lg italic opacity-80 leading-relaxed">
                Step-by-step architectural blueprints designed to take you from legacy systems to full neural mastery.
              </p>
            )}
          </div>

          <div className={`flex p-1.5 ${isCompact ? 'bg-slate-900/50' : 'bg-slate-950'} border border-white/10 rounded-2xl shadow-xl glass-card backdrop-blur-xl overflow-x-auto no-scrollbar`}>
            {roadmaps.map(roadmap => (
              <button
                key={roadmap.id}
                onClick={() => setActiveTab(roadmap.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all duration-500 ${
                  activeTab === roadmap.id 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 font-black italic' 
                    : 'text-slate-600 hover:text-white'
                }`}
              >
                <roadmap.icon className={`w-3.5 h-3.5 ${activeTab === roadmap.id ? 'animate-pulse text-white' : 'text-slate-700'}`} />
                <span>{roadmap.title.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${isCompact ? 'gap-4 md:grid-cols-2' : 'lg:grid-cols-4 gap-8'}`}>
          <AnimatePresence mode="wait">
            {roadmaps.find(r => r.id === activeTab)?.steps.map((step, i) => (
              <motion.div
                key={`${activeTab}-${step.id}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ delay: i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className={`relative group ${isCompact ? 'p-6 rounded-2xl' : 'p-10 rounded-[3rem]'} glass-card glass-card-hover ${isCompact ? 'min-h-[220px]' : 'min-h-[320px]'} flex flex-col justify-between`}
              >
                <div className={`absolute ${isCompact ? 'top-4 right-6 text-[40px]' : 'top-8 right-8 text-[60px]'} font-black text-white/[0.02] select-none font-mono italic group-hover:text-emerald-500/[0.05] transition-colors`}>
                    {String(step.id).padStart(2, '0')}
                </div>

                <div className="space-y-4">
                  <div className={`${isCompact ? 'w-8 h-8' : 'w-12 h-12'} rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-xs font-black text-emerald-400 group-hover:bg-emerald-500/20 transition-all`}>
                    <CheckCircle2 className={`${isCompact ? 'w-4 h-4' : 'w-5 h-5'}`} />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className={`${isCompact ? 'text-lg' : 'text-2xl'} font-light text-white font-serif italic group-hover:text-emerald-400 transition-colors leading-tight`}>{step.title}</h4>
                    <div className="flex items-center gap-3">
                       <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-2 italic">
                        <Terminal className="w-2.5 h-2.5 text-emerald-500/30" /> {step.tool}
                      </p>
                    </div>
                  </div>
                </div>

                <div className={`${isCompact ? 'mt-6' : 'mt-12'} space-y-3`}>
                  <div className="flex justify-between items-end border-b border-white/5 pb-1.5">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-700 font-mono italic">Sync</span>
                    <span className="text-[9px] font-black uppercase text-emerald-500/60 italic">{step.time}</span>
                  </div>
                  <div className="h-0.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.5, delay: i * 0.1 }}
                      className="h-full bg-emerald-500/30"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {!isCompact && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="mt-24 p-12 glass-card rounded-[4rem] border-indigo-500/10 bg-gradient-to-br from-indigo-500/[0.03] to-transparent flex flex-col lg:flex-row justify-between items-center gap-12 group"
          >
            <div className="flex items-center gap-8">
              <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:scale-105 transition-transform duration-700">
                <div className="w-16 h-16 rounded-[2rem] bg-indigo-500 flex items-center justify-center shadow-2xl shadow-indigo-500/30">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-light text-white font-serif italic">Begin Certification Deployment</h3>
                <p className="text-slate-500 font-medium italic opacity-80">Earn your validated Neural Architect credentials after successfully completing this path.</p>
              </div>
            </div>
            <button className="button-premium !h-20 !px-12">
              Initalize Deployment <BookOpen className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
