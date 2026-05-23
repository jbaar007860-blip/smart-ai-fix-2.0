import React from 'react';
import { motion } from 'motion/react';
import { Shield, Target, Users, Zap, Sparkles, Cpu, Globe, Heart, ArrowRight, BookOpen, Search, GitCompare, Workflow, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="bg-white pt-32 pb-24 selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto px-6">
        {/* Welcome Section */}
        <div className="text-center mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-3 bg-zinc-50 border border-zinc-100 px-5 py-2.5 rounded-full text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-12 shadow-sm italic"
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Our Global Mission</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl lg:text-9xl font-display font-extrabold text-zinc-900 tracking-tighter mb-12 leading-[0.85] uppercase italic"
          >
            Start <span className="text-indigo-600">Here.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-zinc-500 max-w-3xl mx-auto leading-relaxed font-bold tracking-tight italic border-l-4 border-indigo-600/10 pl-8 text-left md:text-center"
          >
            Welcome to SmartAIFix. We are the definitive hub for discovering, comparing, and mastering artificial intelligence. 
            Whether you are a developer, artist, or business leader, we help you navigate the AI revolution.
          </motion.p>
        </div>

        {/* What is this? Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 mb-40 items-center">
            <motion.div
               initial={{ opacity: 0, x: -30 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
            >
               <h2 className="text-4xl md:text-6xl font-display font-bold text-zinc-900 mb-8 uppercase italic tracking-tighter">What is <br /><span className="text-indigo-600">Smart AI Fix?</span></h2>
               <div className="space-y-6">
                  <p className="text-lg text-zinc-500 font-bold italic leading-relaxed">
                    The AI landscape moves at light speed. Thousands of tools launch daily, but most are noise. 
                  </p>
                  <p className="text-lg text-zinc-900 font-bold italic border-b-2 border-indigo-600 pb-4 inline-block">
                    SmartAIFix is the Signal in the Noise.
                  </p>
                  <p className="text-zinc-500 font-medium leading-relaxed">
                    We maintain a high-integrity repository of "Neural Nodes" (AI Tools) that are verified, tested, and categorized. 
                    We don't just list tools; we teach you how to chain them together into powerful productivity systems.
                  </p>
               </div>
            </motion.div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { icon: Search, title: 'Discover', desc: 'Find specialized tools for any industry or task using our neural search.' },
                  { icon: GitCompare, title: 'Compare', desc: 'Run head-to-head analysis on pricing, quality, and performance.' },
                  { icon: Workflow, title: 'Automate', desc: 'Follow expert workflows to combine AI tools for 10x output.' },
                  { icon: Shield, title: 'Verified', desc: 'Every tool is vetted for security, uptime, and real-world utility.' }
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-8 bg-zinc-50 rounded-[2.5rem] border border-zinc-100 group hover:border-indigo-600/30 transition-all"
                  >
                     <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-zinc-100 mb-6 group-hover:scale-110 transition-transform">
                        <item.icon className="w-5 h-5 text-indigo-600" />
                     </div>
                     <h3 className="text-xl font-display font-bold text-zinc-900 uppercase italic mb-2">{item.title}</h3>
                     <p className="text-xs text-zinc-400 font-bold italic leading-relaxed opacity-70">{item.desc}</p>
                  </motion.div>
                ))}
            </div>
        </div>

        {/* How to use the site Section */}
        <div className="mb-40">
           <div className="text-center mb-20">
              <h2 className="text-4xl font-display font-bold text-zinc-900 uppercase italic tracking-tight mb-4">Site Mastery Guide</h2>
              <p className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Follow these protocols to maximize your utility</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                { 
                  step: '01', 
                  title: 'Identify Needs', 
                  desc: 'Browse our "Categories" or use the "Oracle Search" to describe your problem in natural language.',
                  link: '/directory',
                  linkText: 'Explore Directory'
                },
                { 
                  step: '02', 
                  title: 'Refine Choice', 
                  desc: 'Add tools to the "Comparison Matrix" to see how they stack up against world-class alternatives.',
                  link: '/comparisons',
                  linkText: 'Compare Tools'
                },
                { 
                  step: '03', 
                  title: 'Execute Chains', 
                  desc: 'Visit "Workflows" to see how professionals combine multiple AI nodes into a single outcome.',
                  link: '/workflows',
                  linkText: 'See Workflows'
                }
              ].map((protocol, i) => (
                <div key={i} className="relative p-12 bg-white border border-zinc-100 rounded-[3rem] shadow-xl shadow-black/[0.02] group hover:border-indigo-600/20 transition-all">
                   <div className="text-6xl font-display font-black text-zinc-50 mb-8 group-hover:text-indigo-600/5 transition-colors absolute top-10 right-10">
                      {protocol.step}
                   </div>
                   <div className="relative z-10">
                      <h3 className="text-2xl font-display font-bold text-zinc-900 uppercase italic tracking-tight mb-6">{protocol.title}</h3>
                      <p className="text-zinc-500 font-medium italic leading-relaxed mb-10 opacity-80">{protocol.desc}</p>
                      <Link 
                        to={protocol.link}
                        className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 hover:text-zinc-900 transition-colors"
                      >
                         {protocol.linkText}
                         <ArrowRight className="w-4 h-4" />
                      </Link>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Value Prop for users */}
        <div className="bg-zinc-900 rounded-[4rem] p-16 md:p-32 relative overflow-hidden shadow-2xl">
           <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div>
                <div className="inline-flex items-center space-x-3 bg-white/5 border border-white/10 px-5 py-2.5 rounded-full text-[10px] font-black text-white/40 uppercase tracking-[0.4em] mb-12 italic">
                   <PlayCircle className="w-4 h-4 text-white" />
                   <span>Neural Advantage Protocol</span>
                </div>
                <h2 className="text-5xl md:text-7xl font-display font-bold text-white uppercase italic tracking-tighter mb-8 leading-[0.9]">
                  What will you <br /><span className="text-indigo-400 italic">Gain?</span>
                </h2>
                <div className="space-y-8">
                   {[
                     'Save up to 20+ hours per week by automating repetitive tasks.',
                     'Discover early-access AI startups before they go mainstream.',
                     'Compare pricing and features to get the best value for your budget.',
                     'Learn how to chain different AI tools to create entire digital products.',
                     'Access verified and secure technology vetted by AI experts.'
                   ].map((gain, i) => (
                     <div key={i} className="flex items-start gap-4">
                        <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0 mt-1">
                           <Zap className="w-3 h-3 text-indigo-400" />
                        </div>
                        <p className="text-lg text-zinc-300 font-bold italic tracking-tight opacity-80">{gain}</p>
                     </div>
                   ))}
                </div>
              </div>

              <div className="flex flex-col gap-6">
                 <div className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-xl">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-6">Nexus Connectivity</p>
                    <div className="flex items-end gap-2 mb-2">
                       <span className="text-5xl font-mono font-bold text-white">50k+</span>
                       <span className="text-indigo-400 font-black uppercase tracking-widest text-xs mb-2 italic">Active Minds</span>
                    </div>
                    <p className="text-zinc-400 font-bold italic text-sm opacity-60 italic">Join a global network of architects building the future.</p>
                 </div>
                 
                 <Link 
                   to="/directory"
                   className="w-full py-8 bg-white text-zinc-900 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.5em] italic flex items-center justify-center gap-6 hover:bg-zinc-200 transition-all shadow-2xl shadow-white/5"
                 >
                    Enter Neural Repository
                    <ArrowRight className="w-5 h-5" />
                 </Link>
              </div>
           </div>

           {/* Decor */}
           <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[130px] rounded-full" />
           <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 blur-[100px] rounded-full" />
        </div>
      </div>
    </div>
  );
}

