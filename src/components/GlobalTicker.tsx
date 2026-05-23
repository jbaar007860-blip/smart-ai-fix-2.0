import React from 'react';
import { motion } from 'motion/react';
import { Zap, Shield, Sparkles, Globe, Cpu, Activity, Wifi, Database } from 'lucide-react';

const TICKER_ITEMS = [
  { icon: Zap, text: "ENCRYPTION ACTIVE: PROTOCOL 7G-2" },
  { icon: Shield, text: "MATRIX SECURITY: 100% RELIABILITY" },
  { icon: Sparkles, text: "NEW NODE SYNTHESIZED: CLAUDE 3.5 SONNET" },
  { icon: Globe, text: "NEURAL NETWORK REACH: 142 COUNTRIES" },
  { icon: Cpu, text: "CORE LOAD: 14.2%" },
  { icon: Database, text: "DB SYNC: 504,231 CLUSTER NODES" },
  { icon: Wifi, text: "LATENCY: 12ms GLOBAL AVERAGE" },
];

export default function GlobalTicker() {
  const [time, setTime] = React.useState(new Date().toLocaleTimeString());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 w-full h-11 bg-white/95 backdrop-blur-3xl border-t border-slate-200 flex items-center overflow-hidden z-[100] select-none shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
      {/* Live Status Indicator */}
      <div className="flex h-full items-center px-6 bg-slate-50 border-r border-slate-200 gap-4 shrink-0 relative z-20">
        <div className="relative flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
          <div className="absolute w-4 h-4 rounded-full border border-indigo-600/30 animate-ping" />
        </div>
        <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em] italic whitespace-nowrap">Live Nexus Feed</span>
      </div>

      {/* System Time */}
      <div className="hidden md:flex h-full items-center px-6 border-r border-slate-200 gap-3 shrink-0 bg-white relative z-20">
        <Activity className="w-3 h-3 text-indigo-400" />
        <span className="text-[10px] font-mono font-bold text-slate-500 tracking-widest">{time}</span>
      </div>
      
      {/* Marquee Content */}
      <div className="flex-1 relative flex items-center overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white to-transparent z-10" />
        
        <div className="flex animate-matrix-ticker space-x-0 items-center">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <div key={i} className="flex items-center gap-4 px-12 border-r border-slate-100 group transition-colors">
               <div className="relative">
                  <item.icon className="w-3 h-3 text-indigo-500 group-hover:scale-125 transition-transform duration-500" />
               </div>
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] font-mono italic group-hover:text-indigo-600 transition-colors duration-500">
                  {item.text}
               </span>
            </div>
          ))}
        </div>
      </div>

      {/* System Stats */}
      <div className="hidden lg:flex h-full items-center px-8 bg-slate-50 border-l border-slate-200 gap-8 shrink-0 relative z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Nodes Online: 12.4k</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Sync: 99.98%</span>
        </div>
      </div>
    </div>
  );
}
