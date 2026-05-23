import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Package, Settings, LogOut, User as UserIcon, Shield, Clock, ExternalLink, Wallet, Activity, Sparkles, Zap, Beaker, ShieldCheck, Trophy } from 'lucide-react';
import { tools as initialTools } from '../data/tools';
import ToolCard from './ToolCard';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import SystemHealth from './SystemHealth';

export default function ProfilePage() {
  const { user, profile, signOut, isAdmin } = useAuth();
  const [userSubmissions, setUserSubmissions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<'favorites' | 'submissions' | 'health'>('favorites');

  React.useEffect(() => {
    async function fetchSubmissions() {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'submissions'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setUserSubmissions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching submissions:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchSubmissions();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] px-4">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-white/10">
            <UserIcon className="w-10 h-10 text-slate-500" />
          </div>
          <h2 className="text-2xl font-black text-white">Please sign in to view your profile</h2>
          <p className="text-slate-400 max-w-xs mx-auto">Access your favorites, submissions, and personalized AI tool recommendations.</p>
        </div>
      </div>
    );
  }

  const favoriteTools = initialTools.filter(tool => profile?.favorites?.includes(tool.id));

  return (
    <div className="min-h-screen bg-[#020617] pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <div className="glass-card p-8 rounded-[2.5rem] border-white/5 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-indigo-500" />
              <div className="relative mb-6 inline-block">
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=random`} 
                  alt={user.displayName || 'User'} 
                  className="w-24 h-24 rounded-3xl object-cover border-4 border-slate-900 shadow-2xl"
                />
                {isAdmin && (
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-xl shadow-lg border-2 border-slate-900">
                    <Shield className="w-4 h-4" />
                  </div>
                )}
              </div>
              <h2 className="text-2xl font-black text-white mb-1">{user.displayName}</h2>
              <p className="text-slate-500 text-sm font-medium mb-6">{user.email}</p>
              
              {profile?.walletAddress && (
                <div className="mb-6 flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/20 py-2 px-4 rounded-xl">
                  <Wallet className="w-3 h-3 text-emerald-500" />
                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                    {profile.walletAddress.slice(0, 6)}...{profile.walletAddress.slice(-4)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Favorites</p>
                  <p className="text-xl font-black text-white">{profile?.favorites?.length || 0}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Submissions</p>
                  <p className="text-xl font-black text-white">{userSubmissions.length}</p>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => setActiveTab('health')}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${activeTab === 'health' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:text-white'}`}
                >
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5" />
                    <span className="text-sm font-bold">System Health</span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-all group">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5" />
                    <span className="text-sm font-bold">Account Settings</span>
                  </div>
                  <Clock className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button 
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-bold">Sign Out</span>
                </button>
              </div>
            </div>

            {/* Neural Achievements */}
            <div className="glass-card p-10 rounded-[3rem] border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/30" />
                <div className="flex items-center justify-between mb-10">
                   <div>
                      <h3 className="text-xl font-black text-white italic">Neural Reputation</h3>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Unlock protocols through engagement</p>
                   </div>
                   <div className="text-right">
                      <p className="text-2xl font-black text-indigo-500 italic">Level 4</p>
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Master Architect</p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                   {[
                     { label: 'Early Adopter', icon: Sparkles, color: 'text-indigo-500', bg: 'bg-indigo-500/10', unlocked: true },
                     { label: 'Neural Judge', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10', unlocked: true },
                     { label: 'Data Miner', icon: Beaker, color: 'text-emerald-500', bg: 'bg-emerald-500/10', unlocked: false },
                     { label: 'Protocol Hero', icon: ShieldCheck, color: 'text-rose-500', bg: 'bg-rose-500/10', unlocked: false }
                   ].map((badge, idx) => (
                     <div key={idx} className={`relative p-8 rounded-[2.5rem] border flex flex-col items-center gap-4 transition-all ${
                       badge.unlocked ? 'bg-white/5 border-white/10 shadow-sm' : 'bg-transparent border-dashed border-white/5 grayscale opacity-20'
                     }`}>
                        <div className={`w-14 h-14 rounded-2xl ${badge.bg} flex items-center justify-center`}>
                           <badge.icon className={`w-6 h-6 ${badge.color}`} />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-center leading-tight text-white">{badge.label}</p>
                        {!badge.unlocked && (
                          <div className="absolute top-4 right-4">
                             <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                          </div>
                        )}
                     </div>
                   ))}
                </div>

                <div className="mt-10 p-8 bg-white/5 rounded-[2rem] border border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5">
                         <Trophy className="w-6 h-6 text-brand-gold" />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Synapse Progress</p>
                         <div className="w-32 h-2 bg-white/5 rounded-full mt-3 overflow-hidden">
                            <div className="h-full bg-indigo-500 w-[65%] shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                         </div>
                      </div>
                   </div>
                   <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest italic">650 / 1000 XP</span>
                </div>
            </div>

            <div className="glass-card p-8 rounded-[2.5rem] border-white/5">
              <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Package className="w-4 h-4 text-emerald-500" />
                Quick Actions
              </h3>
              <div className="space-y-4">
                <button className="w-full p-4 rounded-2xl bg-emerald-500 text-white text-xs font-black uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20">
                  Submit New Tool
                </button>
                <button className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-white text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                  Join Discord
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-8">
            <div className="flex items-center gap-8 mb-12 border-b border-white/5 overflow-x-auto scrollbar-hide">
              <button 
                onClick={() => setActiveTab('favorites')}
                className={`pb-6 text-sm font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === 'favorites' ? 'text-emerald-400' : 'text-slate-500 hover:text-white'}`}
              >
                My Favorites
                {activeTab === 'favorites' && (
                  <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setActiveTab('submissions')}
                className={`pb-6 text-sm font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === 'submissions' ? 'text-emerald-400' : 'text-slate-500 hover:text-white'}`}
              >
                My Submissions
                {activeTab === 'submissions' && (
                  <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setActiveTab('health')}
                className={`pb-6 text-sm font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === 'health' ? 'text-emerald-400' : 'text-slate-500 hover:text-white'}`}
              >
                Neural Status
                {activeTab === 'health' && (
                  <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 rounded-full" />
                )}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'favorites' ? (
                <motion.div 
                  key="favorites"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                  {favoriteTools.length > 0 ? favoriteTools.map(tool => (
                    <ToolCard key={tool.id} tool={tool} />
                  )) : (
                    <div className="col-span-full py-20 text-center glass-card rounded-[2.5rem] border-white/5">
                      <Heart className="w-16 h-16 text-slate-700 mx-auto mb-6" />
                      <h3 className="text-xl font-black text-white mb-2">No favorites yet</h3>
                      <p className="text-slate-500 max-w-xs mx-auto">Start exploring the directory and heart your favorite AI tools!</p>
                    </div>
                  )}
                </motion.div>
              ) : activeTab === 'submissions' ? (
                <motion.div 
                  key="submissions"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {userSubmissions.length > 0 ? userSubmissions.map(sub => (
                    <div key={sub.id} className="glass-card p-6 rounded-[2rem] border-white/5 flex items-center justify-between group hover:border-white/10 transition-all">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-emerald-500/10 transition-colors">
                          <Package className="w-8 h-8 text-slate-500 group-hover:text-emerald-500 transition-colors" />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-white mb-1">{sub.name}</h4>
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{sub.category}</span>
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                sub.status === 'verified' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 
                                sub.status === 'pending' ? 'bg-amber-500 animate-pulse' : 'bg-rose-500'
                              }`} />
                              <span className={`text-[9px] font-black uppercase tracking-widest italic ${
                                sub.status === 'verified' ? 'text-emerald-500' : 
                                sub.status === 'pending' ? 'text-amber-500' : 'text-rose-500'
                              }`}>{sub.status === 'pending' ? 'Signal Detected' : sub.status === 'verified' ? 'Node Synchronized' : 'Signal Rejected'}</span>
                            </div>
                            {sub.createdAt && (
                              <div className="flex items-center gap-1.5 ml-2 pl-4 border-l border-white/5">
                                 <Clock className="w-3 h-3 text-slate-800" />
                                 <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">
                                   {new Date(sub.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                 </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <a 
                        href={sub.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-4 rounded-2xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    </div>
                  )) : (
                    <div className="py-20 text-center glass-card rounded-[2.5rem] border-white/5">
                      <Package className="w-16 h-16 text-slate-700 mx-auto mb-6" />
                      <h3 className="text-xl font-black text-white mb-2">No submissions yet</h3>
                      <p className="text-slate-500 max-w-xs mx-auto">Have an AI tool you'd like to see on SmartAIFix? Submit it for review!</p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="health"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <SystemHealth />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
