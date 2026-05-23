import React from 'react';
import { Search, TrendingUp, Zap, Shield, ArrowRight, Sparkles, ChevronRight, Tag, GitCompare, X, Heart, Globe, Target, Mic, MicOff, Loader2, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { soundService } from '../services/soundService';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { tools as fallbackTools } from '../data/tools';
import { getHostname } from '../lib/utils';

interface HeroProps {
  onSearch: (query: string) => void;
  onFilterToggle: (filter: 'verified' | 'favorites') => void;
  onPricingToggle: (pricing: 'all' | 'free' | 'paid') => void;
  onTagSelect: (tag: string | null) => void;
  onClearFilters: () => void;
  filters: { pricing: 'all' | 'free' | 'paid'; verified: boolean; tag: string | null; favorites: boolean };
  availableTags: string[];
  selectedCount: number;
  onOpenCompare: () => void;
  searchQuery: string;
  onOracleSearch?: (query: string) => void;
}

export default function Hero({ 
  onSearch, 
  onFilterToggle, 
  onPricingToggle,
  onTagSelect, 
  onClearFilters, 
  filters, 
  availableTags, 
  selectedCount, 
  onOpenCompare, 
  searchQuery, 
  onOracleSearch 
}: HeroProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isTagsVisible, setIsTagsVisible] = React.useState(false);
  const [searchMode, setSearchMode] = React.useState<'local' | 'ai'>('local');
  const [isListening, setIsListening] = React.useState(false);

  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Neural Voice Synthesis is not supported in this architecture.');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      soundService.playWhoosh();
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onSearch(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const [trendingNodes, setTrendingNodes] = React.useState<any[]>([]);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Fetch trending nodes from Firestore dynamically
  React.useEffect(() => {
    async function loadTrending() {
      try {
        const q = query(collection(db, 'tools'), orderBy('rating', 'desc'), limit(15));
        const snap = await getDocs(q);
        const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (fetched.length > 0) {
          setTrendingNodes(fetched);
        } else {
          setTrendingNodes(fallbackTools.slice(0, 15));
        }
      } catch (e) {
        console.warn("Using fallback nodes for trending bar:", e);
        setTrendingNodes(fallbackTools.slice(0, 15));
      }
    }
    loadTrending();
  }, []);

  // Handle clicks outside container
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const autocompleteResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    return trendingNodes.filter(node => 
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.category.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 6);
  }, [searchQuery, trendingNodes]);

  const [headlineIndex, setHeadlineIndex] = React.useState(0);
  const headlines = ['Engineer', 'Synthesize', 'Imagine', 'Automate', 'Orchestrate'];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % headlines.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    soundService.playWhoosh();
    
    if (searchMode === 'ai' && onOracleSearch) {
      onOracleSearch(searchQuery);
      // Ensure the oracle section is reached immediately
      const oracleSection = document.getElementById('oracle');
      if (oracleSection) {
        oracleSection.scrollIntoView({ behavior: 'auto' });
      }
    } else {
      // For local search on home page, scroll to results section
      const resultsSection = document.getElementById('directory');
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'auto' });
      } else {
        // Fallback for cases where element might not be rendered yet or on other pages if Hero is reused
        navigate('/directory', { state: { q: searchQuery } });
      }
    }
  };

  return (
    <section className="relative pt-32 pb-40 overflow-hidden bg-transparent" id="hero">
      {/* Neural Background Elements - Enhanced Depth */}
      <div className="absolute inset-0 -z-10 bg-mesh opacity-5" />
      <div className="absolute inset-0 -z-10 mix-blend-overlay opacity-20 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {/* Animated Ambient Glows */}
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.15, 0.1] 
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] bg-indigo-600/20 blur-[100px] rounded-full will-change-transform"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.05, 1],
            opacity: [0.05, 0.08, 0.05] 
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-[-10%] right-[10%] w-[400px] h-[400px] bg-brand-gold/5 blur-[80px] rounded-full will-change-transform"
        />
        
        {/* Scanning Line Animation - Optimized */}
        <motion.div 
          animate={{ translateY: ['-100%', '800%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent opacity-20 z-0 will-change-transform"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <div className="flex flex-col items-center mb-12">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="px-5 py-2 bg-white/5 border border-white/5 rounded-full flex items-center gap-3 shadow-2xl backdrop-blur-xl group hover:border-indigo-500/30 transition-all cursor-default"
            >
              <div className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]"></span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-white transition-colors leading-none italic">Neural Protocol v4.0.1 Active</span>
            </motion.div>
          </div>
          
          <div className="relative mb-10 max-w-5xl mx-auto">
            <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[8rem] font-display font-black text-slate-900 tracking-tighter leading-[0.8] select-none">
              <motion.span 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="block uppercase italic"
              >
                The Ultimate
              </motion.span>
              <motion.span 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="block italic text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 via-indigo-800 to-indigo-900 hover:from-indigo-500 hover:to-indigo-700 transition-all duration-1000 lowercase pb-4"
              >
                AI Directory.
              </motion.span>
            </h1>
          </div>
          
          <p className="max-w-2xl mx-auto text-base md:text-xl text-slate-500 mb-16 md:mb-28 leading-relaxed font-medium tracking-tight px-6 border-l-2 md:border-l-0 md:border-t-2 border-slate-100 py-8 text-left md:text-center italic relative">
             <span className="relative z-10 text-slate-600">
               Welcome to the definitive gateway for AI technology. **SmartAIFix** indexes, verifies, and simplifies the global AI landscape—helping you find the perfect tools to automate your work, boost creativity, and build the future.
             </span>
             <br />
             <span className="text-[10px] text-indigo-600/60 font-black block mt-4 uppercase tracking-[0.5em] italic animate-pulse">Your Journey Starts Here</span>
          </p>

          <div className="max-w-3xl mx-auto relative group px-2 md:px-0">
            {/* Elegant Glow */}
            <div className="absolute -inset-10 bg-indigo-600/5 blur-[120px] opacity-0 group-hover:opacity-100 transition-all duration-1000"></div>
            
            {/* Enhanced Search Discovery Hub */}
            <div className="relative bg-white/80 border border-slate-200 rounded-[2.5rem] p-2.5 flex flex-col md:flex-row gap-3 shadow-2xl shadow-indigo-500/10 backdrop-blur-3xl group-hover:border-indigo-500/30 transition-all duration-700">
               <form onSubmit={handleSubmit} className="flex-1 flex items-center relative min-h-[70px]">
                  <div className="pl-6 text-slate-400 group-focus-within/input:text-indigo-600 transition-colors">
                    {searchMode === 'ai' ? <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" /> : <Search className="w-5 h-5" />}
                  </div>
                  <input 
                    id="search-input"
                    type="text" 
                    value={searchQuery}
                    onFocus={() => setIsDropdownOpen(true)}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder={searchMode === 'ai' ? "Define your objective..." : "Explore the neural matrix..."} 
                    className="w-full px-5 py-5 bg-transparent text-slate-900 text-lg md:text-xl focus:outline-none placeholder:text-slate-300 font-medium font-display tracking-tight italic"
                  />
               </form>
               <div className="flex flex-col md:flex-row p-1 items-center gap-3">
                  <div className="flex w-full md:w-auto p-1.5 bg-slate-50 rounded-2xl border border-slate-100 gap-1.5 shadow-inner">
                    <button 
                      type="button"
                      onClick={() => { soundService.playSelect(); setSearchMode('local'); }}
                      className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 italic ${searchMode === 'local' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      Library
                    </button>
                    <button 
                      type="button"
                      onClick={() => { soundService.playSelect(); setSearchMode('ai'); }}
                      className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 italic ${searchMode === 'ai' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      Oracle
                    </button>
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full md:w-auto flex items-center justify-center gap-4 bg-slate-900 text-white hover:bg-indigo-600 px-10 py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] transition-all shadow-xl active:scale-[0.98] group/btn italic"
                  >
                    <span>Establish</span>
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
               </div>
            </div>

            {/* Real-time Trending Search Autocomplete dropdown panel */}
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 top-full mt-3 bg-white border border-slate-200/90 rounded-[2.2rem] shadow-2xl shadow-indigo-500/15 overflow-hidden z-[90] p-6 backdrop-blur-2xl"
                >
                  {/* Scenario A: User is typing, show matching autocomplete results */}
                  {searchQuery.trim().length > 0 ? (
                    <div>
                      <div className="flex items-center gap-2 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] mb-4 border-b border-slate-100 pb-2">
                        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                        <span>Matching Synaptic Nodes ({autocompleteResults.length})</span>
                      </div>
                      
                      {autocompleteResults.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {autocompleteResults.map((node) => (
                            <div
                              key={node.id}
                              onClick={() => {
                                soundService.playSuccess();
                                navigate(`/tool/${node.id}`);
                                setIsDropdownOpen(false);
                              }}
                              className="flex items-center gap-4 bg-slate-50/60 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-100 p-3 rounded-2xl cursor-pointer transition-all duration-300 group/item"
                            >
                              <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 p-1 flex items-center justify-center shrink-0">
                                <img 
                                  src={node.cachedFavicon || `https://www.google.com/s2/favicons?domain=${getHostname(node.link)}&sz=128`} 
                                  className="w-7 h-7 object-contain" 
                                  alt="" 
                                />
                              </div>
                              <div className="text-left min-w-0">
                                <p className="text-xs font-black text-slate-800 uppercase tracking-tighter truncate group-hover/item:text-indigo-600 transition-colors">{node.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 capitalize truncate">{node.category}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No matching nodes found. Continue typing...</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Scenario B: Search is empty/focused, show Top general trending searches with clicks & quick keywords */
                    <div>
                      <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-5 border-b border-slate-100 pb-2.5">
                        <div className="flex items-center gap-2 text-indigo-600">
                          <TrendingUp className="w-3.5 h-3.5 animate-bounce" />
                          <span>HIGH-PERFORMANCE TRENDING SEARCHES</span>
                        </div>
                        <span className="text-[8px] bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full italic font-black">Live Pulse</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
                        {trendingNodes.slice(0, 6).map((node, index) => (
                          <div
                            key={node.id}
                            onClick={() => {
                              soundService.playSuccess();
                              navigate(`/tool/${node.id}`);
                              setIsDropdownOpen(false);
                            }}
                            className="flex items-center justify-between p-3.5 bg-slate-50/50 hover:bg-slate-100/70 border border-slate-100 rounded-2xl cursor-pointer transition-all group/item"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-[11px] font-black text-slate-300 italic shrink-0 w-4">#{index + 1}</span>
                              <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 p-1 flex items-center justify-center shrink-0">
                                <img 
                                  src={node.cachedFavicon || `https://www.google.com/s2/favicons?domain=${getHostname(node.link)}&sz=128`} 
                                  className="w-5 h-5 object-contain" 
                                  alt="" 
                                />
                              </div>
                              <div className="text-left min-w-0">
                                <p className="text-[11px] font-black text-slate-800 uppercase tracking-tighter truncate group-hover/item:text-indigo-600 transition-colors leading-tight">{node.name}</p>
                                <p className="text-[9px] font-bold text-slate-400 capitalize truncate">{node.category}</p>
                              </div>
                            </div>
                            <span className="text-[9px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100 italic">
                              {node.rating ? `${node.rating}/5` : 'HOT'}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Popular Quick search tags */}
                      <div className="flex flex-wrap gap-2 items-center pt-3 border-t border-slate-100">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-2">Quick Jumps:</span>
                        {['AI Assistant', 'Writing', 'Code Bot', 'Design Synthesizer', 'Audio Core'].map((pill) => (
                          <button
                            key={pill}
                            onClick={() => {
                              soundService.playSelect();
                              onSearch(pill);
                              setIsDropdownOpen(false);
                              setTimeout(() => {
                                const input = document.getElementById('search-input');
                                if (input) input.focus();
                              }, 100);
                            }}
                            className="text-[9px] font-black uppercase tracking-wider text-slate-500 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-200/60 hover:border-indigo-100 px-3.5 py-1.5 rounded-full transition-all"
                          >
                            {pill}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sub-Search Navigation */}
            <div className="mt-24 flex flex-col md:flex-row flex-wrap justify-center items-center gap-6 relative z-20">
              <button 
                onClick={() => {
                  soundService.playSelect();
                  const explorer = document.getElementById('categories');
                  if (explorer) explorer.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full md:w-auto px-10 py-5 rounded-2xl bg-white/5 border border-white/5 text-slate-500 hover:text-white hover:border-indigo-500/30 hover:bg-white/10 hover:shadow-2xl transition-all text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-4 group italic"
              >
                <Tag className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                Directory Node
              </button>
              
              <div className="h-10 w-px bg-white/10 self-center hidden md:block" />

              <div className="flex flex-col md:flex-row flex-wrap items-center justify-center gap-6 w-full md:w-auto">
                <div className="flex w-full md:w-auto items-center bg-black/40 border border-white/5 p-1.5 rounded-[1.75rem] gap-1.5 shadow-inner backdrop-blur-md">
                  {[
                    { id: 'all', label: 'All', icon: Globe },
                    { id: 'free', label: 'Open', icon: Zap },
                    { id: 'paid', label: 'Premium', icon: DollarSign }
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        soundService.playSelect();
                        onPricingToggle(p.id as any);
                      }}
                      className={`flex-1 md:flex-none whitespace-nowrap px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 transition-all duration-500 italic ${
                        filters.pricing === p.id 
                          ? 'bg-indigo-600 text-white shadow-xl' 
                          : 'text-slate-600 hover:text-slate-400'
                      }`}
                    >
                      <p.icon className="w-4 h-4" />
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="h-10 w-px bg-white/10 hidden md:block" />

                <button 
                  onClick={() => {
                    soundService.playSelect();
                    onFilterToggle('verified');
                  }}
                  className={`w-full md:w-auto px-8 py-5 rounded-2xl border transition-all text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center space-x-4 italic ${
                    filters.verified 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                      : 'bg-white/5 border-white/5 text-slate-500 hover:text-white hover:border-indigo-500/20 shadow-sm'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>Verified ID</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-12 sm:gap-24 text-slate-400 mt-44 mb-10">
            {[
              { label: 'Frequency', value: 'Pulse Active', icon: Zap, color: 'text-indigo-400' },
              { label: 'Integrity', value: 'Neural Checksum', icon: Shield, color: 'text-emerald-500' },
              { label: 'Analytics', value: 'Visual Core', icon: TrendingUp, color: 'text-slate-300' }
            ].map((stat, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + (i * 0.1) }}
                className="flex items-center space-x-6 group cursor-default"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[1.5rem] bg-white/5 border border-white/5 flex items-center justify-center group-hover:border-indigo-500/20 group-hover:bg-white/10 group-hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] transition-all duration-700">
                  <stat.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color} group-hover:scale-110 transition-transform`} />
                </div>
                <div className="text-left">
                  <span className="block text-[8px] sm:text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-indigo-400 transition-colors mb-2 italic">/ {stat.label}</span>
                  <span className="text-[9px] sm:text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 group-hover:text-white transition-colors">{stat.value}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
