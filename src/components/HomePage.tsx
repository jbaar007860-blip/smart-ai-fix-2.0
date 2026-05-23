import React from 'react';
import { Link } from 'react-router-dom';
import { getHostname } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Sparkles, 
  Palette, 
  Terminal, 
  Megaphone, 
  GraduationCap, 
  Code2,
  Gamepad2, 
  Briefcase, 
  Activity, 
  DollarSign, 
  Scale, 
  Home, 
  Shirt, 
  Box, 
  Star,
  BookOpen,
  ChevronRight,
  ArrowRight,
  GitCompare,
  Globe,
  Workflow,
  Medal,
  X
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { onSnapshot, collection, query, orderBy, limit } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { soundService } from '../services/soundService';
import { tools as initialTools, AITool } from '../data/tools';
import { posts } from '../data/posts';
import ToolCard from './ToolCard';
import IntelligenceFeed from './IntelligenceFeed';
import Hero from './Hero';
import RecentTools from './RecentTools';
import AIToolOfTheDay from './AIToolOfTheDay';
import NeuralStats from './NeuralStats';
import NeuralWorkflows from './NeuralWorkflows';
import ToolBundles from './ToolBundles';
import BentoCategories from './BentoCategories';
import ComparisonBattles from './ComparisonBattles';
import AIFinder from './AIFinder';
import Leaderboard from './Leaderboard';
import BlogCard from './BlogCard';
import ComparisonMatrix from './ComparisonMatrix';
import NeuralMatchmaker from './NeuralMatchmaker';
import NeuralLab from './NeuralLab';
import GlobalTicker from './GlobalTicker';

import { getAI, AI_MODEL } from '../services/aiService';

function LiveActivityFeed({ activities }: { activities: any[] }) {
  const { t } = useLanguage();
  
  return (
    <div className="bg-white/90 backdrop-blur-3xl p-10 rounded-[3rem] border border-slate-200 shadow-2xl h-full flex flex-col relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/[0.02] to-transparent pointer-events-none" />
      <div className="flex items-center gap-4 mb-10 relative z-10">
        <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse shadow-[0_0_12px_rgba(99,102,241,0.5)]" />
        <h3 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400 italic leading-none">Neural Pulse Sync</h3>
      </div>
      
      <div className="space-y-10 flex-grow relative z-10">
        {activities.length > 0 ? activities.map((activity, idx) => (
          <motion.div 
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="relative pl-8 border-l border-slate-100"
          >
            <div className="absolute -left-[4px] top-0 w-2 h-2 rounded-full bg-indigo-600 shadow-[0_0_8px_rgba(99,102,241,0.3)]" />
            <p className="text-[13px] text-slate-500 leading-relaxed font-bold italic">
              <span className="text-slate-900 uppercase tracking-widest text-[10px] not-italic">Node Interaction:</span> Tool #{activity.toolId.slice(0, 4)} synchronized successfully.
            </p>
            <div className="flex items-center gap-1.5 mt-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-3 h-3 ${i < activity.rating ? 'text-indigo-600 fill-current' : 'text-slate-200'}`} />
              ))}
              <span className="text-[9px] text-slate-400 font-black ml-4 uppercase tracking-[0.4em] italic leading-none">Received Protocol Data</span>
            </div>
          </motion.div>
        )) : (
          <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.6em] text-center py-20 italic">Awaiting Matrix Signal...</p>
        )}
      </div>
    </div>
  );
}

const HeroMemo = React.memo(Hero);
const RecentToolsMemo = React.memo(RecentTools);
const AIToolOfTheDayMemo = React.memo(AIToolOfTheDay);
const NeuralStatsMemo = React.memo(NeuralStats);
const NeuralWorkflowsMemo = React.memo(NeuralWorkflows);
const BentoCategoriesMemo = React.memo(BentoCategories);
const ComparisonBattlesMemo = React.memo(ComparisonBattles);
const LeaderboardMemo = React.memo(Leaderboard);
const LiveActivityFeedMemo = React.memo(LiveActivityFeed);

export default function HomePage({ onOpenCompare, compareTools, setCompareTools, isMatrixOpen, setIsMatrixOpen }: { onOpenCompare: () => void, compareTools: any[], setCompareTools: React.Dispatch<React.SetStateAction<any[]>>, isMatrixOpen: boolean, setIsMatrixOpen: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { 
    animPreset, 
    setAnimPreset, 
    animSpeed, 
    setAnimSpeed, 
    particlesCount, 
    setParticlesCount, 
    interactiveConnections, 
    setInteractiveConnections,
    soundEnabled,
    setSoundEnabled
  } = useTheme();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [globalTools, setGlobalTools] = React.useState<AITool[]>([]);
  const [dbTools, setDbTools] = React.useState<AITool[]>([]);
  const [isSearchingGlobal, setIsSearchingGlobal] = React.useState(false);
  const [showFavorites, setShowFavorites] = React.useState(false);
  const [liveActivity, setLiveActivity] = React.useState<any[]>([]);

  React.useEffect(() => {
    const unsub = onSnapshot(collection(db, 'tools'), (snap) => {
      const tools = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setDbTools(tools);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tools');
    });
    return unsub;
  }, []);
  const [filters, setFilters] = React.useState<{ pricing: 'all' | 'free' | 'paid'; verified: boolean; tag: string | null; industry: string | null; favorites: boolean }>({ 
    pricing: 'all', 
    verified: false,
    tag: null,
    industry: null,
    favorites: false
  });

  React.useEffect(() => {
    const q = query(collection(db, 'ratings'), orderBy('createdAt', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const activities = snapshot.docs.map(doc => ({
        id: doc.id,
        type: 'rating',
        ...doc.data()
      }));
      setLiveActivity(activities);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'ratings');
    });
    return unsubscribe;
  }, []);
  const [oracleQuery, setOracleQuery] = React.useState('');

  const scrollToIndex = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const [isComparisonModalOpen, setIsComparisonModalOpen] = React.useState(false);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = React.useState(false);

  const allTags = React.useMemo(() => {
    const tags = new Set<string>();
    initialTools.forEach(tool => tool.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, []);

  const allIndustries = React.useMemo(() => {
    const industries = [
      { name: 'General', icon: Sparkles },
      { name: 'Creative Arts', icon: Palette },
      { name: 'Software Engineering', icon: Terminal },
      { name: 'Marketing', icon: Megaphone },
      { name: 'Education', icon: GraduationCap },
      { name: 'Entertainment', icon: Gamepad2 },
      { name: 'Business', icon: Briefcase },
      { name: 'Healthcare', icon: Activity },
      { name: 'Finance', icon: DollarSign },
      { name: 'Legal', icon: Scale },
      { name: 'Real Estate', icon: Home },
      { name: 'Retail', icon: Shirt },
      { name: 'Manufacturing', icon: Box },
    ];
    return industries;
  }, []);

  const categoryCounts = React.useMemo(() => {
    return initialTools.reduce((acc, tool) => {
      acc[tool.category] = (acc[tool.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, []);

  const blogCategoryCounts = React.useMemo(() => {
    return posts.reduce((acc, post) => {
      acc[post.category] = (acc[post.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, []);

  const localTools = React.useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    
    // Combine initial static tools with real DB tools, avoiding duplicates
    let filtered = [...dbTools];
    initialTools.forEach(it => {
       if (!filtered.find(dt => dt.id === it.id)) {
          filtered.push(it);
       }
    });

    // Apply chips filters first
    if (filters.pricing === 'free') {
      filtered = filtered.filter(tool => tool.isFree);
    } else if (filters.pricing === 'paid') {
      filtered = filtered.filter(tool => !tool.isFree);
    }

    if (filters.verified) {
      filtered = filtered.filter(tool => tool.rating >= 4.8);
    }
    if (filters.tag) {
      filtered = filtered.filter(tool => tool.tags.includes(filters.tag!));
    }
    if (filters.industry) {
      filtered = filtered.filter(tool => tool.industry === filters.industry);
    }
    if (filters.favorites && profile?.favorites) {
      filtered = filtered.filter(tool => profile.favorites.includes(tool.id));
    }

    if (!rawQuery) return filtered;
    
    const noiseWords = ['ai', 'tool', 'tools', 'create', 'make', 'for', 'the', 'a', 'an', 'and', 'with', 'best', 'top', 'free', 'paid'];
    const keywords = rawQuery.split(/\s+/).filter(word => word.length > 1);
    const meaningfulKeywords = keywords.filter(word => !noiseWords.includes(word));
    const wantsFree = rawQuery.includes('free') || filters.pricing === 'free';
    const wantsPaid = rawQuery.includes('paid') || filters.pricing === 'paid';
    const wantsVerified = rawQuery.includes('verified') || filters.verified;
    
    return filtered.filter(tool => {
      const toolName = tool.name.toLowerCase();
      const toolDesc = tool.description.toLowerCase();
      const toolCat = tool.category.toLowerCase();
      const toolTags = tool.tags.join(' ').toLowerCase();
      
      if (toolName.includes(rawQuery) || toolDesc.includes(rawQuery)) return true;
      
      const matchCount = keywords.reduce((count, kw) => {
        if (toolName.includes(kw) || toolDesc.includes(kw) || toolCat.includes(kw) || toolTags.includes(kw)) {
          return count + 1;
        }
        return count;
      }, 0);
      
      if (meaningfulKeywords.length > 0) {
        const meaningfulMatch = meaningfulKeywords.some(kw => 
          toolName.includes(kw) || toolDesc.includes(kw) || toolCat.includes(kw) || toolTags.includes(kw)
        );
        if (!meaningfulMatch) return false;
      }
      
      if (wantsFree && !tool.isFree) return false;
      if (wantsPaid && tool.isFree) return false;
      return matchCount > 0;
    });
  }, [searchQuery, filters, dbTools, initialTools, profile]);

  // Global Search Logic
  const searchGlobalAI = async (query: string) => {
    if (!query || query.length < 3) return;
    setIsSearchingGlobal(true);
    
    try {
      const ai = getAI();
      if (!ai) return;

      const prompt = `Act as a Global AI Directory Expert. Find 4 real-world AI tools related to "${query}". 
        For each tool, you MUST provide:
        - name: The official tool name.
        - link: The exact official URL (important for fetching official logos).
        - description: Very concise summary (max 60 chars).
        - category: one of [Writers, Designers, Developers, Marketing, Video, Audio, Productivity, Business, Research, Education, Social Media, 3D & Gaming]
        - rating: Precise score (4.0-5.0).
        - isFree: boolean.
        - image: A thematic UI screenshot placeholder (https://picsum.photos/seed/{name}-app/800/600).
        - tags: 3 relevant Keywords.
        
        Ensure URLs are accurate (e.g., openai.com for ChatGPT). Return ONLY a JSON array.`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const text = response.text || '[]';
      
      try {
        const results = JSON.parse(text);
        setGlobalTools(results.map((t: any, i: number) => ({ ...t, id: t.id || `global-${i}` })));
      } catch (parseError) {
        console.error("JSON Parse Error. Raw text length:", text.length);
        if (text.length > 1000 && !text.endsWith(']')) {
          console.warn("Response likely truncated by model limits.");
        }
        throw parseError;
      }
    } catch (error) {
      console.error("Global search error:", error);
    } finally {
      setIsSearchingGlobal(false);
    }
  };

  // Automatic Global Search with Debounce
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length >= 3) {
        searchGlobalAI(searchQuery);
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = React.useCallback((query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setGlobalTools([]);
    }
  }, []);

  const toggleFilter = React.useCallback((filter: 'verified' | 'favorites') => {
    setFilters(prev => ({ ...prev, [filter]: !prev[filter] }));
  }, []);

  const handlePricingToggle = React.useCallback((pricing: 'all' | 'free' | 'paid') => {
    setFilters(prev => ({ ...prev, pricing }));
  }, []);

  const handleTagSelect = React.useCallback((tag: string | null) => {
    setFilters(prev => ({ ...prev, tag: prev.tag === tag ? null : tag }));
  }, []);

  const handleIndustrySelect = React.useCallback((industry: string | null) => {
    setFilters(prev => ({ ...prev, industry: prev.industry === industry ? null : industry }));
  }, []);

  const handleClearFilters = React.useCallback(() => {
    setFilters({ pricing: 'all', verified: false, tag: null, industry: null, favorites: false });
    setSearchQuery('');
  }, []);

  const handleCompare = (tool: AITool) => {
    setCompareTools(prev => {
      const exists = prev.find(t => t.id === tool.id);
      if (exists) return prev.filter(t => t.id !== tool.id);
      if (prev.length >= 3) return prev;
      return [...prev, tool];
    });
  };

  const combinedTools = [...localTools, ...globalTools];
  const [displayCount, setDisplayCount] = React.useState(20);

  const displayedTools = React.useMemo(() => {
    return combinedTools.slice(0, displayCount);
  }, [combinedTools, displayCount]);

  return (
    <main className="bg-slate-50 neural-grid relative overflow-x-hidden min-h-screen">
      {/* Immersive Atmosphere Layers */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/5 blur-[150px] rounded-full animate-neural-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 blur-[150px] rounded-full animate-neural-pulse" style={{ animationDelay: '2s' }} />
      </div>
      <Helmet>
        <title>SmartAIFix | #1 Global AI Tool Directory & Neural Archive</title>
        <meta name="description" content="Access the definitive database of AI technology. Discover 500,000+ AI tools, compare models side-by-side, and integrate advanced AI workflows with SmartAIFix." />
        <meta name="keywords" content="SmartAIFix, AI Directory, World AI Archive, Neural Matrix, Best AI Tools 2026, AI Comparison, AI Workflows" />
        
        {/* Open Graph */}
        <meta property="og:title" content="SmartAIFix | World's Largest AI Directory" />
        <meta property="og:description" content="Discover, compare, and scale with our comprehensive AI repository." />
        <meta property="og:image" content="https://picsum.photos/seed/smartaifix-home/1200/630" />
        <meta property="og:type" content="website" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="SmartAIFix Global AI Archive" />
        <meta name="twitter:description" content="Indexing the entire global AI ecosystem." />
        <meta name="twitter:image" content="https://picsum.photos/seed/smartaifix-home/1200/630" />

        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "SmartAIFix",
            "url": "https://smartaifix.com",
            "description": "Global AI directory and neural protocol archive.",
            "creator": {
              "@type": "Organization",
              "name": "SmartAIFix Global"
            }
          })}
        </script>
      </Helmet>
      <HeroMemo 
        onSearch={handleSearch} 
        onFilterToggle={toggleFilter}
        onPricingToggle={handlePricingToggle}
        onTagSelect={handleTagSelect}
        onClearFilters={handleClearFilters}
        filters={filters}
        availableTags={allTags}
        selectedCount={compareTools.length}
        onOpenCompare={onOpenCompare}
        searchQuery={searchQuery}
        onOracleSearch={(query) => {
          setOracleQuery(query);
          scrollToIndex('oracle');
        }}
      />

      {/* Search results move to top when active */}
      {searchQuery && (
        <section id="directory" className="py-20 relative bg-white/40 border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-8">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Neural Search Active</span>
                </div>
                <h3 className="text-4xl font-display font-black text-slate-900 tracking-tight italic uppercase">
                  {`Matrix Query: ${searchQuery}`}
                </h3>
              </div>
              <button 
                onClick={handleClearFilters}
                className="text-[10px] font-black uppercase tracking-widest text-indigo-600 border-b-2 border-indigo-600/20 pb-1 hover:text-indigo-800 transition-colors italic"
              >
                Reset Search
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              <AnimatePresence mode="popLayout">
                {displayedTools.map((tool, i) => (
                  <motion.div
                    key={tool.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (i % 8) * 0.05 }}
                  >
                    <ToolCard 
                      tool={tool} 
                      onCompare={handleCompare} 
                      isComparing={compareTools.some(t => t.id === tool.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </section>
      )}

      {/* Dynamic Curative Sections: Show when not searching */}
      {!searchQuery && (
        <div className="space-y-12 pb-32">
          {/* Curated AI Tool of the Day */}
          <AIToolOfTheDayMemo />

          {/* Recently Viewed Tools */}
          <RecentToolsMemo />

          {/* Interactive AI Oracle Search Engine */}
          <div id="oracle" className="py-24 bg-white border-y border-slate-100">
            <AIFinder initialQuery={oracleQuery} onQueryCleared={() => setOracleQuery('')} />
          </div>
        </div>
      )}

    </main>
  );
}
