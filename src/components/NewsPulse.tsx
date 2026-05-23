import React from 'react';
import { motion } from 'motion/react';
import { Radio, Zap, Sparkles } from 'lucide-react';

const news = [
  "OpenAI's o1 model achieves 99% reasoning accuracy in complex architectural audits.",
  "Midjourney releases 'Neural Depth' for 4D volumetric design integration.",
  "Claude 3.7 leaked specs suggest 1-million token near-instant reasoning.",
  "Sora 2.0 now capable of rendering 120fps cinematic physics in real-time.",
  "SmartAIFix indexes 500+ new verified neural tools this week.",
  "ElevenLabs introduces 'Spirit' voice engine with near-human emotional subtext.",
];

export default function NewsPulse() {
  return (
    <div className="w-full bg-slate-950/80 backdrop-blur-xl border-b border-white/5 py-1.5 overflow-hidden relative z-50">
      <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
      <div className="max-w-7xl mx-auto px-6 flex items-center relative z-10">
        <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 mr-8 flex-shrink-0 backdrop-blur-sm">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
          </div>
          <span className="text-[8px] font-black text-emerald-400 uppercase tracking-[0.2em] whitespace-nowrap">Neural Pulse</span>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ 
              duration: 25, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="flex items-center gap-16 whitespace-nowrap"
          >
            {[...news, ...news].map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-[10px] font-medium text-slate-400 tracking-wide">{item}</span>
                <Sparkles className="w-2.5 h-2.5 text-emerald-500/30" />
              </div>
            ))}
          </motion.div>
        </div>

        <div className="hidden lg:flex items-center gap-6 ml-8 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-amber-500" />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Global Latency: 12ms</span>
          </div>
          <div className="h-4 w-px bg-white/5" />
          <div className="flex items-center gap-2">
            <Radio className="w-3 h-3 text-indigo-400" />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Sync: 100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
