import React from 'react';

export default function ToolCardSkeleton() {
  return (
    <div className="glass-card rounded-[2.5rem] overflow-hidden border-white/5 h-[600px] flex flex-col shimmer">
      {/* Visual Header */}
      <div className="relative aspect-[16/10] bg-slate-800/50" />
      
      {/* Content */}
      <div className="p-8 flex flex-col flex-grow space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2 w-full">
            <div className="h-6 bg-slate-800 rounded-lg w-3/4" />
            <div className="h-3 bg-slate-800/50 rounded-lg w-1/4" />
          </div>
          <div className="h-4 bg-slate-800 rounded-full w-12" />
        </div>
        
        <div className="space-y-3">
          <div className="h-3 bg-slate-800 rounded-lg w-full" />
          <div className="h-3 bg-slate-800 rounded-lg w-5/6" />
        </div>
        
        <div className="flex gap-2">
          <div className="h-6 bg-slate-800 rounded-lg w-16" />
          <div className="h-6 bg-slate-800 rounded-lg w-20" />
        </div>

        <div className="mt-auto pt-6 border-t border-white/5 flex justify-between items-center">
          <div className="h-6 bg-slate-800 rounded-lg w-20" />
          <div className="h-4 bg-slate-800 rounded-lg w-16" />
        </div>
      </div>
    </div>
  );
}
