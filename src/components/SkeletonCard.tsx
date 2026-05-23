import React from 'react';
import { motion } from 'motion/react';

export default function SkeletonCard() {
  return (
    <div className="relative bg-white rounded-[3rem] overflow-hidden border border-slate-100 h-full shadow-lg shadow-slate-100">
      {/* Image Area Skeleton */}
      <div className="aspect-[16/11] bg-slate-50 relative overflow-hidden">
        <motion.div 
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -skew-x-12"
        />
        <div className="absolute top-8 left-8 flex flex-col gap-2">
           <div className="w-24 h-6 bg-white rounded-xl shadow-sm" />
           <div className="w-16 h-3 bg-white/50 rounded-lg" />
        </div>
      </div>

      <div className="p-8 pt-10 flex flex-col h-full space-y-8">
        {/* Title area */}
        <div className="flex justify-between items-start">
          <div className="space-y-4">
            <div className="h-8 w-48 bg-slate-100 rounded-xl" />
            <div className="h-3 w-32 bg-slate-50 rounded-lg" />
          </div>
          <div className="h-8 w-16 bg-slate-100 rounded-xl" />
        </div>

        {/* Description area */}
        <div className="space-y-3">
          <div className="h-3.5 w-full bg-slate-100 rounded-full" />
          <div className="h-3.5 w-full bg-slate-50 rounded-full" />
          <div className="h-3.5 w-2/3 bg-slate-50 rounded-full" />
        </div>

        {/* Footer area */}
        <div className="mt-auto pt-8 border-t border-slate-100 flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-3 w-32 bg-slate-100 rounded-full" />
            <div className="h-2.5 w-24 bg-slate-50 rounded-full" />
          </div>
          <div className="h-12 w-12 bg-indigo-600 rounded-2xl opacity-10" />
        </div>
      </div>
    </div>
  );
}
