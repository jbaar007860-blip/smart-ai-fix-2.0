import React from 'react';
import { Search, Menu, X, Cpu, Sparkles, LogOut, User as UserIcon, Shield, Wallet, Globe, Command, AlertCircle, Plus, GitCompare, ShieldCheck, Loader2, ArrowRight, Zap, Trophy, Workflow, ExternalLink, Beaker, Crown, Bell, ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import SubmitToolModal from './SubmitToolModal';
import FeedbackModal from './FeedbackForm';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useMetaMask } from '../hooks/useMetaMask';
import { soundService } from '../services/soundService';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

export default function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = React.useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);
  const [isExploreOpen, setIsExploreOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [siteConfig, setSiteConfig] = React.useState<any>(null);
  const { user, profile, signIn, signOut, isAdmin, linkWallet, isAuthenticating } = useAuth();
  const { t } = useLanguage();
  const { account, error: walletError, isConnecting, connectWallet, disconnectWallet } = useMetaMask();
  const location = useLocation();

  React.useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'global'), (snap) => {
      if (snap.exists()) {
        setSiteConfig(snap.data());
      }
    }, (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'settings/global');
      } catch (e) {
        console.warn("Neural Protocol: Global settings sync paused (Offline Mode)");
      }
    });
    return unsub;
  }, []);

  React.useEffect(() => {
    if (account && user && !profile?.walletAddress) {
      linkWallet(account);
    }
  }, [account, user, profile, linkWallet]);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${scrolled ? 'py-4' : 'py-8'} pointer-events-none`}>
        <AnimatePresence>
          {walletError && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className="fixed top-12 left-1/2 -translate-x-1/2 z-[60] bg-white rounded-3xl p-6 flex items-center gap-5 border border-rose-100 shadow-2xl pointer-events-auto min-w-[360px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="flex flex-col flex-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-500 mb-1">Signal Distorted</span>
                <span className="text-sm font-medium text-zinc-900">{walletError}</span>
                {window.self !== window.top && (
                  <a 
                    href={window.location.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mt-2 hover:underline flex items-center gap-1.5"
                  >
                    Launch in new tab <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <button 
                onClick={() => disconnectWallet()} 
                className="p-2 hover:bg-zinc-50 rounded-full text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-7xl mx-auto px-6 pointer-events-auto relative">
            <div className={`relative rounded-[2.5rem] px-4 md:px-8 h-20 flex justify-between items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled 
              ? 'bg-slate-50/80 backdrop-blur-xl border border-slate-200/50 shadow-2xl shadow-indigo-500/10 translate-y-[-4px]' 
              : 'bg-white border border-slate-200/30 shadow-none'
          }`}>
            
            <div className="flex items-center gap-4 xl:gap-10">
              <Link 
                to="/" 
                onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); soundService.playSelect(); }}
                className="flex items-center gap-3 xl:gap-4 group shrink-0"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-indigo-600 blur-lg rounded-xl opacity-0 group-hover:opacity-40 transition-opacity" />
                  <div className="relative w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-500 ease-out">
                     <Zap className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-lg xl:text-xl font-display font-black text-slate-900 tracking-tight leading-none group-hover:text-indigo-600 transition-colors uppercase italic perspective-1000">
                    Smart<span className="text-indigo-600 font-medium">AI</span>Fix
                  </span>
                  <span className="text-[7px] xl:text-[8px] font-bold text-slate-400 uppercase tracking-[0.4em] mt-1.5 opacity-80 italic">Neural Protocol Active</span>
                </div>
              </Link>

              <button 
                onClick={() => {
                  soundService.playSelect();
                  document.getElementById('search-input')?.focus();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onMouseEnter={() => soundService.playHover()}
                className="hidden 3xl:flex items-center space-x-5 bg-slate-50 border border-slate-100 px-6 py-3 rounded-2xl cursor-pointer hover:bg-white hover:border-indigo-600/20 transition-all duration-500 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/5 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] group-hover:text-slate-900">Neural Search Console</span>
              </button>
            </div>

            <div className="hidden lg:flex items-center gap-1">
              <div className="flex items-center gap-1 px-1.5 py-1.5 bg-slate-50 rounded-2xl border border-slate-200/60 backdrop-blur-md">
                {[
                  { label: 'Directory', path: '/directory', icon: Globe },
                  { label: 'Labs', path: '/labs', icon: Beaker },
                  { label: 'Battles', path: '/comparisons', icon: GitCompare },
                  { label: 'Workflows', path: '/workflows', icon: Workflow },
                ].map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => soundService.playSelect()}
                    onMouseEnter={() => soundService.playHover()}
                    className={`relative px-4 xl:px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 flex items-center gap-2 group/navitem overflow-hidden ${
                      location.pathname === item.path ? 'text-indigo-600' : 'text-slate-500 hover:text-indigo-600'
                    }`}
                  >
                    {location.pathname === item.path && (
                      <motion.div 
                        layoutId="nav-active"
                        className="absolute inset-0 bg-white shadow-sm border border-slate-200/40 rounded-xl"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <div className="absolute inset-0 bg-white/50 translate-y-full group-hover/navitem:translate-y-0 transition-transform duration-300 -z-10" />
                    
                    <span className="relative z-10 flex items-center gap-2">
                      <item.icon className={`w-3.5 h-3.5 transition-transform duration-300 ${location.pathname === item.path ? 'scale-110 text-indigo-600' : 'text-slate-400 group-hover/navitem:scale-110 group-hover/navitem:text-indigo-500'}`} />
                      <span className="hidden xl:inline">{item.label}</span>
                    </span>
                  </Link>
                ))}

                {/* Highly-Evolved Hub Mega Menu Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                       setIsExploreOpen(!isExploreOpen);
                       soundService.playSelect();
                    }}
                    onMouseEnter={() => soundService.playHover()}
                    className={`relative px-4 xl:px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-350 flex items-center gap-2 group/navitem overflow-hidden ${
                      isExploreOpen ? 'bg-indigo-650 text-white shadow-md' : 'text-slate-550 hover:text-indigo-600'
                    }`}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <Command className={`w-3.5 h-3.5 transition-transform duration-300 ${isExploreOpen ? 'rotate-180' : 'group-hover/navitem:rotate-12'}`} />
                      Explore
                      <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isExploreOpen ? 'rotate-180' : ''}`} />
                    </span>
                  </button>

                  <AnimatePresence>
                    {isExploreOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsExploreOpen(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 15, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 15, scale: 0.98 }}
                          className="absolute left-[-240px] mt-4 w-[34rem] bg-slate-950/95 backdrop-blur-3xl border border-white/10 shadow-[0_32px_96px_-16px_rgba(0,0,0,0.8)] z-50 overflow-hidden rounded-[2.5rem] p-8"
                        >
                          {/* Top interactive rainbow circuit indicator line */}
                          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-indigo-500 to-rose-500" />
                          
                          <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/[0.04]">
                            <div>
                              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-400 font-mono">Quantum Synapse Hub</span>
                              <p className="text-xs text-white font-black uppercase tracking-wider mt-1">Accelerate workflows in dedicated sandboxes</p>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-white/10 text-[9px] font-mono font-bold text-slate-400">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                              <span>SYSTEM LOAD: 1.2%</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            {[
                              { 
                                label: 'Matrix Pricing', 
                                desc: 'Unlock supreme server nodes with optimized rate limits.',
                                path: '/matrix', 
                                icon: Crown, 
                                iconColor: 'text-purple-400', 
                                iconBg: 'bg-purple-950/50 border border-purple-500/20',
                                badge: 'PRO NODES'
                              },
                              { 
                                label: 'Neural Playground', 
                                desc: 'Unlock active custom algorithmic synthesis workspaces.',
                                path: '#neural-lab', 
                                icon: Zap, 
                                iconColor: 'text-emerald-400', 
                                iconBg: 'bg-emerald-950/50 border border-emerald-500/20',
                                badge: 'STABLE'
                              },
                              { 
                                label: 'System Leaderboards', 
                                desc: 'Inspect speed metrics and diagnostic runtimes on-chain.',
                                path: '/leaderboard', 
                                icon: Trophy, 
                                iconColor: 'text-amber-400', 
                                iconBg: 'bg-amber-950/50 border border-amber-500/20'
                              },
                              { 
                                label: 'Protocol Specs', 
                                desc: 'A sovereign ledger of architectural rules and log systems.',
                                path: '/about', 
                                icon: Command, 
                                iconColor: 'text-indigo-400', 
                                iconBg: 'bg-indigo-950/50 border border-indigo-500/25'
                              },
                            ].map((subItem, index) => (
                              <Link
                                key={subItem.path}
                                to={subItem.path[0] === '#' ? '/' : subItem.path}
                                onClick={() => {
                                  setIsExploreOpen(false);
                                  soundService.playSelect();
                                  if(subItem.path[0] === '#') {
                                    setTimeout(() => {
                                      document.querySelector(subItem.path)?.scrollIntoView({ behavior: 'smooth' });
                                    }, 100);
                                  }
                                }}
                                className="flex flex-col p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-emerald-500/5 hover:border-emerald-500/20 group/subitem transition-all"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <div className={`w-8 h-8 rounded-xl ${subItem.iconBg} flex items-center justify-center shrink-0 group-hover/subitem:scale-110 transition-transform duration-350`}>
                                    <subItem.icon className={`w-4 h-4 ${subItem.iconColor}`} />
                                  </div>
                                  {subItem.badge && (
                                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[8px] font-black uppercase text-slate-300 tracking-wider">
                                      {subItem.badge}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest leading-none group-hover/subitem:text-emerald-400 transition-colors">
                                  {subItem.label}
                                </span>
                                <span className="text-[9px] text-slate-500 font-medium leading-normal mt-2 grow leading-relaxed">
                                  {subItem.desc}
                                </span>
                              </Link>
                            ))}
                          </div>

                          <div className="mt-6 pt-4 border-t border-white/[0.03] flex items-center justify-between bg-white/[0.01] -mx-8 -mb-8 p-6 px-8 rounded-b-[2.5rem]">
                            <span className="text-[8px] font-black uppercase text-slate-600 tracking-widest font-mono">
                              Press <span className="text-emerald-500 px-1 py-0.5 bg-emerald-500/10 rounded">⌘K</span> to trigger launcher console
                            </span>
                            <Link 
                              to="/about"
                              onClick={() => { setIsExploreOpen(false); soundService.playSelect(); }}
                              className="text-[9px] font-black uppercase text-emerald-400 font-mono tracking-widest hover:text-emerald-300 flex items-center gap-1.5 transition-colors"
                            >
                              <span>Inspect Specs Ledger</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-3 xl:gap-8">


              <div className="flex items-center gap-2 xl:gap-4">
                <div className="flex items-center gap-2 xl:gap-4">
                  {/* Notification Center */}
                  <div className="relative">
                    <button
                      onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-xl transition-all relative"
                    >
                      <Bell className="w-4 h-4 text-slate-900" />
                      <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white" />
                    </button>

                    <AnimatePresence>
                      {isNotificationsOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsNotificationsOpen(false)} 
                          />
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-4 w-[320px] bg-slate-900 rounded-[2rem] border border-white/10 shadow-2xl z-50 overflow-hidden"
                          >
                             <div className="px-6 py-5 border-b border-white/5 bg-white/5 flex items-center justify-between">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Neural Sync</h3>
                                <span className="text-[8px] font-black text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-full uppercase">3 New</span>
                             </div>
                             <div className="max-h-[360px] overflow-y-auto">
                                {[
                                  { icon: Zap, text: "New node 'Claude 3' has been synthesized.", time: "2m ago", color: "text-indigo-400", bg: "bg-indigo-500/10" },
                                  { icon: ShieldCheck, text: "Matrix security protocol updated.", time: "1h ago", color: "text-emerald-400", bg: "bg-emerald-500/10" },
                                  { icon: Trophy, text: "You've earned the 'Early Synapse' badge!", time: "3h ago", color: "text-amber-400", bg: "bg-amber-500/10" },
                                ].map((n, i) => (
                                  <div key={i} className="p-5 border-b border-white/5 hover:bg-white/5 transition-colors flex gap-4 cursor-pointer">
                                     <div className={`w-10 h-10 rounded-xl ${n.bg} flex items-center justify-center shrink-0`}>
                                        <n.icon className={`w-4 h-4 ${n.color}`} />
                                     </div>
                                     <div>
                                        <p className="text-[11px] font-bold text-slate-300 leading-tight">{n.text}</p>
                                        <p className="text-[8px] font-black text-slate-500 uppercase mt-1.5">{n.time}</p>
                                     </div>
                                  </div>
                                ))}
                             </div>
                             <div className="p-4 bg-white/5 text-center">
                                <button className="text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Clear All Protocols</button>
                             </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {!user ? (
                     <button 
                       onClick={signIn}
                       disabled={isAuthenticating}
                       onMouseEnter={() => soundService.playHover()}
                       className="group relative flex items-center gap-3 xl:gap-4 bg-white text-black px-6 xl:px-8 py-3 xl:py-4 rounded-2xl xl:rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] shadow-xl hover:bg-indigo-600 hover:text-white active:scale-95 transition-all duration-500 overflow-hidden disabled:opacity-50 disabled:pointer-events-none"
                     >
                       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                       {isAuthenticating ? (
                         <>
                           <span className="w-3.5 h-3.5 xl:w-4 xl:h-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin shrink-0" />
                           <span className="hidden xl:inline">Syncing Links...</span>
                           <span className="xl:hidden">Syncing...</span>
                         </>
                       ) : (
                         <>
                           <UserIcon className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                           <span className="hidden xl:inline">Establish Link</span>
                           <span className="xl:hidden">Access</span>
                         </>
                       )}
                     </button>
                  ) : (
                    <div className="flex items-center gap-3 xl:gap-4">
                      <button 
                        onClick={() => setIsSubmitModalOpen(true)}
                        onMouseEnter={() => soundService.playHover()}
                        className="flex items-center gap-2.5 px-6 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.1)] group overflow-hidden relative"
                      >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                        <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                        <span className="hidden xl:inline">Establish Node</span>
                        <Plus className="w-4 h-4 xl:hidden" />
                      </button>

                      <div className="relative group/user_nexus">
                        <button className="relative p-1">
                          <div className="relative w-12 h-12 rounded-[1.25rem] bg-black border-2 border-white/10 group-hover/user_nexus:border-indigo-500/50 transition-all overflow-hidden p-0.5">
                            <img 
                              src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                              className="w-full h-full object-cover rounded-xl"
                              alt="Architect"
                            />
                          </div>
                        </button>

                        <div className="absolute top-full right-0 mt-6 w-80 p-2 bg-slate-900 border border-white/10 rounded-[2.5rem] opacity-0 group-hover/user_nexus:opacity-100 translate-y-4 group-hover/user_nexus:translate-y-0 transition-all duration-500 pointer-events-none group-hover/user_nexus:pointer-events-auto shadow-2xl overflow-hidden">
                          <div className="absolute top-0 inset-x-0 h-1 bg-white" />
                          
                          <div className="p-8 pb-5 border-b border-white/5">
                            <div className="flex items-center gap-5 mb-5">
                               <div className="w-14 h-14 rounded-2xl bg-black border border-white/5 flex items-center justify-center p-1 shadow-sm">
                                 <img src={user.photoURL || ''} className="w-full h-full rounded-xl object-cover" alt="" />
                               </div>
                               <div className="flex-1 overflow-hidden">
                                 <p className="text-base font-display font-bold text-white truncate uppercase italic tracking-tight">{user.displayName || 'Architect'}</p>
                                 <div className="inline-flex items-center gap-2.5 mt-1.5">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Operational User</span>
                                 </div>
                               </div>
                            </div>
                            
                            {(account || profile?.walletAddress) ? (
                               <div className="flex items-center justify-between px-5 py-4 bg-white/5 rounded-2xl border border-white/5">
                                  <div className="flex items-center gap-3">
                                     <Wallet className="w-4 h-4 text-slate-400" />
                                     <span className="text-[11px] font-mono font-bold text-slate-500">
                                        {(account || profile?.walletAddress).slice(0, 6)}...
                                        {(account || profile?.walletAddress).slice(-4)}
                                     </span>
                                  </div>
                                  <span className="text-[9px] font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full uppercase tracking-widest">Active</span>
                               </div>
                            ) : (
                              <button 
                                onClick={() => {
                                  soundService.playSelect();
                                  connectWallet();
                                }}
                                disabled={isConnecting}
                                className="w-full flex items-center justify-between px-5 py-4 bg-white rounded-2xl text-black hover:bg-indigo-600 hover:text-white transition-all group/wallet"
                              >
                                <div className="flex items-center gap-3">
                                  {isConnecting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Wallet className="w-4 h-4" />
                                  )}
                                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Connect Wallet</span>
                                </div>
                                <ArrowRight className="w-4 h-4 translate-x-[-4px] group-hover/wallet:translate-x-0 transition-transform" />
                              </button>
                            )}
                          </div>

                          <div className="p-3 space-y-1.5">
                            <Link 
                              to="/profile"
                              className="w-full flex items-center justify-between px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-white hover:bg-white/5 transition-all group/item"
                            >
                              <div className="flex items-center gap-4">
                                <UserIcon className="w-4 h-4 text-indigo-400" />
                                Architect Profile
                              </div>
                              <Command className="w-3.5 h-3.5 opacity-0 group-hover/item:opacity-40 transition-opacity" />
                            </Link>
                            
                            {isAdmin && (
                              <Link 
                                to="/admin"
                                className="w-full flex items-center justify-between px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 hover:bg-indigo-500/10 transition-all group/item"
                              >
                                <div className="flex items-center gap-4">
                                  <Shield className="w-4 h-4" />
                                  Command Control
                                </div>
                                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,1)]" />
                              </Link>
                            )}

                            <button 
                              onClick={() => {
                                soundService.playWhoosh();
                                setIsFeedbackOpen(true);
                              }}
                              className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-indigo-400 hover:bg-white/5 transition-all group/feedback"
                            >
                              <Sparkles className="w-4 h-4" />
                              Share Feedback
                            </button>

                            <div className="pt-2 mt-2 border-t border-white/5">
                              <button 
                                onClick={signOut}
                                className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 hover:bg-rose-500/10 transition-all group/logout"
                              >
                                <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                Terminate Session
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:hidden flex items-center gap-4">
              <button 
                onClick={() => {
                   soundService.playSelect();
                   setIsOpen(!isOpen);
                 }} 
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isOpen ? 'bg-white text-black' : 'bg-white/5 text-slate-400 border border-white/10'}`}
              >
                {isOpen ? <X className="w-6 h-6 rotate-90 transition-transform" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="lg:hidden absolute top-full left-0 right-0 px-4 pt-4 pointer-events-none"
            >
              <div className="bg-slate-900/95 backdrop-blur-3xl rounded-[3rem] p-8 space-y-8 shadow-2xl border border-white/10 pointer-events-auto relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-white" />
                
                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 mb-6 pl-2 italic">Neural Nodes</p>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     {[
                       { label: 'Directory', path: '/directory', icon: Globe },
                       { label: 'Neural Lab', path: '#neural-lab', icon: Zap },
                       { label: 'Neural Labs', path: '/labs', icon: Beaker },
                       { label: 'Leaderboard', path: '/leaderboard', icon: Trophy },
                       { label: 'Battles', path: '/comparisons', icon: GitCompare },
                       { label: 'Workflows', path: '/workflows', icon: Workflow },
                       { label: 'About', path: '/about', icon: Command },
                       { label: 'Profile', path: '/profile', icon: UserIcon }
                     ].map((link, idx) => (
                       <Link 
                          key={idx}
                          to={link.path[0] === '#' ? '/' : link.path} 
                          onClick={() => {
                             soundService.playSelect();
                             setIsOpen(false);
                             if(link.path[0] === '#') {
                                setTimeout(() => {
                                  document.querySelector(link.path)?.scrollIntoView({ behavior: 'smooth' });
                                }, 100);
                             }
                          }} 
                          className={`flex items-center justify-between px-6 py-4 rounded-[1.5rem] bg-white/5 border border-white/5 active:scale-95 transition-all relative overflow-hidden group ${
                            location.pathname === link.path ? 'border-indigo-500 bg-indigo-600/10 text-white' : ''
                          }`}
                       >
                         <div className="flex items-center gap-4">
                            <link.icon className={`w-4 h-4 ${location.pathname === link.path ? 'text-indigo-400' : 'text-slate-500'}`} />
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${location.pathname === link.path ? 'text-white' : 'text-slate-400'}`}>{link.label}</span>
                         </div>
                         <div className={`w-1.5 h-1.5 rounded-full ${location.pathname === link.path ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]' : 'bg-slate-700'}`} />
                       </Link>
                     ))}
                   </div>
                </div>

                <div className="pt-8 border-t border-white/5 flex flex-col gap-4">
                   <div className="flex flex-col gap-3">
                     {user ? (
                       <button 
                         onClick={() => {
                            setIsSubmitModalOpen(true);
                            setIsOpen(false);
                         }} 
                         className="bg-white text-black w-full py-5 rounded-[1.5rem] flex items-center justify-center gap-3 shadow-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-600 hover:text-white transition-all"
                       >
                          <Plus className="w-5 h-5" />
                          Deploy New Node
                       </button>
                     ) : (
                       <button 
                         onClick={signIn} 
                         className="w-full py-5 rounded-[1.5rem] bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-500 transition-all"
                       >
                          {isAuthenticating ? "Syncing Connection..." : "Establish Neural Link"}
                       </button>
                     )}
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <SubmitToolModal 
        isOpen={isSubmitModalOpen} 
        onClose={() => setIsSubmitModalOpen(false)} 
      />
      <FeedbackModal 
        isOpen={isFeedbackOpen} 
        onClose={() => setIsFeedbackOpen(false)} 
      />
    </>
  );
}
