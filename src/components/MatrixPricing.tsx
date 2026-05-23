import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ShieldCheck, 
  Orbit, 
  Crown, 
  Check, 
  ArrowRight, 
  Plus, 
  Layout, 
  Search,
  Package as PackageIcon,
  MessageSquare,
  Sparkles,
  Lock,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { tools } from '../data/tools';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';

export default function MatrixPricing() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = React.useState<'plans' | 'custom'>('plans');
  const [selectedTools, setSelectedTools] = React.useState<string[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [requestSent, setRequestSent] = React.useState(false);

  // Pre-defined packages (System Bundles)
  const [systemPackages, setSystemPackages] = React.useState<any[]>([]);
  const [allTools, setAllTools] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchMatrixData = async () => {
      const [packSnap, toolsSnap] = await Promise.all([
        getDocs(query(collection(db, 'ai_packages'), where('type', '==', 'system'))),
        getDocs(collection(db, 'tools'))
      ]);
      
      const dbTools = toolsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      const combined = [...dbTools];
      tools.forEach(it => {
        if (!combined.find(ct => ct.id === it.id)) combined.push(it);
      });
      setAllTools(combined);
      setSystemPackages(packSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchMatrixData();
  }, []);

  const premiumTools = allTools.filter(t => t.isPremium || !t.isFree);

  const toggleTool = (id: string) => {
    setSelectedTools(prev => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  // Pricing Logic: $5 base + $2 per tool, but if it matches a system bundle, use that price
  const calculatePrice = () => {
    if (selectedTools.length === 0) return 0;
    
    // Check if this tool combo matches any system package exactly
    const fingerprint = selectedTools.sort().join('|');
    const matchingPackage = systemPackages.find(p => p.fingerprint === fingerprint);
    
    if (matchingPackage) return matchingPackage.price;
    
    return 5 + (selectedTools.length * 2.5);
  };

  const handleCreatePackage = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const fingerprint = selectedTools.sort().join('|');
      await addDoc(collection(db, 'ai_packages'), {
        name: `Custom Pack-${Math.random().toString(36).substring(7)}`,
        toolIds: selectedTools,
        price: calculatePrice(),
        type: 'custom',
        createdBy: user.uid,
        fingerprint,
        createdAt: serverTimestamp()
      });
      alert("Custom Matrix Package Synthesized! Admin will review for activation.");
      setSelectedTools([]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    try {
      await addDoc(collection(db, 'tool_requests'), {
        userId: user.uid,
        toolName: formData.get('toolName'),
        useCase: formData.get('useCase'),
        status: 'pending',
        timestamp: serverTimestamp()
      });
      setRequestSent(true);
      form.reset();
      setTimeout(() => setRequestSent(false), 5000);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePlanSelection = async (plan: { id: string, name: string, price: string }) => {
    if (!user) {
      alert("Please sign in to initiate access protocolos.");
      return;
    }

    setIsProcessing(true);
    try {
      await addDoc(collection(db, 'subscriptions'), {
        userId: user.uid,
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        status: 'active',
        createdAt: serverTimestamp(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
      });
      alert(`Synthesis complete! ${plan.name} access has been granted to your neural profile.`);
    } catch (e) {
      console.error(e);
      alert("Subscription protocol failed. Please re-try.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] pt-32 pb-24 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-x-0 top-0 h-[800px] bg-gradient-to-b from-indigo-500/10 via-purple-500/2 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20 space-y-4">
          <motion.div 
             initial={{ opacity: 0, scale: 0.8 }}
             animate={{ opacity: 1, scale: 1 }}
             className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em]"
          >
             <Crown className="w-3.5 h-3.5" />
             <span>Neural Access Protocols</span>
          </motion.div>
          <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter italic leading-none">
             The <span className="text-gradient from-indigo-400 to-purple-500">Subscription Matrix.</span>
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto font-medium text-lg leading-relaxed">
             Unlock restricted AI nodes with our unified access packages. Buy once, use everywhere within our secure terminal.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-16">
           <div className="bg-white/5 backdrop-blur-xl p-1.5 rounded-2xl border border-white/5 flex gap-2">
              <button 
                onClick={() => setActiveTab('plans')}
                className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  activeTab === 'plans' ? 'bg-white text-black shadow-xl scale-105' : 'text-slate-500 hover:text-white'
                }`}
              >
                 Bundled Plans
              </button>
              <button 
                onClick={() => setActiveTab('custom')}
                className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  activeTab === 'custom' ? 'bg-white text-black shadow-xl scale-105' : 'text-slate-500 hover:text-white'
                }`}
              >
                 Custom Architect
              </button>
           </div>
        </div>

        <AnimatePresence mode="wait">
           {activeTab === 'plans' ? (
             <motion.div 
               key="plans"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="grid grid-cols-1 md:grid-cols-3 gap-8"
             >
                {/* Standard Plans + Featured Packages */}
                <PlanCard 
                  name="Single Stream"
                  price="19"
                  desc="Access to any 3 Premium AI Nodes"
                  features={['Full API Integration', 'Neural Labs Priority', 'Basic Cloud Vault']}
                  onSelect={() => handlePlanSelection({ id: 'single_stream', name: 'Single Stream', price: '19' })}
                  isLoading={isProcessing}
                />
                <PlanCard 
                  name="AI Omniverse"
                  price="49"
                  desc="Full access to ALL category tools"
                  isPremium
                  features={['Unlimited Paid AI Access', 'Architect Early Access', 'Sovereign Priority', 'Custom Training Node']}
                  onSelect={() => handlePlanSelection({ id: 'omni_verse', name: 'AI Omniverse', price: '49' })}
                  isLoading={isProcessing}
                />
                <PlanCard 
                  name="Dev Core Pack"
                  price="29"
                  desc="Bundle of 5 dedicated Coding AIs"
                  features={['Coding Fixer Unlimited', 'System Diagnosis', 'Roadmap Pro', 'Git Syncing']}
                  onSelect={() => handlePlanSelection({ id: 'dev_core', name: 'Dev Core Pack', price: '29' })}
                  isLoading={isProcessing}
                />
             </motion.div>
           ) : (
             <motion.div 
               key="custom"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="grid grid-cols-1 lg:grid-cols-12 gap-10"
             >
                {/* Tool Selector */}
                <div className="lg:col-span-8 space-y-8">
                   <div className="relative">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input 
                        type="text"
                        placeholder="Search restricted tools..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/5 hover:border-white/10 p-6 pl-16 rounded-[2rem] text-white focus:outline-none focus:border-indigo-500/30 transition-all font-medium"
                      />
                   </div>

                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {premiumTools
                        .filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((tool) => (
                          <button
                            key={tool.id}
                            onClick={() => toggleTool(tool.id)}
                            className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group text-left ${
                              selectedTools.includes(tool.id) 
                                ? 'bg-indigo-500/10 border-indigo-500/40' 
                                : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                            }`}
                          >
                             <div className="flex flex-col h-full gap-4 relative z-10">
                                <div className="w-10 h-10 rounded-xl overflow-hidden grayscale group-hover:grayscale-0 transition-all">
                                   <img src={tool.image} alt={tool.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                   <h4 className="text-white font-black text-xs uppercase tracking-wider">{tool.name}</h4>
                                   <span className="text-[10px] text-slate-500 font-bold uppercase">{tool.category}</span>
                                </div>
                                {selectedTools.includes(tool.id) && (
                                  <div className="absolute top-0 right-0 w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center">
                                     <Check className="w-3 h-3 text-black" />
                                  </div>
                                )}
                             </div>
                          </button>
                        ))}
                   </div>
                </div>

                {/* Construction Summary */}
                <div className="lg:col-span-4">
                   <div className="sticky top-32 space-y-6">
                      <div className="bg-black/40 backdrop-blur-3xl border border-white/5 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
                         <h3 className="text-white font-black text-xl italic uppercase tracking-wider mb-8 flex items-center gap-3">
                            <PackageIcon className="w-6 h-6 text-indigo-400" />
                            Neural Bundle
                         </h3>
                         
                         <div className="space-y-4 mb-10 min-h-[100px]">
                            {selectedTools.length === 0 ? (
                              <div className="flex flex-col items-center justify-center py-10 opacity-20 text-center space-y-4">
                                 <Plus className="w-10 h-10 text-white" />
                                 <p className="text-[10px] font-black uppercase tracking-widest text-white leading-tight">Select Nodes to Begin Synthesis</p>
                              </div>
                            ) : (
                              selectedTools.map(id => (
                                <div key={id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                                   <span className="text-xs font-bold text-white uppercase tracking-wider">
                                     {allTools.find(t => t.id === id)?.name}
                                   </span>
                                   <button 
                                      onClick={() => toggleTool(id)}
                                      className="text-slate-600 hover:text-rose-500"
                                   >
                                      <Lock className="w-3.5 h-3.5" />
                                   </button>
                                </div>
                              ))
                            )}
                         </div>

                         <div className="pt-8 border-t border-white/5 space-y-4">
                            <div className="flex items-center justify-between">
                               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estimated Flux</span>
                               <span className="text-2xl font-black text-white italic">${calculatePrice()}<span className="text-xs text-slate-500">/mo</span></span>
                            </div>
                            <button 
                              disabled={selectedTools.length === 0 || isProcessing}
                              onClick={handleCreatePackage}
                              className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 text-white font-black rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_40px_rgba(79,70,229,0.3)] active:scale-95"
                            >
                               {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                               <span className="uppercase tracking-widest text-xs">Finalize Matrix</span>
                            </button>
                         </div>
                      </div>

                      {/* Request Form */}
                      <div className="bg-[#0c0c0c] border border-white/5 p-8 rounded-[3rem]">
                         <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] mb-4">Request Custom AI</h4>
                         <form onSubmit={submitRequest} className="space-y-4">
                            <input 
                              name="toolName"
                              required
                              placeholder="Tool Name or Service..."
                              className="w-full bg-black/50 border border-white/5 p-4 rounded-2xl text-xs text-white focus:border-indigo-500/50 outline-none"
                            />
                            <textarea 
                              name="useCase"
                              required
                              placeholder="Describe your use case..."
                              className="w-full h-24 bg-black/50 border border-white/5 p-4 rounded-2xl text-xs text-white focus:border-indigo-500/50 outline-none resize-none"
                            />
                            <button className="w-full py-4 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2">
                               {requestSent ? <Check className="w-4 h-4 text-emerald-500" /> : <MessageSquare className="w-4 h-4" />}
                               {requestSent ? 'Request Dispatched' : 'Submit Node Request'}
                            </button>
                         </form>
                      </div>
                   </div>
                </div>
             </motion.div>
           )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function PlanCard({ name, price, desc, features, isPremium, onSelect, isLoading }: { name: string, price: string, desc: string, features: string[], isPremium?: boolean, onSelect?: () => void, isLoading?: boolean }) {
  return (
    <div className={`p-10 rounded-[3.5rem] border flex flex-col relative overflow-hidden group ${
      isPremium ? 'bg-indigo-600 border-indigo-400 shadow-[0_0_60px_rgba(79,70,229,0.2)]' : 'bg-white/[0.02] border-white/5 hover:border-white/10'
    }`}>
      {isPremium && (
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-3xl rounded-full" />
      )}
      
      <div className="mb-8">
         <h3 className={`text-[10px] font-black uppercase tracking-[0.4em] mb-4 ${isPremium ? 'text-indigo-200' : 'text-indigo-400'}`}>{name}</h3>
         <div className="flex items-baseline gap-1">
            <span className={`text-5xl font-black italic tracking-tighter ${isPremium ? 'text-white' : 'text-white'}`}>${price}</span>
            <span className={`text-[10px] font-bold uppercase ${isPremium ? 'text-indigo-200' : 'text-slate-500'}`}>/month</span>
         </div>
         <p className={`mt-4 text-xs font-medium leading-relaxed ${isPremium ? 'text-indigo-100/70' : 'text-slate-500'}`}>{desc}</p>
      </div>

      <div className="flex-1 space-y-4 mb-10">
         {features.map((f, i) => (
           <div key={i} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPremium ? 'bg-white/20' : 'bg-emerald-500/10 border border-emerald-500/20'}`}>
                 <Check className={`w-3 h-3 ${isPremium ? 'text-white' : 'text-emerald-500'}`} />
              </div>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isPremium ? 'text-white' : 'text-slate-300'}`}>{f}</span>
           </div>
         ))}
      </div>

      <button 
        onClick={onSelect}
        disabled={isLoading}
        className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all disabled:opacity-50 ${
          isPremium ? 'bg-white text-black hover:bg-slate-100' : 'bg-white/5 text-white hover:bg-indigo-600 shadow-[0_0_20px_rgba(0,0,0,0.2)]'
        }`}
      >
         {isLoading ? (
           <Loader2 className="w-4 h-4 animate-spin" />
         ) : (
           <>Initiate Access <ArrowRight className="w-4 h-4" /></>
         )}
      </button>
    </div>
  );
}
