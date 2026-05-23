import React from 'react';
import { motion } from 'motion/react';
import { 
  PenTool, 
  Palette, 
  Code2, 
  Video, 
  Music, 
  Search as SearchIcon, 
  BarChart3, 
  Terminal,
  ChevronRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  { id: 'writers', name: 'Synthesized Writing', icon: PenTool, description: 'Copywriting, blogging, and text refinement systems.', color: 'emerald' },
  { id: 'designers', name: 'Generative Visuals', icon: Palette, description: 'Generative art, UI modeling, and photorealism engines.', color: 'indigo' },
  { id: 'developers', name: 'Code Engineering', icon: Code2, description: 'AI-first coding, architectural audits, and autocomplete.', color: 'rose' },
  { id: 'video', name: 'Motion Synthesis', icon: Video, description: 'Avatar generation, cinematic physics, and lip-syncing.', color: 'amber' },
  { id: 'audio', name: 'Acoustic Intelligence', icon: Music, description: 'Neural voice cloning and industrial music production.', color: 'teal' },
  { id: 'research', name: 'Cognitive Research', icon: SearchIcon, description: 'Scientific search and cited knowledge extraction.', color: 'blue' },
  { id: 'marketing', name: 'Growth Analytics', icon: BarChart3, description: 'Growth vectors and AI-driven conversion optimization.', color: 'fuchsia' },
  { id: 'productivity', name: 'Workflow Automation', icon: Terminal, description: 'Workflow automation and neural task prioritization.', color: 'slate' },
];

export default function CategoryNavigator() {
  return (
    <section className="py-20 relative overflow-hidden bg-surface-0" id="categories">
      {/* Dynamic Background Noise */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")' }} />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row justify-between items-end mb-24 gap-8">
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="badge-premium"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Discovery Protocol</span>
            </motion.div>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight leading-[1.1]">
              Explore the <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Neural Frontier.</span>
            </h2>
            <p className="text-slate-400 max-w-xl font-medium text-lg leading-relaxed tracking-tight">
              Navigate specialized sectors engineered for high-performance architectural outcomes.
            </p>
          </div>
          <div className="text-right hidden lg:block">
            <div className="text-[120px] font-black text-white/[0.02] leading-none select-none italic font-serif">
                08
            </div>
            <p className="text-[10px] font-black text-slate-800 uppercase tracking-[0.5em] mt-[-20px] mr-4">Active Sectors</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/5 border border-white/5 rounded-[3.5rem] overflow-hidden group/container">
          {categories.map((cat, i) => (
            <Link 
              key={cat.id}
              to={`/directory?category=${cat.id === 'writers' ? 'Writers' : cat.id === 'designers' ? 'Designers' : cat.id.charAt(0).toUpperCase() + cat.id.slice(1)}`}
              className="group relative bg-surface-1 p-10 flex flex-col justify-between transition-all duration-1000 hover:bg-white/[0.03] min-h-[360px]"
            >
              <div className="space-y-10 relative z-10">
                <div className="flex justify-between items-start">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white/[0.02] border border-white/5 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 group-hover:border-emerald-500/30 shadow-2xl">
                    <cat.icon className="w-8 h-8 text-slate-600 group-hover:text-emerald-400 transition-colors duration-500" />
                  </div>
                  <span className="text-[10px] font-black text-slate-800 group-hover:text-slate-600 transition-colors tracking-tighter italic font-mono">
                    NODE_{String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <h3 className="text-2xl font-display font-bold text-white tracking-tight group-hover:text-indigo-400 transition-colors duration-500 leading-tight italic">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity duration-700 max-w-[200px]">
                    {cat.description}
                  </p>
                </div>
              </div>

              <div className="mt-12 flex items-center justify-between relative z-10">
                <div className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-700 group-hover:text-emerald-500 transition-all duration-500 flex items-center gap-3">
                   Initialize Explore <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-white/5 group-hover:bg-emerald-500 transition-all duration-700 shadow-[0_0_20px_rgba(16,185,129,0)] group-hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
              </div>

              {/* Hover Grain Mask */}
              <div className="absolute inset-0 bg-emerald-500/0 group-hover:bg-emerald-500/[0.01] transition-all duration-1000" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
