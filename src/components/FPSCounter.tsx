import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity } from 'lucide-react';

export default function FPSCounter() {
  const [fps, setFps] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const frames = useRef(0);
  const prevTime = useRef(performance.now());
  const requestRef = useRef<number | null>(null);

  const animate = (time: number) => {
    frames.current++;
    if (time > prevTime.current + 1000) {
      setFps(Math.round((frames.current * 1000) / (time - prevTime.current)));
      prevTime.current = time;
      frames.current = 0;
    }
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div className="fixed bottom-4 left-4 z-[9999] flex flex-col items-start gap-2">
      <button 
        onClick={() => setIsVisible(!isVisible)}
        className="bg-black/80 backdrop-blur-md border border-emerald-500/30 p-2 rounded-full text-emerald-400 hover:bg-emerald-500/10 transition-colors"
        title="Toggle Performance Monitor"
      >
        <Activity className="w-4 h-4" />
      </button>
      
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-black/90 backdrop-blur-xl border border-emerald-500/20 p-3 rounded-xl shadow-2xl flex flex-col gap-1 min-w-[120px]"
          >
            <div className="text-[10px] text-emerald-500/50 uppercase tracking-widest font-bold">Neural Flux</div>
            <div className="flex items-end gap-1">
              <span className={`text-2xl font-mono font-bold ${fps > 50 ? 'text-emerald-400' : fps > 30 ? 'text-amber-400' : 'text-rose-400'}`}>
                {fps}
              </span>
              <span className="text-xs text-white/40 mb-1">FPS</span>
            </div>
            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${fps > 50 ? 'bg-emerald-500' : fps > 30 ? 'bg-amber-500' : 'bg-rose-500'}`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((fps / 60) * 100, 100)}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
