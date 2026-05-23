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
  Layers,
  Cpu,
  Monitor,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  { 
    id: 'designers', 
    name: 'Generative Visuals', 
    icon: Palette, 
    description: 'Generative art, UI modeling, and photorealism engines.', 
    color: 'from-indigo-500/20 to-purple-500/20',
    gridClass: 'md:col-span-2 md:row-span-2',
    accent: 'bg-indigo-500'
  },
  { 
    id: 'writers', 
    name: 'Neural Writing', 
    icon: PenTool, 
    description: 'Copywriting, blogging, and text systems.', 
    color: 'from-emerald-500/20 to-teal-500/20',
    gridClass: 'md:col-span-2 md:row-span-1',
    accent: 'bg-emerald-500'
  },
  { 
    id: 'developers', 
    name: 'Code Engineering', 
    icon: Code2, 
    description: 'AI-first coding and audits.', 
    color: 'from-rose-500/20 to-orange-500/20',
    gridClass: 'md:col-span-1 md:row-span-2',
    accent: 'bg-rose-500'
  },
  { 
    id: 'video', 
    name: 'Motion Synthesis', 
    icon: Video, 
    description: 'Avatar and cinematic physics.', 
    color: 'from-amber-500/20 to-yellow-500/20',
    gridClass: 'md:col-span-1 md:row-span-1',
    accent: 'bg-amber-500'
  },
  { 
    id: 'productivity', 
    name: 'Automation', 
    icon: Terminal, 
    description: 'Workflow and neural prioritization.', 
    color: 'from-slate-500/20 to-gray-500/20',
    gridClass: 'md:col-span-2 md:row-span-1',
    accent: 'bg-white'
  },
  { 
    id: 'audio', 
    name: 'Acoustic Intel', 
    icon: Music, 
    description: 'Voice cloning and music production.', 
    color: 'from-teal-500/20 to-cyan-500/20',
    gridClass: 'md:col-span-1 md:row-span-1',
    accent: 'bg-teal-500'
  },
  { 
    id: 'research', 
    name: 'Cognitive Research', 
    icon: SearchIcon, 
    description: 'Scientific search and extraction.', 
    color: 'from-blue-500/20 to-sky-500/20',
    gridClass: 'md:col-span-1 md:row-span-1',
    accent: 'bg-blue-500'
  }
];

export default function BentoCategories() {
  return (
    <section className="py-32 relative overflow-hidden bg-transparent" id="categories">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")' }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.03),transparent_80%)]" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row justify-between items-end mb-24 gap-8">
          <div className="space-y-6 text-left">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="inline-flex items-center space-x-3 bg-white text-indigo-600 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] border border-slate-200 shadow-xl backdrop-blur-md"
            >
              <Cpu className="w-4 h-4" />
              <span>Sector Analysis Matrix</span>
            </motion.div>
            <h2 className="text-5xl md:text-7xl font-display font-black text-slate-900 tracking-tighter leading-[0.8] uppercase italic perspective-1000">
              Master the <br />
              <span className="text-indigo-600 block hover:text-indigo-500 transition-colors duration-1000">Intelligent Grid.</span>
            </h2>
            <p className="text-slate-500 max-w-xl font-medium text-lg md:text-xl leading-relaxed tracking-tight border-l-2 border-slate-200 pl-8 italic">
              High-fidelity architectural sectors calibrated for professional neural outcome synthesis.
            </p>
          </div>
          <div className="text-right hidden lg:block pb-6">
             <div className="flex items-center gap-6 text-slate-800">
                <div className="h-px w-32 bg-white/5" />
                <span className="text-[10px] font-black uppercase tracking-[1em] text-slate-700">SYSTEM_MAP_v4.2</span>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-[250px] md:auto-rows-[220px]">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              viewport={{ once: true }}
              className={`${cat.gridClass} group relative h-full`}
            >
              <Link 
                to={`/category/${cat.id}`}
                className="block h-full w-full rounded-[3.5rem] bg-white border border-slate-200 p-8 md:p-12 relative overflow-hidden transition-all duration-700 hover:border-indigo-500/40 shadow-2xl shadow-indigo-500/5 backdrop-blur-sm"
              >
                {/* Interactive Glow Element */}
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/5 blur-[80px] rounded-full group-hover:bg-indigo-600/10 transition-all duration-1000" />
                
                <div className="relative z-10 h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className={`w-14 h-14 md:w-20 md:h-20 rounded-[2rem] bg-slate-50 text-indigo-600 border border-slate-100 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 shadow-xl group-hover:bg-indigo-600 group-hover:text-white`}>
                      <cat.icon className="w-6 h-6 md:w-9 md:h-9 transition-transform duration-500" />
                    </div>
                    <div className="flex items-center gap-3">
                       <span className="text-[9px] font-black text-slate-400 font-mono tracking-widest uppercase italic">{cat.id}</span>
                       <div className="w-2 h-2 rounded-full bg-indigo-600 opacity-20 group-hover:opacity-100 transition-all duration-700 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-2xl md:text-3xl font-display font-black text-slate-900 tracking-tighter group-hover:translate-x-2 transition-transform duration-700 uppercase italic leading-none">
                      {cat.name}
                    </h3>
                    <p className="text-[12px] md:text-[14px] text-slate-400 font-medium leading-relaxed opacity-60 group-hover:opacity-100 group-hover:text-slate-500 transition-all duration-700 max-w-[280px] tracking-tight italic">
                      {cat.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-4 group-hover:translate-y-0">
                    <div className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 flex items-center gap-4 italic">
                      Establish Protocol <ArrowRight className="w-4 h-4 group-hover:translate-x-3 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
