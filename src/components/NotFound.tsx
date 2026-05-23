import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Cpu, Sparkles } from 'lucide-react';
import { soundService } from '../services/soundService';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glitch Effects */}
      <div className="absolute inset-0 bg-slate-950 -z-10" />
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] animate-pulse [animation-delay:2s]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center relative z-10"
      >
        <div className="relative inline-block mb-8">
          <motion.div 
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.05, 0.95, 1]
            }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="w-24 h-24 bg-slate-900 rounded-[2rem] border border-white/10 flex items-center justify-center mx-auto shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-transparent" />
            <AlertCircle className="w-10 h-10 text-emerald-400 relative z-10" />
            
            {/* Neural Scanning Line */}
            <motion.div 
              animate={{ y: [-40, 100, -40] }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              className="absolute left-0 right-0 h-1 bg-emerald-500/40 blur-[4px]"
            />
          </motion.div>
          
          <Sparkles className="absolute -top-4 -right-4 w-8 h-8 text-emerald-500 animate-pulse" />
        </div>

        <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-4 italic">
          4<span className="text-emerald-500">0</span>4
        </h1>
        
        <div className="flex flex-col items-center gap-2 mb-12">
          <h2 className="text-xl font-bold text-white uppercase tracking-widest">Neural Link Severed</h2>
          <p className="text-slate-500 text-sm max-w-md font-medium">
            The requested protocol could not be located in the Global AI Index. 
            The neural matrix may have reorganized.
          </p>
        </div>

        <Link 
          to="/" 
          onClick={() => soundService.playSelect()}
          className="group relative inline-flex items-center gap-3 bg-white text-slate-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)] overflow-hidden"
        >
          <div className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          <ArrowLeft className="w-4 h-4 relative z-10 group-hover:text-white transition-colors" />
          <span className="relative z-10 group-hover:text-white transition-colors text-slate-900">Return to Matrix</span>
        </Link>

        {/* Technical Data Bits */}
        <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-20">
          <div className="text-left">
            <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1">Status Code</p>
            <p className="font-mono text-xs text-white">0x404_NOT_FOUND</p>
          </div>
          <div className="text-left">
            <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1">Latency</p>
            <p className="font-mono text-xs text-white">NaN_MS</p>
          </div>
          <div className="text-left">
            <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1">Neural Core</p>
            <p className="font-mono text-xs text-white">ORACLE_VER_2.4</p>
          </div>
          <div className="text-left">
            <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1">Sync Status</p>
            <p className="font-mono text-xs text-white">OFFLINE</p>
          </div>
        </div>
      </motion.div>

      {/* Decorative CPU element */}
      <div className="absolute bottom-[-10%] right-[-5%] opacity-[0.03] scale-150 rotate-12 pointer-events-none">
        <Cpu className="w-96 h-96 text-white" />
      </div>
    </div>
  );
}
