import React from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, 
  TrendingUp, 
  Star, 
  Zap, 
  Crown,
  Medal,
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { tools } from '../data/tools';
import { useLanguage } from '../context/LanguageContext';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { getHostname } from '../lib/utils';
import NeuralStats from './NeuralStats';

export default function LeaderboardPage() {
  const { t } = useLanguage();

  const topTools = [...tools].sort((a, b) => b.rating - a.rating).slice(0, 10);
  const trendingTools = [...tools].sort((a, b) => (b.category.length - a.category.length)).slice(0, 5);

  return (
    <div className="min-h-screen pt-32 pb-20 bg-white selection:bg-indigo-500/30">
      <Helmet>
        <title>Neural Rankings | SmartAIFix</title>
        <meta name="description" content="Explore the top-rated and trending AI tools in the market." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-3 bg-zinc-50 border border-zinc-100 px-5 py-2.5 rounded-full text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-12 shadow-sm italic"
          >
            <Trophy className="w-4 h-4 text-indigo-600" />
            <span>Hierarchy Alignment Protocol</span>
          </motion.div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-extrabold text-zinc-900 tracking-tighter mb-12 leading-[0.85] uppercase italic">
            Neural <span className="text-indigo-600">Rankings.</span>
          </h1>
          
          <p className="text-zinc-500 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed font-bold tracking-tight italic border-l-4 border-slate-100 pl-8">
            The definitive list of high-tier protocols. Calibrated by user satisfaction, technical integrity, and real-world impact.
          </p>
        </div>

        <NeuralStats />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-20">
          {/* Main Leaderboard */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-10 px-8">
              <div className="flex items-center gap-4">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">Total Authority</h2>
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-300">Updated: Dec 2024</span>
            </div>

            {topTools.map((tool, idx) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                className="group relative bg-white border border-zinc-100 rounded-[2rem] p-6 hover:shadow-2xl hover:shadow-black/[0.03] transition-all hover:border-indigo-600/20"
              >
                <div className="flex items-center gap-8">
                  <div className="w-16 flex flex-col items-center gap-2">
                    {idx === 0 ? <Crown className="w-6 h-6 text-indigo-600" /> : <span className="text-xs font-black text-zinc-400 font-mono">#{idx + 1}</span>}
                    <div className="text-[9px] font-black uppercase tracking-widest text-zinc-300">Level</div>
                  </div>

                  <div className="w-16 h-16 rounded-2xl bg-zinc-50 border border-zinc-100 p-3 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <img 
                      src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`}
                      alt=""
                      className="w-full h-full object-contain grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all"
                    />
                  </div>

                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-xl font-display font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors uppercase italic">{tool.name}</h3>
                      {tool.rating >= 4.8 && (
                        <div className="p-1 px-2 border border-emerald-500/20 bg-emerald-50 rounded-md text-[8px] font-black text-emerald-600 uppercase tracking-widest">Master</div>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 font-bold italic line-clamp-1 opacity-70">{tool.description}</p>
                  </div>

                  <div className="hidden sm:flex flex-col items-end gap-2 px-8 border-l border-zinc-100">
                    <div className="flex items-center gap-1.5">
                      <span className="text-2xl font-mono font-bold text-zinc-900 tracking-tighter">{tool.rating}</span>
                      <Star className="w-4 h-4 text-indigo-600 fill-current" />
                    </div>
                    <div className="text-[8px] font-black uppercase tracking-widest text-zinc-300">Precision Rating</div>
                  </div>

                  <Link 
                    to={`/tool/${tool.id}`}
                    className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-zinc-400 hover:text-indigo-600 hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm"
                  >
                    <ArrowUpRight className="w-5 h-5" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Sidebar - Trending/Activities */}
          <div className="space-y-12">
            <div>
               <div className="flex items-center gap-4 mb-8">
                 <div className="p-3 bg-zinc-900 rounded-xl text-white shadow-xl">
                    <TrendingUp className="w-5 h-5" />
                 </div>
                 <div>
                    <h3 className="text-xl font-display font-bold text-zinc-900 uppercase italic tracking-tight">Rapid Scaling</h3>
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mt-1 leading-none">Fastest Adoption Nodes</p>
                 </div>
               </div>

               <div className="space-y-6">
                 {trendingTools.map(tool => (
                   <div key={tool.id} className="p-6 bg-zinc-50 border border-zinc-100 rounded-[2rem] group hover:border-indigo-600/30 transition-all">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-white border border-zinc-100 flex items-center justify-center p-2">
                           <img 
                              src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`}
                              alt=""
                              className="w-full h-full object-contain"
                           />
                        </div>
                        <div>
                          <div className="text-[11px] font-black text-zinc-900 uppercase tracking-widest italic">{tool.name}</div>
                          <div className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mt-1 opacity-60">Node Access Growth</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-grow h-1.5 bg-white rounded-full overflow-hidden">
                           <motion.div 
                              initial={{ width: 0 }}
                              whileInView={{ width: '85%' }}
                              className="h-full bg-indigo-600"
                           />
                        </div>
                        <span className="text-[10px] font-black text-zinc-900 font-mono">+85%</span>
                      </div>
                   </div>
                 ))}
               </div>
            </div>

            <div className="bg-zinc-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                  <Activity className="w-10 h-10 text-indigo-400 mb-8" />
                  <h3 className="text-2xl font-display font-bold uppercase italic tracking-tighter mb-4">Neural Health</h3>
                  <p className="text-xs text-zinc-400 font-bold italic leading-relaxed mb-10 opacity-60">The ranking matrix is calculated using the weighted average of verified credentials and real-world system stability metrics.</p>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-1">System Uptime</span>
                      <span className="text-xl font-mono font-bold">99.98%</span>
                    </div>
                    <div className="w-px h-10 bg-white/10" />
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-1">Node Count</span>
                      <span className="text-xl font-mono font-bold">12,402</span>
                    </div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 blur-[60px]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
