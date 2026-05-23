import React, { useState, useEffect } from 'react';
import { motion, animate } from 'motion/react';
import { Shield, Zap, Globe, Cpu, Users, Award, ShieldCheck } from 'lucide-react';

function Counter({ value, suffix }: { value: string, suffix: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = parseFloat(value.replace(/[^0-9.]/g, ''));
  const hasDecimal = value.includes('.');

  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      onViewportEnter={() => {
        animate(0, numericValue, {
          duration: 2,
          ease: "easeOut",
          onUpdate: (latestValue) => setDisplayValue(latestValue)
        });
      }}
      viewport={{ once: true }}
    >
      {displayValue.toLocaleString(undefined, { 
        minimumFractionDigits: hasDecimal ? 1 : 0,
        maximumFractionDigits: hasDecimal ? 1 : 0 
      })}
    </motion.span>
  );
}

const stats = [
  { label: 'Global AI Nodes', value: '524.8', suffix: 'K', icon: Cpu, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Neural Indexing', value: '100', suffix: '%', icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Verified Protocols', value: '100', suffix: '%', icon: ShieldCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Active Syncs', value: '12.4', suffix: 'M', icon: Users, color: 'text-rose-600', bg: 'bg-rose-50' },
];

export default function NeuralStats() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 lg:mb-40">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.8 }}
          viewport={{ once: true }}
          className="bg-white/90 backdrop-blur-3xl p-10 rounded-[3rem] border border-slate-200 relative overflow-hidden group hover:border-indigo-500/30 shadow-2xl shadow-indigo-500/5 transition-all duration-700"
        >
          <div className="flex items-center justify-between mb-12 relative z-10">
            <div className={`p-4 rounded-2xl bg-white border border-slate-100 ${stat.color} shadow-xl group-hover:bg-indigo-600 group-hover:text-white group-hover:scale-110 transition-all duration-1000 group-hover:rotate-6`}>
              <stat.icon className="w-8 h-8" />
            </div>
            <div className="flex items-center gap-2.5 bg-slate-100 px-4 py-2 rounded-full border border-slate-200 shadow-inner">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_#10b981]" />
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 italic">SYNC</span>
            </div>
          </div>
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-baseline gap-3">
              <span className="text-6xl md:text-7xl font-display font-black text-slate-900 tracking-tighter leading-none italic uppercase perspective-1000">
                <Counter value={stat.value} suffix={stat.suffix} />
              </span>
              <span className={`text-3xl font-display font-black ${stat.color} leading-none italic opacity-80`}>
                {stat.suffix}
              </span>
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 mt-8 group-hover:text-indigo-600 transition-colors italic leading-none">
              / {stat.label}
            </p>
          </div>

          {/* Neural Lines Decor */}
          <div className="absolute inset-x-0 bottom-0 h-40 opacity-[0.05] pointer-events-none -z-10 bg-[linear-gradient(transparent,rgba(99,102,241,0.2))] translate-y-20 group-hover:translate-y-0 transition-transform duration-1000" />
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/[0.02] blur-[60px] rounded-full" />
        </motion.div>
      ))}
    </div>
  );
}
