import React from 'react';
import { motion } from 'motion/react';
import { 
  GitCompare, 
  ArrowRight, 
  Zap, 
  Swords,
  Shield,
  Search,
  Scale,
  Brain
} from 'lucide-react';
import { tools } from '../data/tools';
import { useLanguage } from '../context/LanguageContext';
import { Helmet } from 'react-helmet-async';
import ComparisonBattles from './ComparisonBattles';
import NeuralStats from './NeuralStats';

export default function ComparisonsPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen pt-32 pb-20 bg-white selection:bg-indigo-500/30">
      <Helmet>
        <title>Neural Comparisons | SmartAIFix</title>
        <meta name="description" content="Head-to-head AI tool comparisons to help you choose the best technology for your needs." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-3 bg-zinc-50 border border-zinc-100 px-5 py-2.5 rounded-full text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-12 shadow-sm italic"
          >
            <Swords className="w-4 h-4 text-indigo-600" />
            <span>Differential Analysis Protocol</span>
          </motion.div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-extrabold text-zinc-900 tracking-tighter mb-12 leading-[0.85] uppercase italic">
            Neural <span className="text-indigo-600">Battles.</span>
          </h1>
          
          <p className="text-zinc-500 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed font-bold tracking-tight italic border-l-4 border-slate-100 pl-8">
            Surface-level comparisons aren't enough. We dive into the architectural differences to find the optimal protocol for your needs.
          </p>
        </div>

        <NeuralStats />

        <div className="mt-20 space-y-32">
          <ComparisonBattles />

          {/* Value Proposition for Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
             {[
               { icon: Brain, title: 'Deep Logic', desc: 'We analyze internal model architectures and logic paths, not just pricing.' },
               { icon: Shield, title: 'Verified Metrics', desc: 'Real-world speed, accuracy, and reliability benchmarks for every tool.' },
               { icon: Scale, title: 'Balanced View', desc: 'Honest assessment of strengths and weaknesses for professional decision making.' }
             ].map((item, idx) => (
               <div key={idx} className="p-10 bg-zinc-50 rounded-[2.5rem] border border-zinc-100 group hover:border-indigo-600/30 transition-all">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-zinc-100 mb-8 shadow-sm group-hover:scale-110 transition-all">
                     <item.icon className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="text-2xl font-display font-bold uppercase italic tracking-tight mb-4">{item.title}</h3>
                  <p className="text-sm font-bold text-zinc-400 italic leading-relaxed opacity-80">{item.desc}</p>
               </div>
             ))}
          </div>

          {/* CTA for Comparison */}
          <div className="bg-zinc-900 rounded-[4rem] p-16 md:p-32 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl">
             <div className="relative z-10 max-w-xl text-center md:text-left">
                <h2 className="text-4xl md:text-6xl font-display font-bold text-white uppercase italic tracking-tighter mb-8 leading-none">
                  Need a Custom <br /><span className="text-indigo-400 italic">Differential?</span>
                </h2>
                <p className="text-lg text-zinc-400 font-bold tracking-tight italic opacity-60">
                   If you have two specific protocols in mind, our system can generate a real-time matrix for you.
                </p>
             </div>

             <div className="relative z-10">
                <button className="group relative px-14 py-6 bg-white text-zinc-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.5em] italic hover:bg-zinc-200 transition-all active:scale-95 shadow-2xl shadow-white/5 flex items-center gap-4">
                  Initialize Custom Rank
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                </button>
             </div>

             <div className="absolute -top-20 -right-20 w-96 h-96 bg-indigo-600/10 blur-[130px] rounded-full" />
             <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
          </div>
        </div>
      </div>
    </div>
  );
}
