import React from 'react';
import { motion } from 'motion/react';
import { Zap, ArrowRight, Sparkles, Code, Video, Megaphone, Palette } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const WORKFLOWS = [
  {
    id: 'content-creator',
    title: 'Instant Content Engine',
    description: 'Transform a single idea into a full YouTube automation package.',
    icon: <Video className="w-5 h-5" />,
    steps: ['Gemini (Scripting)', 'Midjourney (Visuals)', 'Runway (Animation)', 'ElevenLabs (Voice)'],
    color: 'emerald'
  },
  {
    id: 'saas-builder',
    title: 'MVP Rapid Architect',
    description: 'Go from concept to functional prototype in hours, not weeks.',
    icon: <Code className="w-5 h-5" />,
    steps: ['Cursor (Logic)', 'v0.dev (UI/UX)', 'Firebase (Database)', 'Tailwind (Styling)'],
    color: 'indigo'
  },
  {
    id: 'marketing-pro',
    title: 'Global Ad Campaign',
    description: 'Scale your marketing efforts with multi-lingual AI assets.',
    icon: <Megaphone className="w-5 h-5" />,
    steps: ['Jasper (Copy)', 'Canva AI (Graphics)', 'HeyGen (Avatars)', 'Metadata AI (Sync)'],
    color: 'amber'
  }
];

export default function NeuralWorkflows() {
  const { t } = useLanguage();

  return (
    <section className="py-32 relative overflow-hidden bg-white" id="workflows">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-slate-50 text-indigo-600 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.4em] border border-slate-200/50 mb-8 shadow-sm">
              <Zap className="w-4 h-4" />
              <span>Technical Synthesis</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-display font-extrabold text-slate-900 tracking-tighter leading-[0.9] uppercase italic drop-shadow-sm">
              Neural <span className="text-indigo-600 block">Workflows.</span>
            </h2>
            <p className="text-slate-500 text-lg mt-8 font-medium max-w-md leading-relaxed tracking-tight border-l-2 border-slate-100 pl-6">
              Sequenced elite nodes curated for mission-critical objectives. Automated protocols for maximum operational impact.
            </p>
          </div>
          <button className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-400 hover:text-slate-900 transition-all flex items-center gap-4 group active:scale-95 bg-slate-50 px-8 py-5 rounded-2xl border border-slate-200/50 hover:bg-white hover:shadow-xl hover:shadow-slate-900/[0.02]">
            Explore All Protocols <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {WORKFLOWS.map((workflow, idx) => (
            <motion.div
              key={workflow.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              <div className="relative bg-white border border-slate-200/40 p-10 rounded-[3rem] h-full flex flex-col hover:border-indigo-600/20 shadow-2xl shadow-slate-900/[0.02] hover:shadow-slate-900/[0.05] transition-all duration-700">
                <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 border border-slate-200/50 flex items-center justify-center text-indigo-600 mb-10 group-hover:bg-white group-hover:scale-110 shadow-sm transition-all duration-700">
                  {workflow.icon}
                </div>
                
                <h3 className="text-2xl font-display font-bold text-slate-900 mb-4 tracking-tight uppercase italic drop-shadow-sm">{workflow.title}</h3>
                <p className="text-slate-400 text-[13px] mb-12 leading-relaxed font-medium tracking-tight">
                  {workflow.description}
                </p>

                <div className="mt-auto space-y-4 bg-slate-50/50 p-8 rounded-[2rem] border border-slate-200/40 shadow-inner">
                  <div className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" /> Vector Path Mapping
                  </div>
                  {workflow.steps.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-5">
                      <div className="w-6 h-6 rounded-lg bg-white border border-slate-200/60 flex items-center justify-center text-[10px] font-mono font-bold text-slate-400 shadow-sm">
                        {sIdx + 1}
                      </div>
                      <div className="text-[11px] font-bold text-slate-900 tracking-[0.05em] uppercase">{step}</div>
                      {sIdx < workflow.steps.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-slate-200 ml-auto" />
                      )}
                    </div>
                  ))}
                </div>

                <button className="mt-12 w-full py-5 rounded-2xl bg-slate-900 border border-slate-800 text-[10px] font-bold uppercase tracking-[0.4rem] text-white hover:bg-indigo-600 hover:border-indigo-500 transition-all duration-700 shadow-2xl shadow-slate-900/10 active:scale-[0.98]">
                  Execute
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
