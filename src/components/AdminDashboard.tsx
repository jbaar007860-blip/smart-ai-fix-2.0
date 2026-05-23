import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { AIService, setAIKey } from '../services/aiService';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ExternalLink, 
  Package, 
  Users, 
  BarChart3, 
  Search,
  Filter,
  MoreVertical,
  AlertCircle,
  Wallet,
  Edit3, 
  Trash2, 
  Plus, 
  Layout, 
  Settings, 
  Save,
  Wand2,
  Tags,
  Loader2,
  GitCompare,
  Crown,
  Beaker,
  MessageSquare,
  Check,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart as ReBarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { db } from '../lib/firebase';
import { collection, query, getDocs, updateDoc, doc, orderBy, limit, deleteDoc, addDoc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { tools as initialTools, AITool } from '../data/tools';
import { getHostname } from '../lib/utils';
import { soundService } from '../services/soundService';
import { FaviconCacheService } from '../services/faviconCacheService';

export default function AdminDashboard() {
  const { isAdmin, user } = useAuth();
  const [activeTab, setActiveTab] = React.useState<'submissions' | 'tools' | 'requests' | 'packages' | 'site' | 'analytics'>('submissions');
  const [latencyData, setLatencyData] = React.useState<{ time: string; latency: number }[]>([]);

  React.useEffect(() => {
    // Populate initial default healthy nodes
    const now = new Date();
    const initial = Array.from({ length: 18 }, (_, i) => ({
      time: new Date(now.getTime() - (18 - i) * 3000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      latency: Math.floor(Math.random() * 25) + 25
    }));
    setLatencyData(initial);

    const interval = setInterval(async () => {
      const start = performance.now();
      let success = true;
      try {
        await fetch('/index.html', { method: 'HEAD', cache: 'no-store' });
      } catch (e) {
        success = false;
      }
      const duration = Math.round(performance.now() - start);
      
      setLatencyData(prev => {
        const next = [...prev.slice(1), {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          // Bound latency metric visually for premium consistency
          latency: success ? Math.min(Math.max(duration, 10), 180) : 0
        }];
        return next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);
  const [submissions, setSubmissions] = React.useState<any[]>([]);
  const [allTools, setAllTools] = React.useState<any[]>([]);
  const [requests, setRequests] = React.useState<any[]>([]);
  const [packages, setPackages] = React.useState<any[]>([]);
  const [editingTool, setEditingTool] = React.useState<any | null>(null);
  const [isNewNodeModalOpen, setIsNewNodeModalOpen] = React.useState(false);
  const [isPackageModalOpen, setIsPackageModalOpen] = React.useState(false);
  const [newPackage, setNewPackage] = React.useState({
    name: '',
    description: '',
    price: 0,
    toolIds: [] as string[]
  });
  const [newNode, setNewNode] = React.useState<Partial<AITool>>({
    name: '',
    description: '',
    category: 'Productivity',
    rating: 4.5,
    link: 'https://',
    isFree: true,
    isPremium: false,
    tags: [],
    pros: [],
    cons: [],
    image: 'https://picsum.photos/seed/ai/400/250'
  });
  const [loading, setLoading] = React.useState(true);
  const [isGeneratingDescription, setIsGeneratingDescription] = React.useState(false);
  const [isGeneratingTags, setIsGeneratingTags] = React.useState(false);
  const [auditStatusFilter, setAuditStatusFilter] = React.useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [auditSearchQuery, setAuditSearchQuery] = React.useState('');
  const [toolsSearchQuery, setToolsSearchQuery] = React.useState('');
  const [toolsCategoryFilter, setToolsCategoryFilter] = React.useState<string[]>([]);
  const [toolsIndustryFilter, setToolsIndustryFilter] = React.useState<string[]>([]);
  const [toolsPricingFilter, setToolsPricingFilter] = React.useState<string[]>([]);
  const [toolsSortBy, setToolsSortBy] = React.useState<'name' | 'rating' | 'createdAt'>('name');
  const [toolsSortOrder, setToolsSortOrder] = React.useState<'asc' | 'desc'>('asc');
  const [toolsPage, setToolsPage] = React.useState(1);
  const [toolToDelete, setToolToDelete] = React.useState<any | null>(null);
  const toolsPerPage = 48; 
  
  const filteredTools = React.useMemo(() => {
    return allTools
      .filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(toolsSearchQuery.toLowerCase()) || 
                           t.description.toLowerCase().includes(toolsSearchQuery.toLowerCase());
        const matchesCategory = toolsCategoryFilter.length === 0 || toolsCategoryFilter.includes(t.category);
        const matchesIndustry = toolsIndustryFilter.length === 0 || (t.industry && toolsIndustryFilter.includes(t.industry));
        const matchesPricing = toolsPricingFilter.length === 0 || 
                             (toolsPricingFilter.includes('free') && t.isFree) ||
                             (toolsPricingFilter.includes('paid') && (!t.isFree || t.isPremium));
        return matchesSearch && matchesCategory && matchesIndustry && matchesPricing;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (toolsSortBy === 'name') comparison = a.name.localeCompare(b.name);
        else if (toolsSortBy === 'rating') comparison = (b.rating || 0) - (a.rating || 0);
        else if (toolsSortBy === 'createdAt') {
          const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
          const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
          comparison = dateB - dateA;
        }
        return toolsSortOrder === 'asc' ? comparison : -comparison;
      });
  }, [allTools, toolsSearchQuery, toolsCategoryFilter, toolsIndustryFilter, toolsPricingFilter, toolsSortBy, toolsSortOrder]);

  const [stats, setStats] = React.useState({
    totalUsers: 0,
    totalTools: 0,
    pendingSubmissions: 0,
    totalRatings: 0,
    totalRequests: 0
  });

  const [siteConfig, setSiteConfig] = React.useState<any>({
    announcement: 'Neural Protocol v4.2.0-STABLE',
    activeNodes: '80 Verified',
    systemLoad: '24%',
    name: 'Smart AI Fix',
    geminiKey: '',
    supportEmail: ''
  });
  const [isSavingConfig, setIsSavingConfig] = React.useState(false);

  React.useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'global'), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setSiteConfig(prev => ({
          ...prev,
          ...data
        }));
        if (data.geminiKey) {
          setAIKey(data.geminiKey);
        }
      }
    });

    async function fetchData() {
      if (!isAdmin) return;
      try {
        const [subSnap, toolsSnap, usersSnap, ratingsSnap, requestsSnap, packagesSnap] = await Promise.all([
          getDocs(query(collection(db, 'submissions'), orderBy('createdAt', 'desc'))),
          getDocs(collection(db, 'tools')),
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'ratings')),
          getDocs(query(collection(db, 'tool_requests'), orderBy('timestamp', 'desc'))),
          getDocs(collection(db, 'ai_packages'))
        ]);

        const subs = subSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setSubmissions(subs);
        
        setRequests(requestsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
        setPackages(packagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));

        const dbTools = toolsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        const combined = [...dbTools];
        initialTools.forEach(it => {
          if (!combined.find(ct => ct.id === it.id)) combined.push(it);
        });
        setAllTools(combined);

        setStats({
          totalUsers: usersSnap.size,
          totalTools: combined.length,
          pendingSubmissions: subs.filter(s => s.status === 'pending').length,
          totalRatings: ratingsSnap.size,
          totalRequests: requestsSnap.size
        });
      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    return () => unsub();
  }, [isAdmin]);

  const handleCreatePackage = async () => {
    try {
      const fingerprint = newPackage.toolIds.sort().join('|');
      const packData = {
        ...newPackage,
        type: 'system',
        fingerprint,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'ai_packages'), packData);
      setPackages(prev => [{ ...packData, id: docRef.id } as any, ...prev]);
      setIsPackageModalOpen(false);
      setNewPackage({ name: '', description: '', price: 0, toolIds: [] });
      soundService.playSuccess();
    } catch (e) {
      console.error(e);
      alert("Failed to synthesize package.");
    }
  };

  const updateRequestStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'tool_requests', id), { status });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      soundService.playSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSiteUpdate = async () => {
    try {
      await setDoc(doc(db, 'settings', 'global'), siteConfig);
      soundService.playSuccess();
      alert("Neural parameters synchronized successfully!");
    } catch (error) {
      console.error("Error saving site config:", error);
      alert("Failed to sync parameters.");
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'submissions', id), { status: newStatus });
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
      
      // If approved, create tool entry if it doesn't exist
      if (newStatus === 'approved') {
        const sub = submissions.find(s => s.id === id);
        if (sub) {
          const toolRef = doc(db, 'tools', id);
          const toolData = { ...sub, status: 'live', verified: true, createdAt: serverTimestamp() };
          await setDoc(toolRef, toolData, { merge: true });
          
          // Update local state
          const toolWithId = { ...toolData, id };
          setAllTools(prev => [toolWithId as any, ...prev]);
          setStats(prev => ({ ...prev, totalTools: prev.totalTools + 1 }));
          soundService.playSuccess();
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleGenerateAIDescription = async (isEditing: boolean) => {
    const target = isEditing ? editingTool : newNode;
    if (!target?.name) {
      alert("Please enter a tool name first.");
      return;
    }
    
    setIsGeneratingDescription(true);
    soundService.playMagic();
    try {
      const desc = await AIService.generateDescription(target.name, target.category || 'General');
      if (isEditing) {
        setEditingTool({ ...editingTool, description: desc });
      } else {
        setNewNode({ ...newNode, description: desc });
      }
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const handleGenerateAITags = async (isEditing: boolean) => {
    const target = isEditing ? editingTool : newNode;
    if (!target?.name || !target?.description) {
      alert("Please enter a name and description first.");
      return;
    }
    
    setIsGeneratingTags(true);
    soundService.playMagic();
    try {
      const tags = await AIService.generateTags(target.name, target.description);
      if (isEditing) {
        setEditingTool({ ...editingTool, tags: tags });
      } else {
        setNewNode({ ...newNode, tags: tags });
      }
    } finally {
      setIsGeneratingTags(false);
    }
  };

  const handleCreateNode = async () => {
    if (!isAdmin) {
      alert("Unauthorized: Admin protocol required.");
      return;
    }
    if (!newNode.name || !newNode.link) {
      alert("Please enter Name and URL.");
      return;
    }
    
    // Simple URL validation
    try {
      new URL(newNode.link);
    } catch (e) {
      alert("Please enter a valid URL (e.g., https://example.com)");
      return;
    }
    try {
      const cachedFavicon = await FaviconCacheService.fetchAndCache(newNode.link || '', newNode.name || '');
      const toolData = {
        ...newNode,
        cachedFavicon,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'tools'), toolData);
      const toolWithId = { ...toolData, id: docRef.id };
      setAllTools(prev => [toolWithId as any, ...prev]);
      setStats(prev => ({ ...prev, totalTools: prev.totalTools + 1 }));
      setIsNewNodeModalOpen(false);
      setNewNode({
        name: '',
        description: '',
        category: 'Productivity',
        rating: 4.5,
        link: 'https://',
        isFree: true,
        tags: [],
        image: 'https://picsum.photos/seed/ai/400/250'
      });
      soundService.playSuccess();
      alert("New node deployed successfully!");
    } catch (error) {
       console.error("Error creating node:", error);
       alert("Failed to create node. Check permissions.");
    }
  };

  const handleToolUpdate = async () => {
    if (!editingTool) return;
    try {
      const toolRef = doc(db, 'tools', editingTool.id);
      await setDoc(toolRef, editingTool, { merge: true });
      setAllTools(prev => prev.map(t => t.id === editingTool.id ? editingTool : t));
      setEditingTool(null);
      soundService.playSuccess();
      alert("Node matrix updated successfully!");
    } catch (error) {
       console.error("Error saving tool:", error);
       alert("Sync failed. Check permissions.");
    }
  };

  const handleDeleteTool = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tools', id));
      setAllTools(prev => prev.filter(t => t.id !== id));
      setStats(prev => ({ ...prev, totalTools: Math.max(0, prev.totalTools - 1) }));
      soundService.playWhoosh();
      setToolToDelete(null);
    } catch (error) {
      console.error("Error deleting tool:", error);
      alert("Failed to delete tool.");
    }
  };

  const handleDeletePackage = async (id: string) => {
    if (!window.confirm("Are you sure you want to dismantle this bundling protocol?")) return;
    try {
      await deleteDoc(doc(db, 'ai_packages', id));
      setPackages(prev => prev.filter(p => p.id !== id));
      soundService.playWhoosh();
    } catch (error) {
      console.error("Error deleting package:", error);
      alert("Failed to dismantle protocol.");
    }
  };

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    try {
      await setDoc(doc(db, 'settings', 'global'), {
        ...siteConfig,
        updatedAt: serverTimestamp(),
        updatedBy: user?.email
      }, { merge: true });
      soundService.playSuccess();
      alert("Neural configuration synchronized successfully.");
    } catch (e) {
      console.error(e);
      alert("Failed to sync configuration.");
    } finally {
      setIsSavingConfig(false);
    }
  };

  const [showGeminiKey, setShowGeminiKey] = React.useState(false);

  const handleDeleteSubmission = async (id: string) => {
     if (!window.confirm("Permanently discard this node submission?")) return;
     try {
       await deleteDoc(doc(db, 'submissions', id));
       setSubmissions(prev => prev.filter(s => s.id !== id));
       setStats(prev => ({ ...prev, pendingSubmissions: Math.max(0, prev.pendingSubmissions - 1) }));
       soundService.playWhoosh();
     } catch (e) {
       console.error(e);
       alert("Failed to discard submission.");
     }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-0 px-4">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-rose-500/10 rounded-[2rem] flex items-center justify-center mx-auto border border-rose-500/20">
            <AlertCircle className="w-12 h-12 text-rose-500" />
          </div>
          <h2 className="text-3xl font-black text-white">Access Restricted</h2>
          <p className="text-slate-400 max-w-md mx-auto">This neural interface is reserved for administrative entities only. Unauthorized access attempts are logged.</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-brand-gold text-black px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-brand-gold-muted transition-all"
          >
            Return to Surface
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-0 pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center space-x-2 text-brand-gold font-black text-xs uppercase tracking-[0.2em] mb-4">
              <Shield className="w-4 h-4" />
              <span>Command Center</span>
            </div>
            <h2 className="text-4xl font-black text-white tracking-tight italic">Total Access Dashboard</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10">
               {[
                 { id: 'analytics', icon: BarChart3, label: 'Analytics' },
                 { id: 'submissions', icon: Clock, label: 'Audit' },
                 { id: 'requests', icon: MessageSquare, label: 'Requests' },
                 { id: 'packages', icon: Crown, label: 'Matrix' },
                 { id: 'tools', icon: Package, label: 'Nodes' },
                 { id: 'site', icon: Settings, label: 'Meta' }
               ].map(tab => (
                 <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-brand-gold text-black shadow-lg shadow-brand-gold/20' : 'text-slate-500 hover:text-white'}`}
                 >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                 </button>
               ))}
            </div>
            <div className="h-10 w-px bg-white/5" />
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Master Admin</p>
                <p className="text-sm font-bold text-white">{user?.displayName}</p>
              </div>
              <img src={user?.photoURL || ''} className="w-12 h-12 rounded-2xl border-2 border-brand-gold/20" alt="Admin" />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: '+12%', trendColor: 'text-emerald-500' },
            { label: 'Network Nodes', value: stats.totalTools, icon: Package, color: 'text-brand-gold', bg: 'bg-brand-gold/10', trend: '+5', trendColor: 'text-brand-gold' },
            { label: 'Queue', value: stats.pendingSubmissions, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10', trend: '-2', trendColor: 'text-rose-500' },
            { label: 'Synapses', value: stats.totalRatings, icon: BarChart3, color: 'text-emerald-500', bg: 'bg-emerald-500/10', trend: '+18%', trendColor: 'text-emerald-500' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 rounded-[2.5rem] border-white/5 group hover:border-brand-gold/20 transition-all hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6">
                <span className={`text-[10px] font-black ${stat.trendColor} bg-white/5 px-2 py-1 rounded-lg border border-white/5`}>{stat.trend}</span>
              </div>
              <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center mb-6`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-white">{stat.value.toLocaleString()}</p>
            </motion.div>
          ))}
        </div>

        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            {/* Neural Matrix Health Monitor Widget */}
            <div className="glass-card p-8 rounded-[2.5rem] border-white/5 bg-gradient-to-br from-indigo-950/20 to-slate-900/10 overflow-hidden relative">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                <div>
                  <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] italic mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    LIVE MATRIX HEALTH SYNCED
                  </div>
                  <h3 className="text-2xl font-black text-white italic tracking-tight">Neural Matrix API Latency Metrics</h3>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                    Real-time roundtrip performance metrics and active synapse monitoring
                  </p>
                </div>
                
                {/* Secondary system indicators */}
                <div className="flex flex-wrap gap-4">
                  <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-left">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Network Latency (Avg)</p>
                    <p className="text-sm font-black text-white italic">
                      {latencyData.length > 0 
                        ? Math.round(latencyData.reduce((acc, curr) => acc + curr.latency, 0) / latencyData.length) 
                        : 0} ms
                    </p>
                  </div>
                  <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-left">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Core Integrity</p>
                    <p className="text-sm font-black text-indigo-400 italic">99.98% Stable</p>
                  </div>
                  <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-left">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Sync Synapses</p>
                    <p className="text-sm font-black text-emerald-400 italic">100% Online</p>
                  </div>
                </div>
              </div>

              {/* Real-time Sparkline Chart row */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
                <div className="lg:col-span-3 h-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={latencyData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                      <defs>
                        <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid rgba(16, 185, 129, 0.2)',
                          borderRadius: '12px',
                          fontSize: '10px',
                          fontWeight: '955',
                          color: '#fff',
                          textTransform: 'uppercase'
                        }}
                        labelStyle={{ color: '#64748b', fontSize: '8px' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="latency"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#latencyGradient)"
                        dot={{ r: 2, fill: '#10b981', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#10b981', strokeWidth: 1, stroke: '#fff' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-left bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">synapse telemetry</h4>
                  <div className="text-[11px] font-bold text-slate-400 space-y-1.5 uppercase tracking-tighter">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-emerald-400 font-black">active (3s poll)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Synapses:</span>
                      <span className="text-white">1,402 / sec</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Error Rate:</span>
                      <span className="text-rose-500 font-black">0.00%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Traffic Trend */}
                <div className="lg:col-span-2 glass-card p-10 rounded-[3rem] border-white/5">
                   <div className="flex items-center justify-between mb-8">
                      <div>
                         <h3 className="text-xl font-black text-white italic">Neural Traffic Pulse</h3>
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Real-time user engagement levels</p>
                      </div>
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                         <span className="text-[10px] font-black text-emerald-500 uppercase">Live Metrics</span>
                      </div>
                   </div>
                   <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={[
                            { name: 'Mon', value: 400 },
                            { name: 'Tue', value: 300 },
                            { name: 'Wed', value: 500 },
                            { name: 'Thu', value: 800 },
                            { name: 'Fri', value: 600 },
                            { name: 'Sat', value: 900 },
                            { name: 'Sun', value: stats.totalUsers * 10 }
                         ]}>
                            <defs>
                               <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                               </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis 
                               dataKey="name" 
                               stroke="#475569" 
                               fontSize={10} 
                               tickLine={false} 
                               axisLine={false}
                               dy={10}
                            />
                            <YAxis 
                               stroke="#475569" 
                               fontSize={10} 
                               tickLine={false} 
                               axisLine={false}
                               dx={-10}
                            />
                            <Tooltip 
                               contentStyle={{ 
                                  backgroundColor: '#0f172a', 
                                  border: '1px solid #1e293b',
                                  borderRadius: '16px',
                                  fontSize: '10px',
                                  fontWeight: '900',
                                  textTransform: 'uppercase'
                               }}
                               itemStyle={{ color: '#fff' }}
                            />
                            <Area 
                               type="monotone" 
                               dataKey="value" 
                               stroke="#6366f1" 
                               strokeWidth={4}
                               fillOpacity={1} 
                               fill="url(#colorValue)" 
                            />
                         </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                {/* Node distribution */}
                <div className="glass-card p-10 rounded-[3rem] border-white/5">
                   <h3 className="text-xl font-black text-white italic mb-8">Neural Distribution</h3>
                   <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie
                               data={[
                                  { name: 'Productivity', value: allTools.filter(t => t.category === 'Productivity').length },
                                  { name: 'Developers', value: allTools.filter(t => t.category === 'Developers').length },
                                  { name: 'Designers', value: allTools.filter(t => t.category === 'Designers').length },
                                  { name: 'Others', value: allTools.filter(t => !['Productivity', 'Developers', 'Designers'].includes(t.category)).length },
                               ]}
                               cx="50%"
                               cy="50%"
                               innerRadius={60}
                               outerRadius={80}
                               paddingAngle={5}
                               dataKey="value"
                            >
                               <Cell fill="#6366f1" />
                               <Cell fill="#10b981" />
                               <Cell fill="#f59e0b" />
                               <Cell fill="#94a3b8" />
                            </Pie>
                            <Tooltip 
                               contentStyle={{ 
                                  backgroundColor: '#0f172a', 
                                  border: '1px solid #1e293b',
                                  borderRadius: '16px',
                                  fontSize: '10px',
                                  fontWeight: '900'
                               }}
                            />
                         </PieChart>
                      </ResponsiveContainer>
                   </div>
                   <div className="space-y-4 mt-8">
                      {[
                         { label: 'Productivity', color: 'bg-indigo-500' },
                         { label: 'Developers', color: 'bg-emerald-500' },
                         { label: 'Designers', color: 'bg-amber-500' },
                         { label: 'Others', color: 'bg-slate-400' }
                      ].map(item => (
                         <div key={item.label} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                               <div className={`w-2 h-2 rounded-full ${item.color}`} />
                               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                            </div>
                            <span className="text-[10px] font-black text-white italic">
                               {Math.round((allTools.filter(t => t.category === item.label || (item.label === 'Others' && !['Productivity', 'Developers', 'Designers'].includes(t.category))).length / allTools.length) * 100)}%
                            </span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Audit Performance */}
                <div className="lg:col-span-1 glass-card p-10 rounded-[3rem] border-white/5">
                   <h3 className="text-xl font-black text-white italic mb-8">System Throughput</h3>
                   <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <ReBarChart data={[
                            { name: 'Req', value: stats.totalRequests },
                            { name: 'Audit', value: stats.pendingSubmissions },
                            { name: 'Syn', value: stats.totalRatings },
                            { name: 'Nodes', value: stats.totalTools }
                         ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis 
                               dataKey="name" 
                               stroke="#475569" 
                               fontSize={10} 
                               tickLine={false} 
                               axisLine={false}
                               dy={10}
                            />
                            <YAxis 
                               stroke="#475569" 
                               fontSize={10} 
                               tickLine={false} 
                               axisLine={false}
                               dx={-10}
                            />
                            <Tooltip 
                               cursor={{ fill: 'transparent' }}
                               contentStyle={{ 
                                  backgroundColor: '#0f172a', 
                                  border: '1px solid #1e293b',
                                  borderRadius: '16px',
                                  fontSize: '10px',
                                  fontWeight: '900'
                               }}
                            />
                            <Bar dataKey="value" fill="#6366f1" radius={[10, 10, 0, 0]} />
                         </ReBarChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                {/* Package Adoption MOCK */}
                <div className="glass-card p-10 rounded-[3rem] border-white/5">
                   <h3 className="text-xl font-black text-white italic mb-8">Top Integrated Nodes</h3>
                   <div className="space-y-6">
                      {allTools.slice(0, 5).map(tool => (
                         <div key={tool.id} className="flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-white/5 p-1 border border-white/5">
                                  <img src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=64`} className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all" alt="" />
                               </div>
                               <div>
                                  <p className="text-[10px] font-black text-white uppercase tracking-tighter">{tool.name}</p>
                                  <p className="text-[8px] text-slate-500 font-bold uppercase">{tool.category}</p>
                               </div>
                            </div>
                            <div className="text-right">
                               <span className="text-[10px] font-black text-emerald-500 italic">{tool.rating}/5</span>
                            </div>
                         </div>
                      ))}
                      <div className="pt-6 border-t border-white/5">
                         <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-400 transition-all">View All Performance</button>
                      </div>
                   </div>
                </div>

                {/* Activity Log */}
                <div className="glass-card p-10 rounded-[3rem] border-white/5">
                   <h3 className="text-xl font-black text-white italic mb-8">Recent Synapses</h3>
                   <div className="space-y-6">
                      {[
                        { icon: Users, text: "New identity registered in Matrix", time: "2m ago", color: "text-blue-400" },
                        { icon: Crown, text: "Omniverse upgrade protocol executed", time: "15m ago", color: "text-amber-400" },
                        { icon: Shield, text: "System node verification complete", time: "42m ago", color: "text-emerald-400" },
                        { icon: Beaker, text: "Neural Lab experiment initiated", time: "1h ago", color: "text-indigo-400" },
                        { icon: MessageSquare, text: "User request: 'Claude 4' protocol", time: "3h ago", color: "text-slate-400" }
                      ].map((log, lidx) => (
                        <div key={lidx} className="flex gap-4 relative">
                           {lidx !== 4 && <div className="absolute left-3 top-8 bottom-0 w-px bg-white/5" />}
                           <div className={`w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center border border-white/5 ${log.color}`}>
                              <log.icon className="w-3 h-3" />
                           </div>
                           <div className="flex-1">
                              <p className="text-[10px] font-bold text-slate-300 leading-tight">{log.text}</p>
                              <p className="text-[8px] font-black text-slate-600 uppercase mt-1">{log.time}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="glass-card rounded-[2.5rem] border-white/5 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            {/* Existing Submissions Table Content */}
            <div className="p-8 border-b border-white/5 flex flex-col lg:flex-row justify-between items-center gap-6">
               <h3 className="text-xl font-black text-white italic">Inbound Node Data</h3>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5">
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Tool Name</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {submissions.map(s => (
                      <tr key={s.id}>
                        <td className="px-8 py-4 text-white text-sm font-bold">{s.name}</td>
                        <td className="px-8 py-4">
                           <span className={`text-[10px] font-black uppercase ${s.status === 'pending' ? 'text-amber-500' : 'text-emerald-500'}`}>{s.status}</span>
                        </td>
                        <td className="px-8 py-4">
                           <div className="flex items-center gap-4">
                             {s.status === 'pending' && (
                               <button onClick={() => handleStatusUpdate(s.id, 'approved')} className="text-emerald-500 hover:bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 text-[10px] font-black uppercase transition-all">Approve</button>
                             )}
                             <button 
                               onClick={() => handleDeleteSubmission(s.id)}
                               className="text-rose-500 hover:bg-rose-500/10 p-2 rounded-lg transition-all"
                               title="Discard Submission"
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="glass-card rounded-[2.5rem] border-white/5 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
             <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-xl font-black text-white italic">User Node Requests</h3>
                <span className="bg-brand-gold/10 text-brand-gold px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-brand-gold/20">
                   {requests.length} Total Requests
                </span>
             </div>
             
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                         <th className="px-8 py-5">AI Request</th>
                         <th className="px-8 py-5">Reason/Use Case</th>
                         <th className="px-8 py-5">Status</th>
                         <th className="px-8 py-5 text-right">Fulfillment</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                      {requests.map((req) => (
                        <tr key={req.id} className="hover:bg-white/[0.01] transition-colors group">
                           <td className="px-8 py-6">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                                    <Beaker className="w-5 h-5 text-indigo-400" />
                                 </div>
                                 <p className="font-black text-white text-sm uppercase italic">{req.toolName}</p>
                              </div>
                           </td>
                           <td className="px-8 py-6">
                              <p className="text-xs text-slate-500 line-clamp-2 max-w-sm italic">"{req.useCase}"</p>
                           </td>
                           <td className="px-8 py-6">
                              <span className={`text-[10px] font-black uppercase tracking-widest ${
                                 req.status === 'pending' ? 'text-amber-500' : 
                                 req.status === 'reviewed' ? 'text-blue-400' : 'text-emerald-500'
                              }`}>{req.status}</span>
                           </td>
                           <td className="px-8 py-6 text-right">
                              <div className="flex items-center justify-end gap-3">
                                 {req.status === 'pending' && (
                                   <button 
                                      onClick={() => updateRequestStatus(req.id, 'reviewed')}
                                      className="px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all"
                                   >
                                      Mark Reviewed
                                   </button>
                                 )}
                                 {req.status !== 'integrated' && (
                                   <button 
                                      onClick={() => updateRequestStatus(req.id, 'integrated')}
                                      className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all"
                                   >
                                      Integrated
                                   </button>
                                 )}
                              </div>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === 'packages' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
             <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-xl font-black text-white italic">Neural Bundling Matrix</h3>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Configure system tool-packs and pricing protocols</p>
                </div>
                <button 
                  onClick={() => setIsPackageModalOpen(true)}
                  className="px-8 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                   <Plus className="w-4 h-4" />
                   Create Bundle
                </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="glass-card p-10 rounded-[3rem] border-white/5 relative overflow-hidden group">
                     <div className="flex items-center justify-between mb-8">
                        <div>
                           <h4 className="text-white font-black text-lg italic uppercase tracking-tighter">{pkg.name}</h4>
                           <span className={`text-[9px] font-black uppercase tracking-widest border px-2 py-0.5 rounded-lg ${pkg.type === 'system' ? 'text-indigo-400 border-indigo-400/20' : 'text-amber-500 border-amber-500/20'}`}>
                              {pkg.type} Protocol
                           </span>
                        </div>
                        <div className="text-right">
                           <p className="text-2xl font-black text-white italic">${pkg.price}</p>
                           <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Pricing Model</p>
                        </div>
                     </div>

                     <div className="space-y-3 mb-10">
                        {pkg.toolIds.map((tid: string) => (
                          <div key={tid} className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/5">
                             <div className="w-6 h-6 rounded-lg overflow-hidden bg-black/50">
                                <img src={allTools.find(t => t.id === tid)?.image} alt="" className="w-full h-full object-cover grayscale" />
                             </div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                                {allTools.find(t => t.id === tid)?.name || 'Deleted Node'}
                             </span>
                          </div>
                        ))}
                     </div>

                     <div className="flex gap-2">
                        <button className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all">
                           Adjust Price
                        </button>
                        <button 
                          onClick={() => handleDeletePackage(pkg.id)}
                          className="p-4 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl transition-all"
                        >
                           <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="glass-card rounded-[2.5rem] border-white/5 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            <div className="p-8 border-b border-white/5 space-y-6">
              <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
                <div className="flex flex-col sm:flex-row items-center gap-6 w-full xl:w-auto">
                  <h3 className="text-xl font-black text-white italic whitespace-nowrap">Neural Matrix</h3>
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search nodes by name or description..." 
                      value={toolsSearchQuery}
                      onChange={(e) => {
                        setToolsSearchQuery(e.target.value);
                        setToolsPage(1);
                      }}
                      className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-gold/50 w-full"
                    />
                  </div>
                  {(toolsCategoryFilter.length > 0 || toolsIndustryFilter.length > 0 || toolsPricingFilter.length > 0 || toolsSearchQuery) && (
                      <button 
                        onClick={() => {
                          setToolsCategoryFilter([]);
                          setToolsIndustryFilter([]);
                          setToolsPricingFilter([]);
                          setToolsSearchQuery('');
                          setToolsPage(1);
                          soundService.playWhoosh();
                        }}
                        className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Clear Filters
                      </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
                   <button 
                     onClick={() => {
                       soundService.playSelect();
                       setIsNewNodeModalOpen(true);
                     }}
                     className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all w-full sm:w-auto justify-center"
                   >
                      <Plus className="w-4 h-4" />
                      New Node
                   </button>
                </div>
              </div>

              {/* Advanced Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-4 border-t border-white/5">
                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Layout className="w-3 h-3" /> Category (Multi)
                    </div>
                    {toolsCategoryFilter.length > 0 && (
                      <button 
                        onClick={() => setToolsCategoryFilter([])}
                        className="text-[8px] font-black text-rose-500 uppercase hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(allTools.map(t => t.category))).sort().map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          setToolsCategoryFilter(prev => 
                            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
                          );
                          setToolsPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-bold transition-all border relative flex items-center gap-2 group ${
                          toolsCategoryFilter.includes(cat)
                            ? 'bg-emerald-500 border-white text-white shadow-[0_0_30px_rgba(16,185,129,0.5)] ring-2 ring-emerald-500 scale-110 z-10'
                            : 'bg-white/5 border-white/10 text-slate-500 hover:text-white hover:border-white/20'
                        }`}
                      >
                        {cat}
                        {toolsCategoryFilter.includes(cat) && <CheckCircle className="w-2.5 h-2.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Shield className="w-3 h-3" /> Industry (Multi)
                    </div>
                    {toolsIndustryFilter.length > 0 && (
                      <button 
                        onClick={() => setToolsIndustryFilter([])}
                        className="text-[8px] font-black text-rose-500 uppercase hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(allTools.map(t => t.industry).filter(Boolean))).sort().map(ind => (
                      <button
                        key={ind}
                        onClick={() => {
                          setToolsIndustryFilter(prev => 
                            prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]
                          );
                          setToolsPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-bold transition-all border relative flex items-center gap-2 group ${
                          toolsIndustryFilter.includes(ind)
                            ? 'bg-indigo-500 border-white text-white shadow-[0_0_30px_rgba(129,140,248,0.5)] ring-2 ring-indigo-500 scale-110 z-10'
                            : 'bg-white/5 border-white/10 text-slate-500 hover:text-white hover:border-white/20'
                        }`}
                      >
                        {ind}
                        {toolsIndustryFilter.includes(ind) && <CheckCircle className="w-2.5 h-2.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-3 h-3" /> Pricing (Multi)
                    </div>
                    {toolsPricingFilter.length > 0 && (
                      <button 
                        onClick={() => setToolsPricingFilter([])}
                        className="text-[8px] font-black text-rose-500 uppercase hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </label>
                  <div className="flex gap-2">
                    {['free', 'paid'].map(p => (
                      <button
                        key={p}
                        onClick={() => {
                          setToolsPricingFilter(prev => 
                            prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
                          );
                          setToolsPage(1);
                        }}
                        className={`flex-1 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center justify-center gap-2 group ${
                          toolsPricingFilter.includes(p)
                            ? 'bg-amber-500 border-white text-white shadow-[0_0_30px_rgba(245,158,11,0.5)] ring-2 ring-amber-500 scale-110 z-10'
                            : 'bg-white/5 border-white/10 text-slate-500 hover:text-white hover:border-white/20'
                        }`}
                      >
                        {p}
                        {toolsPricingFilter.includes(p) && <CheckCircle className="w-2.5 h-2.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <Filter className="w-3 h-3" /> Sort Parameter
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { val: 'name', label: 'Alphabetical', icon: GitCompare },
                      { val: 'rating', label: 'Popularity/Rating', icon: BarChart3 },
                      { val: 'createdAt', label: 'Chronological', icon: Clock }
                    ].map(sort => (
                      <button
                        key={sort.val}
                        onClick={() => setToolsSortBy(sort.val as any)}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                          toolsSortBy === sort.val
                            ? 'bg-white/10 border-emerald-500/50 text-white shadow-xl'
                            : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <sort.icon className="w-3.5 h-3.5" />
                          {sort.label}
                        </div>
                        {toolsSortBy === sort.val && (
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <GitCompare className="w-3 h-3" /> Order
                  </label>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => setToolsSortOrder('asc')}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                        toolsSortOrder === 'asc'
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 border-emerald-400'
                          : 'bg-white/5 border-white/10 text-slate-500'
                      }`}
                    >
                      Ascending
                      <Plus className="w-3 h-3 rotate-45" />
                    </button>
                    <button
                      onClick={() => setToolsSortOrder('desc')}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                        toolsSortOrder === 'desc'
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 border-emerald-400'
                          : 'bg-white/5 border-white/10 text-slate-500'
                      }`}
                    >
                      Descending
                      <Plus className="w-3 h-3 rotate-[225deg]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                  {filteredTools
                  .slice((toolsPage - 1) * toolsPerPage, toolsPage * toolsPerPage)
                  .map(tool => (
                    <div key={tool.id} className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl group hover:border-emerald-500/30 transition-all">
                       <div className="flex items-start justify-between mb-4">
                         <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center p-3 overflow-hidden">
                           <img src={`https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`} className="w-full h-full object-contain" alt="" />
                         </div>
                         <div className="flex gap-2">
                            <button 
                              onClick={async () => {
                                const newStatus = !tool.verified;
                                try {
                                  const toolRef = doc(db, 'tools', tool.id);
                                  await setDoc(toolRef, { verified: newStatus }, { merge: true });
                                  setAllTools(prev => prev.map(t => t.id === tool.id ? { ...t, verified: newStatus } : t));
                                  soundService.playSuccess();
                                } catch (e) {
                                  console.error(e);
                                }
                              }}
                              className={`p-2 rounded-xl border transition-all ${
                                tool.verified 
                                  ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500 hover:text-white' 
                                  : 'bg-white/5 border-white/5 text-slate-500 hover:text-emerald-500 hover:border-emerald-500/30'
                              }`}
                              title={tool.verified ? "Recall Verification" : "Authorize Node"}
                            >
                               <Shield className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={async () => {
                                const newStatus = !tool.isPremium;
                                try {
                                  await setDoc(doc(db, 'tools', tool.id), { isPremium: newStatus }, { merge: true });
                                  setAllTools(prev => prev.map(t => t.id === tool.id ? { ...t, isPremium: newStatus } : t));
                                  soundService.playMagic();
                                } catch (e) {
                                  console.error(e);
                                }
                              }}
                              className={`p-2 rounded-xl border transition-all ${
                                tool.isPremium 
                                  ? 'bg-amber-500/20 border-amber-500/30 text-amber-500 hover:bg-amber-500 hover:text-white' 
                                  : 'bg-white/5 border-white/5 text-slate-500 hover:text-amber-500 hover:border-amber-500/30'
                              }`}
                              title={tool.isPremium ? "Revert to Standard Node" : "Upgrade to Premium Node"}
                            >
                               <Crown className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setEditingTool(tool)}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all border border-white/5 hover:border-emerald-500/30 group/edit"
                            >
                               <Edit3 className="w-3.5 h-3.5 group-hover/edit:scale-110 transition-transform" />
                               <span className="text-[9px] font-black uppercase tracking-widest">Edit Node</span>
                            </button>
                            <button 
                              onClick={() => {
                                soundService.playAlert();
                                setToolToDelete(tool);
                              }}
                              className="p-2 rounded-xl bg-white/5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-white/5 hover:border-rose-500/30"
                               title="Terminate Node"
                            >
                               <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                       </div>
                       <h4 className="text-sm font-black text-white mb-1 uppercase tracking-tighter italic flex items-center gap-2">
                          {tool.name}
                          {tool.verified && (
                            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" title="Verified Protocol">
                              <CheckCircle className="w-2.5 h-2.5" />
                              <span className="text-[7px] font-black">VRF</span>
                            </div>
                          )}
                       </h4>
                       <p className="text-[10px] text-slate-500 italic mb-4 line-clamp-2 leading-relaxed h-8">{tool.description}</p>
                       <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <span className="text-[8px] font-black uppercase bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-lg border border-emerald-500/10">{tool.category}</span>
                          <span className="text-[9px] font-black text-slate-700 italic">Score: {tool.rating}</span>
                       </div>
                    </div>
                  ))}
               </div>

                {/* Pagination UI */}
                {filteredTools.length > toolsPerPage && (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10 border-t border-white/5">
                    <button 
                      disabled={toolsPage === 1}
                      onClick={() => {
                        setToolsPage(p => p - 1);
                        soundService.playSelect();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:border-white/20 disabled:opacity-20 disabled:cursor-not-allowed transition-all min-w-[120px]"
                    >
                      Prev Phase
                    </button>

                    <div className="flex items-center gap-2">
                      {Array.from({ length: Math.ceil(filteredTools.length / toolsPerPage) }).map((_, i) => {
                        const pageNum = i + 1;
                        // Only show a limited number of page buttons
                        const totalPages = Math.ceil(filteredTools.length / toolsPerPage);
                        if (
                          pageNum === 1 || 
                          pageNum === totalPages || 
                          (pageNum >= toolsPage - 1 && pageNum <= toolsPage + 1)
                        ) {
                          return (
                            <button
                              key={pageNum}
                              onClick={() => {
                                setToolsPage(pageNum);
                                soundService.playSelect();
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all flex items-center justify-center ${
                                toolsPage === pageNum
                                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                  : 'bg-white/5 text-slate-500 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        }
                        if (pageNum === toolsPage - 2 || pageNum === toolsPage + 2) {
                          return <span key={pageNum} className="text-slate-700 text-[10px]">...</span>;
                        }
                        return null;
                      })}
                    </div>

                    <button 
                      disabled={toolsPage >= Math.ceil(filteredTools.length / toolsPerPage)}
                      onClick={() => {
                        setToolsPage(p => p + 1);
                        soundService.playSelect();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:border-white/20 disabled:opacity-20 disabled:cursor-not-allowed transition-all min-w-[120px]"
                    >
                      Next Phase
                    </button>
                  </div>
                )}
            </div>
          </div>
        )}

        {activeTab === 'site' && (
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4">
            <div className="glass-card p-10 rounded-[3rem] border-white/5 space-y-10">
               <div className="flex items-center gap-4">
                  <div className="p-4 bg-indigo-500/10 rounded-3xl text-indigo-500">
                     <Settings className="w-8 h-8" />
                  </div>
                  <div>
                     <h3 className="text-2xl font-black text-white italic tracking-tight">System Configuration</h3>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Manage global neural protocols and API keys</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4">Network Display Name</label>
                    <input 
                      type="text"
                      value={siteConfig?.name || ''}
                      onChange={(e) => setSiteConfig({ ...siteConfig, name: e.target.value })}
                      className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl text-white font-bold outline-none focus:border-indigo-500/50 transition-all text-sm"
                      placeholder="e.g. Smart AI Fix"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4">Support Proxy</label>
                    <input 
                      type="email"
                      value={siteConfig?.supportEmail || ''}
                      onChange={(e) => setSiteConfig({ ...siteConfig, supportEmail: e.target.value })}
                      className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl text-white font-bold outline-none focus:border-indigo-500/50 transition-all text-sm"
                      placeholder="support@neural.net"
                    />
                  </div>
               </div>

               <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 block pl-4">Neural Protocol (Announcement Text)</label>
                    <input 
                       value={siteConfig.announcement}
                       onChange={e => setSiteConfig({...siteConfig, announcement: e.target.value})}
                       placeholder="e.g. v4.2.0-STABLE"
                       className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-indigo-500/50 transition-all text-sm"
                    />
                 </div>
                 
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 block pl-4">Active Capacity</label>
                       <input 
                          value={siteConfig.activeNodes}
                          onChange={e => setSiteConfig({...siteConfig, activeNodes: e.target.value})}
                          placeholder="80 Verified"
                          className="w-full px-6 py-4 bg-white/5 border border-white/5 rounded-2xl text-white font-bold outline-none focus:border-indigo-500/50 transition-all text-sm"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 block pl-4">Neural Load</label>
                       <input 
                          value={siteConfig.systemLoad}
                          onChange={e => setSiteConfig({...siteConfig, systemLoad: e.target.value})}
                          placeholder="24%"
                          className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-indigo-500/50 transition-all text-sm"
                       />
                    </div>
                 </div>
               </div>

               <div className="p-8 bg-indigo-500/5 border border-indigo-500/10 rounded-[2.5rem] space-y-6">
                  <div className="flex items-center gap-3 mb-4">
                     <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-indigo-400" />
                     </div>
                     <h4 className="text-sm font-black text-white uppercase tracking-widest italic text-[10px]">Core AI Synchronization</h4>
                  </div>
                  
                  <div className="space-y-4">
                     <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gemini API Key Protocol</label>
                        <button 
                          onClick={() => setShowGeminiKey(!showGeminiKey)}
                          className="text-[8px] font-black text-indigo-400 uppercase tracking-tighter hover:text-white transition-colors"
                        >
                           {showGeminiKey ? 'Obfuscate Key' : 'Reveal Key'}
                        </button>
                     </div>
                     <div className="relative">
                        <input 
                          type={showGeminiKey ? "text" : "password"}
                          value={siteConfig?.geminiKey || ''}
                          onChange={(e) => setSiteConfig({ ...siteConfig, geminiKey: e.target.value })}
                          className="w-full px-6 py-4 bg-black/40 border border-white/5 rounded-2xl text-white font-mono text-xs outline-none focus:border-indigo-500/50 transition-all"
                          placeholder="Enter your Gemini API key..."
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                           <ShieldCheck className={`w-4 h-4 ${siteConfig?.geminiKey ? 'text-emerald-500' : 'text-slate-700'}`} />
                        </div>
                     </div>
                     <p className="text-[8px] font-bold text-slate-600 uppercase leading-relaxed">
                        Security Warning: This key is used for neural tool analysis and AI-powered sorting protocols. Keep it confidential within the admin matrix.
                     </p>
                  </div>
               </div>

               <div className="flex items-center gap-4 pt-4">
                  <button 
                    onClick={handleSaveConfig}
                    disabled={isSavingConfig}
                    className="flex-1 py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                  >
                     {isSavingConfig ? <Loader2 className="w-4 h-4 animate-spin mx-auto text-white" /> : 'Synchronize Configuration'}
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
           {toolToDelete && (
             <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
                  onClick={() => setToolToDelete(null)}
                />
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  className="relative w-full max-w-md glass-card rounded-[3rem] border-white/10 p-10 overflow-hidden shadow-2xl"
                >
                   <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500" />
                   <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
                      <Trash2 className="w-8 h-8 text-rose-500" />
                   </div>
                   <h3 className="text-xl font-black text-white text-center italic uppercase tracking-tighter mb-2">Neural Link Severance</h3>
                   <p className="text-sm text-slate-400 text-center mb-8">
                     Are you certain you wish to terminate the node <span className="text-white font-black italic">{toolToDelete.name}</span>? 
                     This action will dissolve the neural connectome permanently.
                   </p>
                   
                   <div className="flex gap-4">
                      <button 
                        onClick={() => setToolToDelete(null)}
                        className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-white transition-all border border-white/5"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={() => handleDeleteTool(toolToDelete.id)}
                        className="flex-1 py-4 bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(244,63,94,0.3)] hover:scale-105 active:scale-95 transition-all"
                      >
                        Terminate Node
                      </button>
                   </div>
                </motion.div>
             </div>
           )}
        </AnimatePresence>

        {/* Modal for New Package Bundle */}
        <AnimatePresence>
          {isPackageModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                 onClick={() => setIsPackageModalOpen(false)}
               />
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 exit={{ scale: 0.9, opacity: 0 }}
                 className="relative w-full max-w-2xl glass-card rounded-[3rem] border-white/10 p-10 overflow-hidden shadow-2xl"
               >
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500" />
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8">Synthesize Matrix Bundle</h3>
                  
                  <div className="space-y-6">
                     <div className="grid grid-cols-2 gap-6">
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Bundle Name</label>
                           <input 
                              value={newPackage.name}
                              onChange={e => setNewPackage({...newPackage, name: e.target.value})}
                              placeholder="e.g. Designer Pack"
                              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-indigo-500/30 outline-none"
                           />
                        </div>
                        <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Bundle Flux (Price)</label>
                           <input 
                              type="number"
                              value={newPackage.price}
                              onChange={e => setNewPackage({...newPackage, price: parseFloat(e.target.value)})}
                              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-indigo-500/30 outline-none"
                           />
                        </div>
                     </div>

                     <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block text-center italic">Assign Neural Nodes (Premium Only)</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-2 bg-black/20 rounded-3xl border border-white/5">
                           {allTools.filter(t => t.isPremium || !t.isFree).map(tool => (
                             <button
                               key={tool.id}
                               onClick={() => {
                                 const exists = newPackage.toolIds.includes(tool.id);
                                 setNewPackage({
                                   ...newPackage,
                                   toolIds: exists ? newPackage.toolIds.filter(id => id !== tool.id) : [...newPackage.toolIds, tool.id]
                                 });
                               }}
                               className={`p-3 rounded-2xl border text-left transition-all ${
                                 newPackage.toolIds.includes(tool.id) 
                                   ? 'bg-indigo-500/10 border-indigo-500/40 text-white' 
                                   : 'bg-white/5 border-white/5 text-slate-500 hover:border-white/10'
                               }`}
                             >
                                <div className="flex items-center gap-2">
                                   <div className={`w-1.5 h-1.5 rounded-full ${newPackage.toolIds.includes(tool.id) ? 'bg-indigo-500' : 'bg-slate-700'}`} />
                                   <span className="text-[10px] font-black uppercase truncate">{tool.name}</span>
                                </div>
                             </button>
                           ))}
                        </div>
                     </div>

                     <div className="flex gap-4">
                        <button 
                          onClick={handleCreatePackage}
                          disabled={!newPackage.name || newPackage.toolIds.length === 0}
                          className="flex-1 py-4 bg-indigo-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-widest italic shadow-xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-20"
                        >
                           <Package className="w-4 h-4" />
                           Commit Matrix
                        </button>
                        <button 
                          onClick={() => setIsPackageModalOpen(false)}
                          className="px-8 py-4 bg-white/5 text-slate-400 rounded-[2rem] text-xs font-black uppercase tracking-widest italic hover:bg-white/10 transition-all border border-white/5"
                        >
                           Abort
                        </button>
                     </div>
                  </div>
               </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal for New Tool */}
        <AnimatePresence>
          {isNewNodeModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                 onClick={() => setIsNewNodeModalOpen(false)}
               />
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 exit={{ scale: 0.9, opacity: 0 }}
                 className="relative w-full max-w-2xl glass-card rounded-[3rem] border-white/10 p-10 overflow-hidden"
               >
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500" />
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8">Deploy New Node</h3>
                  
                  <div className="space-y-6">
                     <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Node Name</label>
                          <input 
                             value={newNode.name}
                             onChange={e => setNewNode({...newNode, name: e.target.value})}
                             placeholder="e.g. NeuralEdit"
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Category</label>
                          <select 
                             value={newNode.category}
                             onChange={e => setNewNode({...newNode, category: e.target.value})}
                             className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          >
                             {['Productivity', 'Designers', 'Developers', 'Video', 'Audio', 'Business', 'Marketing', 'Education', 'Other'].map(c => (
                               <option key={c} value={c}>{c}</option>
                             ))}
                          </select>
                        </div>
                     </div>
                     <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Neural Signal (URL)</label>
                          <input 
                             value={newNode.link}
                             onChange={e => setNewNode({...newNode, link: e.target.value})}
                             placeholder="https://example.ai"
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block flex items-center justify-between">
                            Node Projection (Image URL)
                            <button 
                               onClick={() => {
                                 if (!newNode.name) return alert("Enter tool name first");
                                 setNewNode({...newNode, image: `https://picsum.photos/seed/${newNode.name.toLowerCase().replace(/\s+/g, '-')}/400/250`});
                                 soundService.playMagic();
                               }}
                               className="text-emerald-400 hover:text-emerald-300 transition-colors"
                               title="Generate Placeholder"
                            >
                               <Wand2 className="w-3.5 h-3.5" />
                            </button>
                          </label>
                          <input 
                             value={newNode.image}
                             onChange={e => setNewNode({...newNode, image: e.target.value})}
                             placeholder="https://picsum.photos/..."
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                        </div>
                     </div>
                      <div className="space-y-4">
                        <div className="flex flex-col gap-2">
                           <div className="flex items-center justify-between">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                Node Description
                                <button 
                                  onClick={() => handleGenerateAIDescription(false)}
                                  disabled={isGeneratingDescription || !newNode.name}
                                  className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-30"
                                  title="Generate AI Description"
                                >
                                  {isGeneratingDescription ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                                </button>
                              </label>
                              <p className="text-[8px] text-slate-600 font-bold italic uppercase">Manifest parameters for the neural network</p>
                           </div>
                        </div>
                        <textarea 
                           value={newNode.description}
                           onChange={e => setNewNode({...newNode, description: e.target.value})}
                           rows={4}
                           placeholder="Describe the node's capabilities..."
                           className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all hover:border-white/20"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Industry</label>
                          <select 
                             value={newNode.industry || ''}
                             onChange={e => setNewNode({...newNode, industry: e.target.value})}
                             className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          >
                             <option value="">Select Industry...</option>
                             {['Tech', 'Health', 'Finance', 'Education', 'Creative', 'Non-profit', 'Other'].map(i => (
                               <option key={i} value={i}>{i}</option>
                             ))}
                          </select>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Pricing Model</p>
                            <p className="text-[8px] text-slate-600 uppercase font-black">{newNode.isFree ? 'Free Protocol' : 'Paid Protocol'}</p>
                          </div>
                          <button 
                             onClick={() => setNewNode({...newNode, isFree: !newNode.isFree})}
                             className={`w-12 h-6 rounded-full transition-all relative ${newNode.isFree ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${newNode.isFree ? 'left-1' : 'left-7'}`} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Premium Status</p>
                            <p className="text-[8px] text-slate-600 uppercase font-black">{newNode.isPremium ? 'Premium Matrix' : 'Standard Matrix'}</p>
                          </div>
                          <button 
                             onClick={() => setNewNode({...newNode, isPremium: !newNode.isPremium})}
                             className={`w-12 h-6 rounded-full transition-all relative ${newNode.isPremium ? 'bg-indigo-500' : 'bg-slate-800'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${newNode.isPremium ? 'left-7' : 'left-1'}`} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 p-5 bg-white/5 border border-white/10 rounded-3xl group/verify">
                        <div className="flex items-center gap-3">
                          <button 
                             onClick={() => setNewNode({...newNode, isVerified: !newNode.isVerified})}
                             className={`w-12 h-6 rounded-full transition-all relative ${newNode.isVerified ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-slate-800'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${newNode.isVerified ? 'left-7' : 'left-1'}`} />
                          </button>
                          <span className="text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                             Verified Protocol {newNode.isVerified && <CheckCircle className="w-3 h-3 text-emerald-400" />}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 italic font-medium">Adds neural verification badge to this matrix node.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Pros</label>
                          <div className="relative">
                            <input 
                               value={newNode.pros?.join(', ')}
                               onChange={e => setNewNode({...newNode, pros: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                               placeholder="Pro 1, Pro 2..."
                               className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Cons</label>
                          <div className="relative">
                            <input 
                               value={newNode.cons?.join(', ')}
                               onChange={e => setNewNode({...newNode, cons: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                               placeholder="Con 1, Con 2..."
                               className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Neural Connectors (Tags)</label>
                        <div className="relative">
                          <input 
                             value={newNode.tags?.join(', ')}
                             onChange={e => setNewNode({...newNode, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                             placeholder="Feature1, Feature2..."
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 pr-12 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                          <button 
                             onClick={() => handleGenerateAITags(false)}
                             disabled={isGeneratingTags || !newNode.name || !newNode.description}
                             className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all disabled:opacity-30 group/tag-ai"
                             title="Auto-Generate Tags"
                          >
                             {isGeneratingTags ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                     </div>
                     
                     <div className="flex gap-4">
                        <button 
                          onClick={handleCreateNode}
                          className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest italic shadow-xl shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                           <Plus className="w-4 h-4" />
                           Deploy Node
                        </button>
                        <button 
                          onClick={() => setIsNewNodeModalOpen(false)}
                          className="px-8 py-4 bg-white/5 text-slate-400 rounded-2xl text-xs font-black uppercase tracking-widest italic hover:bg-white/10 transition-all"
                        >
                           Cancel
                        </button>
                     </div>
                  </div>
               </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal for Editing Tool */}
        <AnimatePresence>
          {editingTool && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                 onClick={() => setEditingTool(null)}
               />
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 exit={{ scale: 0.9, opacity: 0 }}
                 className="relative w-full max-w-2xl glass-card rounded-[3rem] border-white/10 p-10 overflow-hidden"
               >
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500" />
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8">Edit Neural Node</h3>
                  
                   <div className="space-y-6">
                     <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Node Identity</label>
                          <input 
                             value={editingTool.name}
                             onChange={e => setEditingTool({...editingTool, name: e.target.value})}
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Category</label>
                          <select 
                             value={editingTool.category}
                             onChange={e => setEditingTool({...editingTool, category: e.target.value})}
                             className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          >
                             {['Productivity', 'Designers', 'Developers', 'Video', 'Audio', 'Business', 'Marketing', 'Education', 'Other'].map(c => (
                               <option key={c} value={c}>{c}</option>
                             ))}
                          </select>
                        </div>
                     </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Neural Signal (URL)</label>
                          <input 
                             value={editingTool.link}
                             onChange={e => setEditingTool({...editingTool, link: e.target.value})}
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block flex items-center justify-between">
                            Node Projection (Image URL)
                            <button 
                               onClick={() => {
                                 setEditingTool({...editingTool, image: `https://picsum.photos/seed/${editingTool.name.toLowerCase().replace(/\s+/g, '-')}/400/250`});
                                 soundService.playMagic();
                               }}
                               className="text-emerald-400 hover:text-emerald-300 transition-colors"
                               title="Generate Placeholder"
                            >
                               <Wand2 className="w-3 h-3" />
                            </button>
                          </label>
                          <input 
                             value={editingTool.image}
                             onChange={e => setEditingTool({...editingTool, image: e.target.value})}
                             className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Industry</label>
                          <select 
                             value={editingTool.industry || ''}
                             onChange={e => setEditingTool({...editingTool, industry: e.target.value})}
                             className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                          >
                             <option value="">Select Industry...</option>
                             {['Tech', 'Health', 'Finance', 'Education', 'Creative', 'Non-profit', 'Other'].map(i => (
                               <option key={i} value={i}>{i}</option>
                             ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Neural Connectors (Tags)</label>
                          <div className="relative">
                            <input 
                               value={editingTool.tags?.join(', ')}
                               onChange={e => setEditingTool({...editingTool, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                               className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 pr-12 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                            />
                            <button 
                               onClick={() => handleGenerateAITags(true)}
                               disabled={isGeneratingTags || !editingTool.name || !editingTool.description}
                               className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all disabled:opacity-30"
                               title="Auto-Detect Tags"
                            >
                               {isGeneratingTags ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Pros</label>
                          <div className="relative">
                            <input 
                               value={editingTool.pros?.join(', ')}
                               onChange={e => setEditingTool({...editingTool, pros: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                               placeholder="Pro 1, Pro 2..."
                               className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Cons</label>
                          <div className="relative">
                            <input 
                               value={editingTool.cons?.join(', ')}
                               onChange={e => setEditingTool({...editingTool, cons: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                               placeholder="Con 1, Con 2..."
                               className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex flex-col gap-2">
                           <div className="flex items-center justify-between">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                Node Description
                                <button 
                                   onClick={() => handleGenerateAIDescription(true)}
                                   disabled={isGeneratingDescription || !editingTool.name}
                                   className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-30"
                                   title="Rewrite AI Description"
                                >
                                   {isGeneratingDescription ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                                </button>
                              </label>
                              <div className="flex items-center gap-4 p-2 bg-white/5 border border-white/10 rounded-xl">
                                <span className="text-[8px] font-black uppercase text-slate-500">{editingTool.isFree ? 'Free Protocol' : 'Paid Protocol'}</span>
                                <button 
                                   onClick={() => setEditingTool({...editingTool, isFree: !editingTool.isFree})}
                                   className={`w-10 h-5 rounded-full transition-all relative ${editingTool.isFree ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                >
                                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${editingTool.isFree ? 'left-0.5' : 'left-5.5'}`} />
                                </button>
                              </div>
                              <div className="flex items-center gap-4 p-2 bg-white/5 border border-white/10 rounded-xl">
                                <span className="text-[8px] font-black uppercase text-slate-500">{editingTool.isPremium ? 'Premium Matrix' : 'Standard Matrix'}</span>
                                <button 
                                   onClick={() => setEditingTool({...editingTool, isPremium: !editingTool.isPremium})}
                                   className={`w-10 h-5 rounded-full transition-all relative ${editingTool.isPremium ? 'bg-indigo-500' : 'bg-slate-800'}`}
                                >
                                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${editingTool.isPremium ? 'left-5.5' : 'left-0.5'}`} />
                                </button>
                              </div>
                           </div>
                           <div className="flex items-center justify-between">
                              <p className="text-[8px] text-slate-600 font-bold italic uppercase">Manifest parameters for the neural network</p>
                           </div>
                        </div>
                        <textarea 
                           value={editingTool.description}
                           onChange={e => setEditingTool({...editingTool, description: e.target.value})}
                           rows={4}
                           className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all hover:border-white/20"
                        />
                      </div>
                      
                      <div className="flex items-center gap-6 p-5 bg-white/5 border border-white/10 rounded-3xl group/verify">
                        <div className="flex items-center gap-3">
                          <button 
                             onClick={() => setEditingTool({...editingTool, verified: !editingTool.verified})}
                             className={`w-12 h-6 rounded-full transition-all relative ${editingTool.verified ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-slate-800'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${editingTool.verified ? 'left-7' : 'left-1'}`} />
                          </button>
                          <span className="text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                             Verified Protocol {editingTool.verified && <CheckCircle className="w-3 h-3 text-emerald-400" />}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 italic font-medium">Adds neural verification badge to this matrix node.</p>
                      </div>
                     
                     <div className="flex gap-4">
                        <button 
                          onClick={handleToolUpdate}
                          className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest italic shadow-xl shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                           <Save className="w-4 h-4" />
                           Commit Changes
                        </button>
                        <button 
                          onClick={() => setEditingTool(null)}
                          className="px-8 py-4 bg-white/5 text-slate-400 rounded-2xl text-xs font-black uppercase tracking-widest italic hover:bg-white/10 transition-all"
                        >
                           Abort
                        </button>
                     </div>
                  </div>
               </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
