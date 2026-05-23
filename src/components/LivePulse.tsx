import React from 'react';
import { motion } from 'motion/react';
import { Activity, Globe, TrendingUp, Users } from 'lucide-react';

const PULSE_DATA = [
  "New Node: Sora 2.0 deployed in Tokyo region",
  "Neural Sync: 14.2k active users on Oracle v2.4",
  "Trending: 'Midjourney v7' search volume +420%",
  "Directory Update: 12 new Verified Nodes added today",
  "Oracle Insight: Multi-modal workflows growing 3x faster than text",
  "Security: Global validation matrix integrity 99.98%"
];

export default function LivePulse() {
  return (
    <div className="h-10 bg-black border-b border-white/5 flex items-center overflow-hidden relative z-50">
      <div className="px-6 h-full flex items-center bg-black border-r border-white/5 gap-3 relative z-10">
        <div className="w-2 h-2 rounded-full bg-brand-gold animate-pulse shadow-[0_0_8px_rgba(212,175,55,0.5)]" />
        <Activity className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 whitespace-nowrap">Live Neural Pulse</span>
      </div>

      <div className="flex-grow relative flex items-center">
        <motion.div 
          animate={{ x: ["0%", "-100%"] }}
          transition={{ 
            repeat: Infinity, 
            duration: 40, 
            ease: "linear" 
          }}
          className="flex items-center gap-16 whitespace-nowrap px-8"
        >
          {/* Repeat twice for seamless loop */}
          {[...PULSE_DATA, ...PULSE_DATA].map((text, i) => (
            <div key={i} className="flex items-center gap-4 group cursor-default">
              <span className="text-[10px] font-bold text-slate-400 group-hover:text-brand-gold transition-colors uppercase tracking-wider">{text}</span>
              <div className="w-1 h-1 rounded-full bg-white/10" />
            </div>
          ))}
        </motion.div>

        {/* Fade edges */}
        <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-black to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-black to-transparent z-10" />
      </div>

      <div className="hidden lg:flex items-center h-full px-6 bg-black border-l border-white/5 gap-6">
        <div className="flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[10px] font-mono font-bold text-emerald-500 italic underline decoration-emerald-500/30 underline-offset-2">1,024 Nodes Online</span>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[10px] font-mono font-bold text-brand-gold italic">Global Sync Active</span>
        </div>
      </div>
    </div>
  );
}
