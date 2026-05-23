import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Zap, 
  Shield, 
  Star, 
  Globe, 
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  List,
  Sparkles,
  X,
  Tag,
  Cpu,
  SlidersHorizontal,
  ArrowUpDown,
  Heart
} from 'lucide-react';
import { tools as initialTools, AITool } from '../data/tools';
import ToolCard from './ToolCard';
import SkeletonCard from './SkeletonCard';
import { useAuth } from '../context/AuthContext';
import { soundService } from '../services/soundService';
import { GitCompare } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import NeuralStats from './NeuralStats';
import { getHostname } from '../lib/utils';
import { Building2, MousePointer2 } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export default function DirectoryPage({ onOpenCompare, compareTools, setCompareTools, setIsMatrixOpen }: { onOpenCompare: () => void, compareTools: any[], setCompareTools: React.Dispatch<React.SetStateAction<any[]>>, setIsMatrixOpen: React.Dispatch<React.SetStateAction<boolean>> }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile } = useAuth();
  const resultsRef = React.useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isNeuralSync, setIsNeuralSync] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(12);
  const [sortBy, setSortBy] = useState<'default' | 'rating' | 'trending' | 'name'>('default');
  const [isAdvFiltersOpen, setIsAdvFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: 'All',
    industry: 'All',
    modelType: 'All',
    tag: 'All',
    pricing: 'all',
    isVerified: false,
    favoritesOnly: false,
  });

  const handleLoadMore = () => {
    soundService.playSelect();
    setVisibleCount(prev => prev + 12);
  };

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    initialTools.forEach(t => t.tags?.forEach(tag => tags.add(tag)));
    return ['All', ...Array.from(tags).sort()];
  }, []);

  // Update search query from navigation state
  useEffect(() => {
    if (location.state?.q) {
      setSearchQuery(location.state.q);
      setIsLoading(false);
      
      // Attempt scroll with multiple frames to ensure DOM stabilization and route animation sync
      const performScroll = () => {
        if (resultsRef.current) {
          const headerOffset = 100; // Account for the sticky/fixed navbar
          const elementPosition = resultsRef.current.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'auto' // Use auto for 'direct' movement as requested
          });
        }
      };

      // Try immediately and with a small delay for route entry animation
      performScroll();
      const timer = setTimeout(performScroll, 100);
      const timer2 = setTimeout(performScroll, 300);
      
      // Clean up state
      window.history.replaceState({}, document.title);
      return () => {
        clearTimeout(timer);
        clearTimeout(timer2);
      };
    }
  }, [location.state]);

  // Simulated Loading Effect - Default for normal browsing
  useEffect(() => {
    if (!location.state?.q) {
      const timer = setTimeout(() => setIsLoading(false), 200);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const categories = useMemo(() => {
    const counts = initialTools.reduce((acc, tool) => {
      acc[tool.category] = (acc[tool.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return [
      { name: 'All', count: initialTools.length },
      ...Object.entries(counts).map(([name, count]) => ({ name, count }))
    ];
  }, []);

  const industries = useMemo(() => {
    const unique = Array.from(new Set(initialTools.map(t => t.industry).filter(Boolean)));
    return ['All', ...unique];
  }, []);

  const modelTypes = useMemo(() => {
    const unique = Array.from(new Set(initialTools.map(t => t.modelType).filter(Boolean)));
    return ['All', ...unique];
  }, []);

  const handleCompare = (tool: AITool) => {
    setCompareTools(prev => {
      const exists = prev.find(t => t.id === tool.id);
      if (exists) return prev.filter(t => t.id !== tool.id);
      if (prev.length >= 3) return prev;
      return [...prev, tool];
    });
  };

  const filteredTools = useMemo(() => {
    const results = initialTools.filter(tool => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.category.toLowerCase().includes(query) ||
        (tool.industry && tool.industry.toLowerCase().includes(query)) ||
        (tool.modelType && tool.modelType.toLowerCase().includes(query)) ||
        tool.tags.some(tag => tag.toLowerCase().includes(query));

      const matchesCategory = filters.category === 'All' || tool.category === filters.category;
      const matchesIndustry = filters.industry === 'All' || tool.industry === filters.industry;
      const matchesModelType = filters.modelType === 'All' || tool.modelType === filters.modelType;
      const matchesTag = filters.tag === 'All' || tool.tags.includes(filters.tag);
      
      let matchesPricing = true;
      if (filters.pricing === 'free') {
        matchesPricing = tool.isFree;
      } else if (filters.pricing === 'paid') {
        matchesPricing = !tool.isFree;
      }
      
      const matchesVerified = !filters.isVerified || (tool.isVerified || tool.rating >= 4.7);
      
      const matchesFavorites = !filters.favoritesOnly || (profile?.favorites && profile.favorites.includes(tool.id));

      return matchesSearch && matchesCategory && matchesIndustry && matchesModelType && matchesTag && matchesPricing && matchesVerified && matchesFavorites;
    });

    if (sortBy === 'rating') {
      return [...results].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'trending') {
      return [...results].sort((a, b) => {
        const trendA = a.isTrending ? 1 : 0;
        const trendB = b.isTrending ? 1 : 0;
        return trendB - trendA || b.rating - a.rating;
      });
    } else if (sortBy === 'name') {
      return [...results].sort((a, b) => a.name.localeCompare(b.name));
    } else if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return [...results].sort((a, b) => {
        const aNameMatch = a.name.toLowerCase().startsWith(query) ? 100 : a.name.toLowerCase().includes(query) ? 50 : 0;
        const bNameMatch = b.name.toLowerCase().startsWith(query) ? 100 : b.name.toLowerCase().includes(query) ? 50 : 0;
        
        const aTagMatch = a.tags.some(t => t.toLowerCase() === query) ? 30 : 0;
        const bTagMatch = b.tags.some(t => t.toLowerCase() === query) ? 30 : 0;

        const aScore = aNameMatch + aTagMatch + (a.rating * 2);
        const bScore = bNameMatch + bTagMatch + (b.rating * 2);

        return bScore - aScore;
      });
    }

    return results;
  }, [searchQuery, filters, sortBy, profile?.favorites]);

  return (
    <div className="min-h-screen pt-32 pb-20 relative overflow-hidden bg-transparent">
      <Helmet>
        <title>Neural Global Matrix | AI Protocol Directory | SmartAIFix</title>
        <meta name="description" content="Explore our massive index of 500,000+ AI tools and protocols. Filter by category, pricing, and industry to find the perfect AI solution." />
        <meta name="keywords" content="AI Directory, AI Search, Best AI Tools, Verified AI Protocols, Free AI Tools, Paid AI Solutions" />
        <meta property="og:title" content="SmartAIFix Global AI Directory" />
        <meta property="og:description" content="The world's most exhaustive AI tool database." />
        <meta property="og:type" content="website" />
      </Helmet>
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[150px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-8"
          >
            <div className="flex items-center gap-4 bg-white/80 backdrop-blur-3xl px-8 py-3.5 rounded-full border border-slate-200 shadow-2xl shadow-indigo-500/5">
              <Globe className="w-4 h-4 text-indigo-600 animate-spin-slow" />
              <div className="w-px h-4 bg-slate-200" />
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-600 italic">Neural_Protocol_v4.2.0</span>
            </div>
            
          <h1 className="text-5xl lg:text-8xl font-display font-black text-slate-900 tracking-tighter leading-[0.85] uppercase italic max-w-5xl mx-auto drop-shadow-sm">
              Neural <span className="text-indigo-600 lowercase">Global</span> Matrix
            </h1>

            <div className="text-slate-500 max-w-3xl mx-auto text-lg md:text-xl leading-relaxed font-medium tracking-tight px-10 border-l-[3px] border-indigo-600/20 py-8 italic relative">
              <div className="absolute top-0 left-0 w-16 h-[3px] bg-indigo-600" />
              Accessing 500,000+ AI Protocols. Our neural crawlers have indexed the entire global AI ecosystem with 100% data integrity.
              <br />
              <span className="text-indigo-600/60 font-black block mt-6 tracking-[0.2em] opacity-80 uppercase text-[10px] italic">(Duniya ka sab se bara AI khazana. 100% complete global AI data ab sirf SmartAIFix par mojud hai.)</span>
            </div>
          </motion.div>
        </div>

        {/* Quick Guide for Beginners */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-24 p-12 rounded-[3.5rem] bg-indigo-600 text-white relative overflow-hidden shadow-[0_32px_128px_-16px_rgba(79,70,229,0.3)] group"
        >
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex items-center gap-8">
              <div className="w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-3xl flex items-center justify-center border border-white/20 shadow-2xl">
                <Sparkles className="w-10 h-10 text-white animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-display font-black uppercase italic leading-none mb-1 tracking-tighter text-white">Initialization Phase?</h3>
                <p className="text-indigo-100 text-[13px] font-bold italic opacity-70 tracking-tight">Deploy our proprietary neural filters to isolate specific AI architectures within the global grid.</p>
              </div>
            </div>
            <Link to="/about" className="px-12 py-5 bg-white text-indigo-600 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] italic hover:scale-105 active:scale-95 transition-all shadow-xl">
              Access Onboarding Protocol
            </Link>
          </div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-5 blur-[100px] -mr-48 -mt-48 rounded-full" />
        </motion.div>

        <NeuralStats />

        {/* Trending Reel */}
        <div className="mb-24 pt-12">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-4">
              <Zap className="w-5 h-5 text-indigo-600 animate-pulse" />
              <h3 className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-900 italic leading-none">
                Neural: Trending Protocols
              </h3>
            </div>
            <div className="h-px flex-1 mx-12 bg-slate-100" />
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 italic">SYNC_LIVE</span>
          </div>
          <div className="flex gap-8 overflow-x-auto pb-12 no-scrollbar scroll-smooth">
            {initialTools.filter(t => t.isTrending).map((tool) => (
              <motion.div 
                key={tool.id}
                whileHover={{ y: -12, scale: 1.02 }}
                onClick={() => navigate(`/tool/${tool.id}`)}
                className="shrink-0 w-80 bg-white border border-slate-200 p-10 rounded-[3rem] cursor-pointer hover:border-indigo-500/30 hover:shadow-2xl transition-all group relative overflow-hidden backdrop-blur-xl"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
                      <img src={tool.cachedFavicon || `https://www.google.com/s2/favicons?domain=${new URL(tool.link).hostname}&sz=64`} alt="" className="w-8 h-8 grayscale-0" referrerPolicy="no-referrer" />
                    </div>
                    <div className="text-[9px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl italic">
                      Hot_Node
                    </div>
                  </div>
                  <h4 className="text-lg font-black uppercase tracking-tighter text-slate-900 mb-2 truncate italic group-hover:text-indigo-600 transition-colors">{tool.name}</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] truncate italic opacity-60 leading-none">{tool.category}</p>
                </div>
                <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-indigo-600/5 blur-3xl group-hover:bg-indigo-600/10 transition-all rounded-full" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Trending Categories Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-24">
           <motion.div 
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             className="md:col-span-2 bg-white p-12 rounded-[3.5rem] border border-slate-200 relative overflow-hidden shadow-2xl shadow-indigo-500/5"
           >
              <div className="relative z-10">
                <div className="flex items-center gap-6 mb-12">
                   <div className="p-5 bg-white text-black rounded-2xl shadow-2xl">
                      <Cpu className="w-8 h-8" />
                   </div>
                   <div className="flex flex-col">
                      <h3 className="text-3xl font-display font-black text-slate-900 italic uppercase leading-none tracking-tighter">Active Categories</h3>
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] mt-3 leading-none italic">Sector Dominance Matrix</p>
                   </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                   {[
                     { name: 'Neural LLM', growth: '+240%', icon: Zap },
                     { name: 'Diffusion', growth: '+180%', icon: Globe },
                     { name: 'Systems', growth: '+420%', icon: Cpu },
                     { name: 'Voice Core', growth: '+150%', icon: List }
                   ].map(arch => (
                     <div key={arch.name} className="p-8 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-indigo-500/30 transition-all shadow-xl">
                        <arch.icon className="w-6 h-6 text-slate-200 group-hover:text-indigo-600 mb-6 transition-colors duration-500" />
                        <div className="text-[12px] font-black text-slate-900 uppercase tracking-widest italic">{arch.name}</div>
                        <div className="text-[10px] font-black text-indigo-500 mt-3 tracking-[0.3em] font-mono">{arch.growth}</div>
                     </div>
                   ))}
                </div>
              </div>
              <div className="absolute -right-32 -bottom-32 w-80 h-80 bg-indigo-600/5 blur-[120px] rounded-full" />
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             className="bg-white p-12 rounded-[3.5rem] border border-slate-200 relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-indigo-500/5 group"
           >
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-600/[0.03] to-transparent pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-3xl font-display font-black text-slate-900 italic uppercase tracking-tighter mb-3 leading-none">Calibration</h3>
                <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.4em] mb-12 italic">Database Integrity Metrics</p>
                
                <div className="space-y-8">
                   {categories.slice(1, 5).map(cat => (
                     <div key={cat.name} className="flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-400 italic leading-none">{cat.name}</span>
                          <span className="text-[11px] font-black text-slate-900 italic leading-none font-mono">{cat.count} Nodes</span>
                        </div>
                        <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                            <motion.div 
                               initial={{ width: 0 }}
                               whileInView={{ width: `${(cat.count / initialTools.length) * 100}%` }}
                               transition={{ duration: 1.5, ease: "easeOut" }}
                               className="h-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.3)]"
                            />
                        </div>
                     </div>
                   ))}
                </div>
              </div>
              <button 
                onClick={() => soundService.playSelect()}
                className="w-full py-6 mt-12 bg-indigo-600 hover:bg-indigo-700 text-[11px] font-black uppercase tracking-[0.5em] text-white transition-all text-center rounded-2xl italic shadow-xl"
              >
                Access Network
              </button>
           </motion.div>
        </div>

        {/* Main Content Area with Sidebar */}
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Professional Sidebar Filter */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:w-80 shrink-0 space-y-10"
          >
            <div className="sticky top-32 space-y-10">
              {/* Search Core */}
              <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Universal Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-white border border-slate-200 rounded-3xl text-[11px] font-black uppercase tracking-widest text-slate-900 focus:outline-none focus:border-indigo-600 transition-all placeholder:text-slate-200 italic shadow-2xl"
                />
              </div>

              {/* Filter Rack */}
              <div className="bg-white/80 backdrop-blur-3xl border border-slate-200 rounded-[3.5rem] p-10 shadow-2xl space-y-12">
                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 mb-8 flex items-center gap-4 italic leading-none">
                    <LayoutGrid className="w-5 h-5" />
                    Neural Sectors
                  </h4>
                  <div className="space-y-3">
                    {categories.map((cat) => (
                      <button
                        key={cat.name}
                        onClick={() => { soundService.playSelect(); setFilters(prev => ({ ...prev, category: cat.name })); }}
                        className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all italic border ${
                          filters.category === cat.name 
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl' 
                          : 'text-slate-400 border-transparent hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="truncate pr-4">{cat.name}</span>
                        <span className={`text-[9px] font-mono ${filters.category === cat.name ? 'text-white/80' : 'text-slate-200'}`}>{cat.count}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 mb-8 flex items-center gap-4 italic leading-none">
                    <Zap className="w-5 h-5" />
                    Access Mode
                  </h4>
                  <div className="space-y-4">
                    {[
                      { value: 'all', label: 'All Protocols' },
                      { value: 'free', label: 'Open Access' },
                      { value: 'paid', label: 'Tiered Access' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => { soundService.playSelect(); setFilters(prev => ({ ...prev, pricing: opt.value })); }}
                        className={`w-full text-left px-6 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all italic border ${
                          filters.pricing === opt.value 
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl' 
                          : 'bg-slate-50 text-slate-400 border-transparent hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 mb-8 flex items-center gap-4 italic leading-none">
                    <Shield className="w-5 h-5" />
                    Filters & Toggles
                  </h4>
                  <div className="space-y-4">
                    <button
                      onClick={() => { soundService.playSelect(); setFilters(prev => ({ ...prev, isVerified: !prev.isVerified })); }}
                      className={`w-full flex items-center gap-5 px-6 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all italic border ${
                        filters.isVerified 
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-600 shadow-xl shadow-emerald-500/10' 
                        : 'bg-slate-50 border-transparent text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full ${filters.isVerified ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-200'}`} />
                      Verified Only
                    </button>

                    <button
                      onClick={() => { soundService.playSelect(); setFilters(prev => ({ ...prev, favoritesOnly: !prev.favoritesOnly })); }}
                      className={`w-full flex items-center gap-5 px-6 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all italic border ${
                        filters.favoritesOnly 
                        ? 'bg-indigo-50 border-indigo-100 text-indigo-600 shadow-xl shadow-indigo-500/10' 
                        : 'bg-slate-50 border-transparent text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      <Heart className={`w-[14px] h-[14px] ${filters.favoritesOnly ? 'fill-indigo-600 text-indigo-600' : 'text-slate-400'}`} />
                      Favorites Only ({profile?.favorites?.length || 0})
                    </button>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div>
                  <button
                    onClick={() => {
                      soundService.playSelect();
                      setIsAdvFiltersOpen(!isAdvFiltersOpen);
                    }}
                    className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all italic border ${
                      isAdvFiltersOpen 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-xl' 
                      : 'bg-slate-50 border-transparent text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <SlidersHorizontal className="w-4 h-4" />
                      Targeting Options
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-500 ${isAdvFiltersOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`} />
                  </button>

                  <AnimatePresence>
                    {isAdvFiltersOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-8 pt-8 overflow-hidden"
                      >
                        <div className="h-px bg-slate-100" />
                        
                        {/* Industry Select */}
                        <div className="space-y-4">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 flex items-center gap-4 italic leading-none">
                            <Building2 className="w-4 h-4 text-indigo-500" />
                            Industry Focus
                          </h4>
                          <div className="relative">
                            <select
                              value={filters.industry}
                              onChange={(e) => { soundService.playSelect(); setFilters(prev => ({ ...prev, industry: e.target.value })); }}
                              className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-wider text-slate-700 outline-none focus:border-indigo-600 transition-colors cursor-pointer italic appearance-none"
                            >
                              {industries.map(ind => (
                                <option key={ind} value={ind}>
                                  {ind === 'All' ? '⚡️ All Industries (Sari Sanaatein)' : ind}
                                </option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-slate-400">
                              <ChevronDown className="w-3.5 h-3.5" />
                            </div>
                          </div>
                          <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase italic leading-none">(Shoba-e-Mehnat ke mutabiq search karein)</p>
                        </div>

                        {/* Model Type select */}
                        <div className="space-y-4">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 flex items-center gap-4 italic leading-none">
                            <Cpu className="w-4 h-4 text-indigo-500" />
                            Model Architecture
                          </h4>
                          <div className="relative">
                            <select
                              value={filters.modelType}
                              onChange={(e) => { soundService.playSelect(); setFilters(prev => ({ ...prev, modelType: e.target.value })); }}
                              className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-wider text-slate-700 outline-none focus:border-indigo-600 transition-colors cursor-pointer italic appearance-none"
                            >
                              {modelTypes.map(mType => (
                                <option key={mType} value={mType}>
                                  {mType === 'All' ? '🧠 All Architectures (Sari Qismen)' : mType}
                                </option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-slate-400">
                              <ChevronDown className="w-3.5 h-3.5" />
                            </div>
                          </div>
                          <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase italic leading-none">(AI model ki sakht muntakhib karein)</p>
                        </div>

                        {/* Tags list */}
                        <div className="space-y-4">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 flex items-center gap-4 italic leading-none">
                            <Tag className="w-4 h-4 text-indigo-400" />
                            Neural Keywords
                          </h4>
                          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-2 no-scrollbar border border-slate-100 p-4 rounded-3xl bg-slate-50/50">
                            {allTags.map(tag => {
                              const isSelected = filters.tag === tag;
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => {
                                    soundService.playSelect();
                                    setFilters(prev => ({ ...prev, tag: isSelected ? 'All' : tag }));
                                  }}
                                  className={`px-3 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all italic border ${
                                    isSelected
                                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md scale-105'
                                    : 'bg-white border-slate-100 text-slate-400 hover:text-slate-900 shadow-sm'
                                  }`}
                                >
                                  {tag === 'All' ? '🌟 Show All' : `#${tag}`}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="h-px bg-slate-100" />

                <button 
                  onClick={() => {
                    soundService.playWhoosh();
                    setFilters({
                      category: 'All',
                      industry: 'All',
                      modelType: 'All',
                      tag: 'All',
                      pricing: 'all',
                      isVerified: false,
                      favoritesOnly: false,
                    });
                    setSearchQuery('');
                    setSortBy('default');
                  }}
                  className="w-full py-6 border border-slate-100 text-[10px] font-black uppercase tracking-[0.5em] text-slate-300 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100 rounded-2xl transition-all italic"
                >
                  Clear Directives
                </button>
              </div>

              {/* Stats Mini Rack */}
              <div className="bg-white border border-slate-200 rounded-[3.5rem] p-10 space-y-8 overflow-hidden relative group shadow-2xl">
                <div className="relative z-10 space-y-6">
                  <div className="flex justify-between items-end">
                    <div className="space-y-2">
                      <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.4em] italic leading-none opacity-60">Global Reach</p>
                      <p className="text-3xl font-display font-black text-slate-900 italic leading-none tracking-tighter">+124.5k Tools</p>
                    </div>
                    <Globe className="w-8 h-8 text-indigo-100 group-hover:scale-125 transition-transform duration-1000" />
                  </div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed italic opacity-80">
                    Our neural crawlers index 400+ new AI agents every 24 hours across 140 global sectors.
                  </p>
                </div>
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/5 blur-[80px] -mr-24 -mt-24 rounded-full group-hover:bg-indigo-600/10 transition-all duration-1000" />
              </div>
            </div>
          </motion.div>

          {/* Tools Grid Area */}
          <div ref={resultsRef} className="flex-1 space-y-12">
            {/* Search Context Header - User Requested Style */}
            {searchQuery && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col gap-6 mb-12"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="space-y-3">
                    <h2 className="text-5xl lg:text-6xl font-display font-black text-zinc-900 uppercase italic tracking-tighter leading-none">
                      Search <span className="text-indigo-600">Results</span>
                    </h2>
                    <div className="flex items-center gap-4 bg-indigo-50 border border-indigo-100 px-6 py-3 rounded-2xl w-fit">
                      <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
                      <span className="text-[11px] font-black uppercase tracking-[0.4em] text-indigo-900 italic">
                        Database: <span className="text-indigo-600">{searchQuery}</span>
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      soundService.playWhoosh();
                      setSearchQuery('');
                      // Also reset URL state if needed, but the primary goal is clearing UI
                    }}
                    className="px-10 py-5 bg-zinc-900 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.4em] hover:bg-rose-600 transition-all shadow-2xl hover:shadow-rose-500/20 active:scale-95 italic flex items-center gap-4"
                  >
                    <X className="w-4 h-4" />
                    Reset Search
                  </button>
                </div>
                <div className="h-px w-full bg-zinc-100" />
              </motion.div>
            )}

            {/* Control Bar (Simplified for list/grid toggle) */}
            <div className="flex flex-col sm:flex-row gap-6 items-center justify-between p-8 bg-white border border-slate-200 rounded-[3rem] shadow-2xl shadow-indigo-500/5">
              <div className="flex items-center gap-6 sm:ml-4">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_#10b981]" />
                <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-400 italic leading-none">Neural Matrix Online: Sequencing {filteredTools.length} Protocols</span>
              </div>
              <div className="flex items-center gap-6 w-full sm:w-auto justify-end">
                {/* Advanced Sort Selector */}
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 relative">
                  <ArrowUpDown className="w-3.5 h-3.5 text-indigo-600" />
                  <select 
                    value={sortBy} 
                    onChange={(e) => { soundService.playSelect(); setSortBy(e.target.value as any); }}
                    className="bg-transparent text-[9px] font-black uppercase tracking-widest text-slate-700 outline-none cursor-pointer italic font-mono appearance-none pr-4"
                  >
                    <option value="default">🧬 Default Grid</option>
                    <option value="rating">⭐️ Best Rated (Kamyab)</option>
                    <option value="trending">🔥 What's Hot (Trending)</option>
                    <option value="name">🔤 Alphabetical (A-Z)</option>
                  </select>
                </div>

                <div className="p-1.5 bg-slate-50 border border-slate-100 rounded-2xl flex gap-1.5">
                  <button 
                    onClick={() => { soundService.playSelect(); setViewMode('grid'); }}
                    className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white shadow-xl scale-110' : 'text-slate-300 hover:text-indigo-600'}`}
                  >
                    <LayoutGrid className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => { soundService.playSelect(); setViewMode('list'); }}
                    className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white shadow-xl scale-110' : 'text-slate-300 hover:text-indigo-600'}`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tools Display */}
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-2' : 'grid-cols-1'}`}>
                  {[...Array(6)].map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : filteredTools.length > 0 ? (
                <div className="space-y-16">
                  <motion.div 
                    layout
                    className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-2' : 'grid-cols-1'}`}
                  >
                    {filteredTools.slice(0, visibleCount).map((tool, idx) => (
                      <motion.div
                        key={tool.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ 
                          duration: 0.5,
                          delay: Math.min(idx % 12 * 0.05, 0.5),
                          ease: [0.16, 1, 0.3, 1] 
                        }}
                      >
                        <ToolCard 
                          tool={tool} 
                          onCompare={handleCompare}
                          isComparing={compareTools.some(t => t.id === tool.id)}
                          showAiDescription={isNeuralSync}
                        />
                      </motion.div>
                    ))}
                  </motion.div>

                  {visibleCount < filteredTools.length && (
                    <div className="flex justify-center pt-8">
                      <button
                onClick={handleLoadMore}
                className="group relative px-12 py-5 bg-indigo-600 rounded-[1.5rem] overflow-hidden transition-all hover:bg-indigo-700 shadow-xl"
              >
                <span className="relative z-10 text-[10px] font-black uppercase tracking-[0.4em] text-white italic flex items-center gap-4">
                  Sequence More Nodes
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-40 text-center bg-zinc-50 rounded-[3rem] border border-zinc-100 border-dashed relative overflow-hidden group">
                  <div className="relative z-10 max-w-xl mx-auto px-6">
                    <div className="w-24 h-24 bg-white rounded-3xl border border-zinc-100 flex items-center justify-center mx-auto mb-8 shadow-sm group-hover:scale-110 transition-transform">
                      <Search className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h2 className="text-3xl font-display font-bold text-zinc-900 uppercase italic tracking-tighter">Null Response</h2>
                    <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em] mt-4 italic">No protocols match your search filters in our neural archive.</p>
                    <p className="text-indigo-600 text-sm font-semibold tracking-tight mt-3 mb-12 italic">
                      (Koi AI tool nahi mila, aap saare filter aur search query ko neeche diye gaye button se reset kar sakte hain)
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      {searchQuery && (
                        <button 
                          onClick={() => {
                            soundService.playWhoosh();
                            setSearchQuery('');
                          }}
                          className="px-10 py-5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl italic flex items-center justify-center gap-3"
                        >
                          <X className="w-4 h-4" />
                          Reset Plain Search
                        </button>
                      )}
                      
                      <button 
                        onClick={() => {
                          soundService.playWhoosh();
                          setSearchQuery('');
                          setFilters({
                            category: 'All',
                            industry: 'All',
                            modelType: 'All',
                            tag: 'All',
                            pricing: 'all',
                            isVerified: false,
                            favoritesOnly: false,
                          });
                          setSortBy('default');
                        }}
                        className="px-10 py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl italic flex items-center justify-center gap-3 animate-pulse"
                      >
                        <SlidersHorizontal className="w-4 h-4" />
                        Reset All Filters (Reset Karein)
                      </button>
                    </div>
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-zinc-100/50 blur-[100px] -z-10 rounded-full" />
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Comparison Hub Overlay */}
        <AnimatePresence>
          {compareTools.length > 0 && (
            <motion.div
              initial={{ y: 150, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 150, opacity: 0 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[100] px-10 py-6 bg-white/90 backdrop-blur-3xl border border-slate-200 rounded-[2.5rem] shadow-2xl flex items-center gap-12"
            >
              <div className="flex -space-x-4">
                {compareTools.map((tool) => (
                  <motion.div
                    key={tool.id}
                    initial={{ scale: 0, x: -20 }}
                    animate={{ scale: 1, x: 0 }}
                    whileHover={{ y: -8, scale: 1.1 }}
                    className="w-16 h-16 rounded-2xl bg-white border-2 border-indigo-600 flex items-center justify-center p-3 relative group shadow-2xl"
                  >
                    <img 
                      src={tool.cachedFavicon || `https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`}
                      alt=""
                      className="w-full h-full object-contain grayscale-0 group-hover:scale-110 transition-transform"
                    />
                    <button 
                      onClick={() => handleCompare(tool)}
                      className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 hover:bg-rose-700 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
                {compareTools.length < 3 && (
                  <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center text-zinc-700 bg-white/5">
                    <Zap className="w-5 h-5 opacity-40" />
                  </div>
                )}
              </div>

              <div className="h-12 w-px bg-white/10" />

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-black uppercase tracking-[0.4em] text-indigo-600 italic leading-none">Neural Link Active</span>
                <span className="text-slate-900 text-[14px] font-black uppercase tracking-[0.2em] italic leading-none">{compareTools.length} / 3 Nodes Sequenced</span>
              </div>

              <button
                onClick={() => {
                  soundService.playWhoosh();
                  setIsMatrixOpen(true);
                }}
                disabled={compareTools.length < 2}
                className={`px-12 py-5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.4em] italic transition-all duration-500 ${
                  compareTools.length >= 2 
                    ? 'bg-indigo-600 text-white shadow-xl hover:scale-105 active:scale-95' 
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                Launch Matrix
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
