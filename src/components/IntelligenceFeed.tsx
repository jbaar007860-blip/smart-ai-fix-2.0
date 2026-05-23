import React from 'react';
import { motion } from 'motion/react';
import { Radio, ListRestart, Zap, ShieldCheck } from 'lucide-react';

const NEWS_FEED = [
  { 
    title: "AGI Progress Report", 
    desc: "Neural scaling laws confirm logarithmic gains in multi-modal reasoning metrics.", 
    status: "OPTIMIZING",
    type: "Tech"
  },
  { 
    title: "OpenAI Search Engine", 
    desc: "SearchGPT prototype merges real-time web access with conversational AI context.", 
    status: "DEPLOYED",
    type: "Market"
  },
  { 
    title: "NVIDIA H200 Clusters", 
    desc: "New data center clusters achieving 1.4x better power efficiency for inference tasks.", 
    status: "ANALYZING",
    type: "Hardware"
  }
];

export default function IntelligenceFeed() {
  return (
    <div className="w-full mb-16">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <Radio className="w-5 h-5 text-indigo-600 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Intelligence Nexus</h2>
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-bold">Real-time Global Vector Monitoring</p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-slate-300">
          <span className="text-[10px] font-bold uppercase tracking-widest leading-none bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">Reputation: 98.4%</span>
          <ListRestart className="w-4 h-4 hover:rotate-180 transition-transform cursor-pointer text-slate-300 hover:text-slate-900 duration-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {NEWS_FEED.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group relative bg-white border border-slate-100 rounded-2xl p-6 hover:border-indigo-600/20 shadow-xl shadow-indigo-500/5 transition-all overflow-hidden"
          >
            {/* Status Badge */}
            <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-100">
              <div className={`w-1.5 h-1.5 rounded-full ${
                item.status === 'DEPLOYED' ? 'bg-emerald-500' : 
                item.status === 'OPTIMIZING' ? 'bg-indigo-600' : 'bg-amber-500'
              } animate-pulse`} />
              <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">{item.status}</span>
            </div>

            <div className="flex flex-col h-full">
              <span className="text-[10px] font-bold text-indigo-600 mb-3 uppercase tracking-widest">{item.type}</span>
              <h3 className="text-lg font-display font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors tracking-tight leading-snug">{item.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed font-medium line-clamp-2 tracking-tight">
                {item.desc}
              </p>
              
              <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-emerald-500" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Protocol Priority: Alpha</span>
                </div>
                <ShieldCheck className="w-4 h-4 text-slate-200" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
