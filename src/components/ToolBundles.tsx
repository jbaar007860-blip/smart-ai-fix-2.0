import React from 'react';
import { motion } from 'motion/react';
import { 
  Package, 
  ArrowRight, 
  Zap, 
  Layers, 
  Cpu, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  Boxes
} from 'lucide-react';
import { tools } from '../data/tools';
import { Link } from 'react-router-dom';

const bundles = [
  {
    id: 'creator-pack',
    name: 'The Ultimate Creator Stack',
    tag: 'Popular',
    description: 'Perfect for YouTubers, Designers, and Digital Artists.',
    toolIds: ['1', '2', '5', '13'], // ChatGPT, Midjourney, HeyGen, Suno
    color: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'dev-pack',
    name: 'Neural Developer Arsenal',
    tag: 'Expert',
    description: 'The definitive stack for building AI-native applications.',
    toolIds: ['3', '4', '15', '21'], // Claude, Cursor, Phind, GitHub Copilot
    color: 'from-indigo-500 to-blue-600'
  },
  {
    id: 'saas-pack',
    name: 'AI Business Hub',
    tag: 'Enterprise',
    description: 'Automate operations, marketing, and legal with relative ease.',
    toolIds: ['12', '24', '30', '31'], // AdCreative, Otter, Harvey, Zendesk
    color: 'from-amber-500 to-orange-600'
  }
];

export default function ToolBundles() {
  return (
    <section className="py-32 relative overflow-hidden bg-white">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500/5 rounded-full blur-[200px] opacity-30 select-none pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 bg-slate-50 text-indigo-600 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border border-slate-100 shadow-sm">
              <Boxes className="w-4 h-4" />
              <span>Cerebral Clusters</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-display font-bold text-slate-900 tracking-tight leading-none uppercase italic">
              Architectural <span className="text-indigo-600">Stacks.</span>
            </h2>
            <p className="text-slate-500 max-w-xl font-medium text-lg leading-relaxed tracking-tight">
              Pre-synchronized clusters of elite nodes engineered for specific high-performance mission outcomes.
            </p>
          </div>
          <Link to="/directory" className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-all group active:scale-95">
            Browse All Repository Stacks <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {bundles.map((bundle, i) => (
            <motion.div
              key={bundle.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group h-full"
            >
              <div className="bg-slate-50 border border-slate-100 rounded-[3rem] p-10 flex flex-col h-full hover:border-indigo-600/20 shadow-xl shadow-indigo-500/5 transition-all duration-500">
                <div className="flex justify-between items-start mb-12">
                  <div className={`w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm text-indigo-600`}>
                    <Layers className="w-7 h-7" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 px-5 py-2.5 bg-white border border-slate-100 rounded-full shadow-sm">
                    {bundle.tag}
                  </span>
                </div>

                <div className="flex-grow">
                  <h3 className="text-3xl font-display font-bold text-slate-900 mb-4 tracking-tight leading-tight uppercase italic">{bundle.name}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium mb-12 tracking-tight">
                    {bundle.description}
                  </p>

                  <div className="space-y-6 mb-12">
                    <div className="flex items-center gap-3">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.4em]">Node Integration</span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3">
                      {bundle.toolIds.map(id => {
                        const tool = tools.find(t => t.id === id);
                        return (
                          <Link 
                            key={id} 
                            to={`/tool/${id}`}
                            className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 hover:border-indigo-600/20 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all group/node"
                          >
                            <div className="w-11 h-11 rounded-xl bg-slate-50 p-1 border border-slate-100 overflow-hidden grayscale-[0.8] group-hover/node:grayscale-0 transition-all duration-700">
                              <img src={tool?.image} className="w-full h-full object-cover rounded-lg" alt={tool?.name} referrerPolicy="no-referrer" />
                            </div>
                            <span className="text-[12px] font-bold text-slate-500 group-hover/node:text-indigo-600 transition-colors uppercase tracking-tight">{tool?.name}</span>
                            <div className="ml-auto w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center opacity-0 group-hover/node:opacity-100 transition-all">
                              <ChevronRight className="w-4 h-4 text-indigo-600" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <button className="w-full bg-slate-900 text-white py-6 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-black/10 active:scale-95">
                  Initialize Environment <Zap className="w-4 h-4 ml-2 inline-block" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
