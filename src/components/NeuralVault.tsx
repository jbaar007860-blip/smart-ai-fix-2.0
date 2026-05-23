import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bookmark, X, ArrowRight, Zap, Target, Trash2, Layout, Code, Activity, Map, Clock, Cloud } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { tools } from '../data/tools';
import { Link } from 'react-router-dom';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from 'firebase/firestore';

type VaultTab = 'tools' | 'snippets';

export default function NeuralVault() {
  const { user, profile } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<VaultTab>('tools');
  const [snippets, setSnippets] = React.useState<any[]>([]);

  React.useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'vault_snippets'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      setSnippets(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'vault_snippets');
    });

    return () => unsub();
  }, [user]);

  const favoriteTools = React.useMemo(() => {
    if (!profile?.favorites) return [];
    return tools.filter(t => profile.favorites.includes(t.id));
  }, [profile?.favorites]);

  const handleDeleteSnippet = async (id: string) => {
    const path = `vault_snippets/${id}`;
    try {
      await deleteDoc(doc(db, 'vault_snippets', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <>
      {/* Floating Trigger */}
      <motion.button
        onClick={() => setIsOpen(true)}
        initial={{ x: 100 }}
        animate={{ x: 0 }}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 group"
      >
        <div className="bg-emerald-500 text-white p-3 rounded-l-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] border border-emerald-400/30 flex flex-col items-center gap-2 group-hover:pr-6 transition-all duration-500">
           <Bookmark className="w-5 h-5" />
           <div className="[writing-mode:vertical-lr] text-[8px] font-black uppercase tracking-[0.3em] py-2">Neural Vault</div>
           {(favoriteTools.length > 0 || snippets.length > 0) && (
             <span className="bg-white text-emerald-600 text-[8px] font-black px-1.5 py-0.5 rounded-full">
               {favoriteTools.length + snippets.length}
             </span>
           )}
        </div>
      </motion.button>

      {/* Vault Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setIsOpen(false)}
               className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#020617] border-l border-white/10 z-[101] flex flex-col shadow-2xl shadow-emerald-500/10"
            >
              {/* Header */}
              <div className="p-8 border-b border-white/5 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-light text-white tracking-tighter font-serif italic flex items-center gap-3">
                      <Bookmark className="w-6 h-6 text-emerald-500" />
                      Neural Vault
                    </h2>
                    <p className="text-[10px] font-black text-slate-800 uppercase tracking-[0.3em] mt-1">Personal Resource Node</p>
                  </div>
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Tab Switcher */}
                <div className="flex bg-black/40 rounded-2xl p-1 border border-white/5">
                   <button 
                     onClick={() => setActiveTab('tools')}
                     className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'tools' ? 'bg-emerald-500 text-black shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                   >
                     Nodes
                   </button>
                   <button 
                     onClick={() => setActiveTab('snippets')}
                     className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'snippets' ? 'bg-emerald-500 text-black shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                   >
                     Snippets ({snippets.length})
                   </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-black/20">
                <AnimatePresence mode="wait">
                  {activeTab === 'tools' ? (
                    <motion.div 
                      key="tools" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      {favoriteTools.length === 0 ? (
                        <div className="py-20 text-center space-y-6 opacity-40">
                           <Target className="w-12 h-12 mx-auto" />
                           <p className="text-xs font-medium italic text-slate-500">No synchronized tool nodes.</p>
                        </div>
                      ) : (
                        favoriteTools.map((tool) => (
                          <div key={tool.id} className="group flex gap-4 p-4 rounded-3xl glass-card border-white/5 hover:border-emerald-500/20 transition-all">
                             <img src={tool.image} className="w-16 h-16 rounded-2xl object-cover grayscale group-hover:grayscale-0 transition-all" />
                             <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-white text-sm truncate">{tool.name}</h3>
                                <p className="text-[10px] text-slate-500 line-clamp-1 mt-1">{tool.description}</p>
                                <div className="flex items-center justify-between mt-3">
                                   <Link to={`/tool/${tool.id}`} className="text-[9px] font-black text-white hover:text-emerald-400 flex items-center gap-2" onClick={() => setIsOpen(false)}>
                                      LAUNCH <Zap className="w-2.5 h-2.5" />
                                   </Link>
                                </div>
                             </div>
                          </div>
                        ))
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="snippets" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      {snippets.length === 0 ? (
                        <div className="py-20 text-center space-y-6 opacity-40">
                           <Cloud className="w-12 h-12 mx-auto" />
                           <p className="text-xs font-medium italic text-slate-500">Cloud vault is empty.</p>
                        </div>
                      ) : (
                        snippets.map((snip) => (
                          <div key={snip.id} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-emerald-500/20 transition-all space-y-4">
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                   <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                                      {snip.tool === 'code' ? <Code className="w-3 h-3" /> : snip.tool === 'diag' ? <Activity className="w-3 h-3" /> : <Map className="w-3 h-3" />}
                                   </div>
                                   <div>
                                      <span className="text-[10px] font-black text-white uppercase tracking-wider">{snip.toolName}</span>
                                      <div className="flex items-center gap-2 mt-0.5">
                                         <Clock className="w-2.5 h-2.5 text-slate-600" />
                                         <span className="text-[8px] font-black text-slate-600 uppercase">
                                           {snip.timestamp?.seconds ? new Date(snip.timestamp.seconds * 1000).toLocaleDateString() : 'Syncing...'}
                                         </span>
                                      </div>
                                   </div>
                                </div>
                                <button onClick={() => handleDeleteSnippet(snip.id)} className="text-slate-700 hover:text-rose-500 transition-colors">
                                   <Trash2 className="w-3 h-3" />
                                </button>
                             </div>
                             <div className="bg-black/50 rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-slate-400 font-mono line-clamp-2 italic truncate opacity-60">Input: {snip.input.slice(0, 50)}...</p>
                             </div>
                             <Link 
                               to="/labs" 
                               className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black text-slate-300 hover:text-white uppercase tracking-widest text-center block transition-all"
                               onClick={() => setIsOpen(false)}
                             >
                               View Full Synthesis
                             </Link>
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="p-8 bg-black/40 border-t border-white/5">
                 <div className="glass-card rounded-[2rem] border-white/10 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Vault Security</span>
                       <span className="text-[10px] font-black text-emerald-500 tracking-tighter">End-to-End Encryption Active</span>
                    </div>
                    <button className="w-full py-4 rounded-2xl bg-emerald-500 text-white text-[10px] font-black uppercase tracking-[0.2rem] hover:bg-emerald-400 transition-all flex items-center justify-center gap-3">
                       Export Matrix <ArrowRight className="w-4 h-4" />
                    </button>
                 </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
