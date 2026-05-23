import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  Shield, 
  ExternalLink, 
  Check, 
  Minus, 
  Heart, 
  Share2, 
  ArrowLeft, 
  MessageSquare,
  Zap,
  Globe,
  DollarSign,
  Tag,
  ChevronRight,
  AlertCircle,
  BrainCircuit,
  Lightbulb,
  Target,
  Trophy,
  Loader2,
  Sparkles,
  Clock
} from 'lucide-react';
import { tools as initialTools, AITool } from '../data/tools';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useLanguage } from '../context/LanguageContext';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { GeminiService } from '../services/geminiService';
import { soundService } from '../services/soundService';
import { getHostname, getReadingTime } from '../lib/utils';
import UsageGuides from './UsageGuides';
import PriceHistoryChart from './PriceHistoryChart';

export default function ToolDetailPage() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { user, profile, signIn } = useAuth();
  const [tool, setTool] = React.useState<AITool | null>(null);
  const [ratings, setRatings] = React.useState<any[]>([]);
  const [userRating, setUserRating] = React.useState(0);
  const [comment, setComment] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isFavorite, setIsFavorite] = React.useState(false);
  const [aiVerdict, setAiVerdict] = React.useState<any | null>(null);
  const [isAiLoading, setIsAiLoading] = React.useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = React.useState(false);
  const [customImage, setCustomImage] = React.useState<string | null>(null);

  React.useEffect(() => {
    const foundTool = initialTools.find(t => t.id === id);
    if (foundTool) {
      setTool(foundTool);
      setIsFavorite(profile?.favorites?.includes(foundTool.id) || false);
      fetchAiVerdict(foundTool);

      // Update recent tools cache
      const stored = localStorage.getItem('recent_tools');
      let ids: string[] = [];
      try {
        if (stored) ids = JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
      const newIds = [foundTool.id, ...ids.filter(i => i !== foundTool.id)].slice(0, 10);
      localStorage.setItem('recent_tools', JSON.stringify(newIds));
    }
  }, [id, profile]);

  const fetchAiVerdict = async (tool: AITool) => {
    setIsAiLoading(true);
    try {
      // We still use a custom prompt for the verdict to match the specific UI needs
      const apiKey = process.env.GEMINI_API_KEY || (process.env as any).Smart_AI_Fix;
      const genAI = new (await import("@google/genai")).GoogleGenAI({ apiKey });
      const response = await (genAI as any).models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze the tool "${tool.name}" in "${language}". Provide a JSON verdict.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: (await import("@google/genai")).Type.OBJECT,
            properties: {
              summary: { type: (await import("@google/genai")).Type.STRING },
              theVerdict: { type: (await import("@google/genai")).Type.STRING },
              bestFor: { type: (await import("@google/genai")).Type.STRING },
              proTip: { type: (await import("@google/genai")).Type.STRING },
              score: { type: (await import("@google/genai")).Type.NUMBER }
            },
            required: ["summary", "theVerdict", "bestFor", "proTip", "score"]
          }
        }
      });

      if (response.text) {
        setAiVerdict(JSON.parse(response.text));
      }
    } catch (error) {
      console.error("AI Verdict error:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleNeuralVision = async () => {
    if (!tool) return;
    setIsGeneratingImage(true);
    soundService.playWhoosh();
    try {
      const url = await GeminiService.generateToolVisual(tool);
      if (url) setCustomImage(url);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  React.useEffect(() => {
    if (!id) return;
    const q = query(collection(db, 'ratings'), where('toolId', '==', id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRatings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'ratings');
    });
    return unsubscribe;
  }, [id]);

  const handleFavorite = async () => {
    if (!user || !tool) return;
    const userRef = doc(db, 'users', user.uid);
    try {
      if (isFavorite) {
        await updateDoc(userRef, { favorites: arrayRemove(tool.id) });
      } else {
        await updateDoc(userRef, { favorites: arrayUnion(tool.id) });
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !tool || userRating === 0) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'ratings'), {
        toolId: tool.id,
        userId: user.uid,
        userName: user.displayName,
        userPhoto: user.photoURL,
        rating: userRating,
        comment,
        createdAt: serverTimestamp()
      });
      setComment('');
      setUserRating(0);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'ratings');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!tool) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center space-y-6">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto" />
          <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Protocol Not Found</h2>
          <Link to="/" className="text-indigo-600 hover:underline font-bold uppercase tracking-widest text-[10px]">Return to Nexus</Link>
        </div>
      </div>
    );
  }

  const averageRating = ratings.length > 0 
    ? (ratings.reduce((acc, r) => acc + r.rating, 0) / ratings.length).toFixed(1)
    : tool.rating;

  return (
    <div className="min-h-screen bg-white pt-32 pb-24">
      <Helmet>
        <title>{tool.name} | SmartAIFix Review & Details</title>
        <meta name="description" content={`Discover why ${tool.name} is a top choice in ${tool.category}. Read our expert AI audit, community reviews, and performance scores on SmartAIFix.`} />
        <meta name="keywords" content={`${tool.name}, ${tool.category}, ${tool.industry} AI, SmartAIFix, AI Review, Best AI Tools 2026`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={`${tool.name} - Expert AI Audit | SmartAIFix`} />
        <meta property="og:description" content={tool.description} />
        <meta property="og:image" content={tool.image} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SmartAIFix" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${tool.name} Review | SmartAIFix`} />
        <meta name="twitter:description" content={tool.description} />
        <meta name="twitter:image" content={tool.image} />

        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": tool.name,
            "description": tool.description,
            "applicationCategory": tool.category,
            "operatingSystem": "Web",
            "offers": {
              "@type": "Offer",
              "price": tool.isFree ? "0" : "Market",
              "priceCurrency": "USD"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": averageRating,
              "reviewCount": ratings.length || 1,
              "bestRating": "5",
              "worstRating": "1"
            },
            "author": {
              "@type": "Organization",
              "name": "SmartAIFix Global"
            }
          })}
        </script>
      </Helmet>
      <div className="max-w-7xl mx-auto px-6">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-3 text-zinc-400 text-[10px] font-bold uppercase tracking-widest mb-12">
          <Link to="/" className="hover:text-zinc-900 transition-colors">Directory</Link>
          <ChevronRight className="w-3 h-3 text-zinc-200" />
          <span className="text-zinc-300">{tool.category}</span>
          <ChevronRight className="w-3 h-3 text-zinc-200" />
          <span className="text-zinc-900">{tool.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Tool Info */}
          <div className="lg:col-span-8 space-y-12">
            <div className="glass-card p-12 rounded-[2rem] border-zinc-100 bg-white shadow-2xl shadow-black/[0.02] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] -mr-32 -mt-32" />
              
              <div className="flex flex-col md:flex-row gap-12 items-start relative z-10">
                <div className="w-full md:w-1/3 aspect-square rounded-3xl overflow-hidden border border-zinc-100 shadow-xl relative group bg-zinc-50 flex items-center justify-center p-8">
                  <div className="absolute inset-0 opacity-10 blur-3xl scale-150">
                    <img src={customImage || tool.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <img 
                    src={customImage || `https://www.google.com/s2/favicons?domain=${getHostname(tool.link)}&sz=128`} 
                    alt={tool.name} 
                    className="w-32 h-32 object-contain transition-transform duration-1000 group-hover:scale-105 relative z-10" 
                    referrerPolicy="no-referrer"
                  />
                  
                  <button 
                    onClick={handleNeuralVision}
                    disabled={isGeneratingImage}
                    className="absolute inset-0 bg-indigo-600/10 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 backdrop-blur-md z-20"
                  >
                    {isGeneratingImage ? (
                      <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="w-8 h-8 text-indigo-600 mb-2" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-900">Neural Vision</span>
                      </>
                    )}
                  </button>
                </div>
                
                <div className="flex-grow space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="bg-zinc-100 text-zinc-600 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-zinc-200">
                        {tool.category}
                      </span>
                      <span className="bg-zinc-50 text-zinc-500 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-zinc-200/60 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {getReadingTime(tool.description)}
                      </span>
                      {tool.isVerified && (
                        <div className="flex items-center gap-1.5 text-indigo-600">
                          <Shield className="w-4 h-4 fill-indigo-600/10" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Verified Hub</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={handleFavorite}
                        className={`p-3 rounded-xl transition-all border ${isFavorite ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-50 border-zinc-100 text-zinc-400 hover:text-zinc-900'}`}
                      >
                        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <button className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 text-zinc-400 hover:text-zinc-900 transition-all">
                        <Share2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <h1 className="text-5xl font-display font-bold text-zinc-900 tracking-tight leading-none">{tool.name}</h1>
                  <p className="text-xl text-zinc-500 leading-relaxed font-medium tracking-tight">{tool.description}</p>
                  
                  <div className="flex flex-wrap gap-4 pt-4">
                    <div className="flex items-center gap-2 bg-zinc-50 px-6 py-3 rounded-2xl border border-zinc-100">
                      <Star className="w-5 h-5 text-indigo-600 fill-indigo-600" />
                      <span className="text-lg font-bold text-zinc-900 tracking-tighter">{averageRating}</span>
                      <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">({ratings.length || 'Neural Index'})</span>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-50 px-6 py-3 rounded-2xl border border-zinc-100">
                      <DollarSign className="w-5 h-5 text-indigo-600" />
                      <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">{tool.isFree ? 'Open Access' : 'Premium Tier'}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-50 px-6 py-3 rounded-2xl border border-zinc-100">
                      <Globe className="w-5 h-5 text-indigo-600" />
                      <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">{tool.industry}</span>
                    </div>
                  </div>

                  <a 
                    href={tool.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 bg-zinc-900 hover:bg-black text-white px-10 py-5 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-xl shadow-black/10 group active:scale-95"
                  >
                    Open Protocol Hub
                    <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </a>
                </div>
              </div>
            </div>

            {/* AI Verdict Section */}
            <div className="glass-card p-12 rounded-[2rem] border-zinc-100 bg-white shadow-2xl shadow-black/[0.02] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <BrainCircuit className="w-16 h-16 text-indigo-600" />
              </div>
              
              <div className="relative z-10 space-y-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-display font-bold text-zinc-900 tracking-tight">The Neural Verdict</h2>
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Oracle System Analysis v4.2</p>
                  </div>
                </div>

                {isAiLoading ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-6">
                    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                    <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest">Oracle is synthesizing neural patterns...</p>
                  </div>
                ) : aiVerdict ? (
                  <div className="space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                      <div className="space-y-8">
                        <div className="space-y-3">
                          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Architectural Summary</span>
                          <p className="text-xl text-zinc-900 font-medium leading-relaxed tracking-tight">"{aiVerdict.summary}"</p>
                        </div>
                        <p className="text-zinc-500 text-sm leading-relaxed">{aiVerdict.theVerdict}</p>
                      </div>
                      
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-4">
                          <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100 flex items-center gap-5">
                            <div className="w-12 h-12 rounded-xl bg-white border border-zinc-100 shadow-sm flex items-center justify-center text-indigo-600">
                              <Target className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Target Module</span>
                              <span className="text-xs font-bold text-zinc-900 uppercase tracking-tight">{aiVerdict.bestFor}</span>
                            </div>
                          </div>
                          <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100 flex items-center gap-5">
                            <div className="w-12 h-12 rounded-xl bg-white border border-zinc-100 shadow-sm flex items-center justify-center text-indigo-600">
                              <Lightbulb className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Elite Strategy</span>
                              <span className="text-xs font-bold text-zinc-900 italic tracking-tight">"{aiVerdict.proTip}"</span>
                            </div>
                          </div>
                          <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100 flex items-center gap-5">
                            <div className="w-12 h-12 rounded-xl bg-white border border-zinc-100 shadow-sm flex items-center justify-center text-indigo-600">
                              <Trophy className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Efficiency Index</span>
                              <span className="text-xl font-display font-bold text-zinc-900">{aiVerdict.score}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Neural Metrics Visualization */}
                    <div className="pt-8 border-t border-zinc-100">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-[0.2em]">Neural Performance Metrics</h3>
                        <div className="flex items-center gap-4 text-[8px] font-bold text-zinc-400 uppercase tracking-widest">
                          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-indigo-600" /> Current Node</span>
                          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-zinc-100" /> Nexus Baseline</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                        {[
                          { label: 'Reasoning Logic', value: 94 },
                          { label: 'Sync Latency', value: 12, inverse: true },
                          { label: 'Context Awareness', value: 88 },
                          { label: 'Creative Variance', value: 76 },
                        ].map(metric => (
                          <div key={metric.label} className="space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                              <span className="text-zinc-400">{metric.label}</span>
                              <span className="text-zinc-900">{metric.value}{metric.inverse ? 'ms' : '%'}</span>
                            </div>
                            <div className="h-1.5 w-full bg-zinc-50 rounded-full overflow-hidden flex">
                              <motion.div 
                                initial={{ width: 0 }}
                                whileInView={{ width: metric.inverse ? `${100 - metric.value}%` : `${metric.value}%` }}
                                className={`h-full ${metric.inverse ? 'bg-indigo-400' : 'bg-indigo-600'}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-zinc-400 text-sm italic">Analysis node unavailable.</p>
                )}
              </div>
            </div>

            {/* Pros & Cons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-card p-10 rounded-[2rem] border-zinc-100 bg-white shadow-xl shadow-black/[0.01]">
                <h3 className="text-lg font-bold text-zinc-900 mb-8 flex items-center gap-3 tracking-tight">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Check className="w-4 h-4 text-indigo-600" />
                  </div>
                  Strategic Advantages
                </h3>
                <ul className="space-y-5">
                  {tool?.pros?.map((pro, i) => (
                    <li key={i} className="flex items-start gap-4 text-zinc-500 text-sm leading-relaxed font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 flex-shrink-0" />
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass-card p-10 rounded-[2rem] border-zinc-100 bg-white shadow-xl shadow-black/[0.01]">
                <h3 className="text-lg font-bold text-zinc-900 mb-8 flex items-center gap-3 tracking-tight">
                  <div className="w-8 h-8 rounded-xl bg-zinc-50 flex items-center justify-center">
                    <Minus className="w-4 h-4 text-zinc-400" />
                  </div>
                  Nexus Considerations
                </h3>
                <ul className="space-y-5">
                  {tool?.cons?.map((con, i) => (
                    <li key={i} className="flex items-start gap-4 text-zinc-500 text-sm leading-relaxed font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-200 mt-2 flex-shrink-0" />
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Price History Tracking Chart (Delta Indices) */}
            {tool && <PriceHistoryChart tool={tool} />}

            {/* Step-by-Step AI Powered Operational Manual */}
            {tool && <UsageGuides tool={tool} />}

            {/* Reviews Section */}
            <div className="space-y-10">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-display font-bold text-zinc-900 flex items-center gap-4 tracking-tight">
                  <MessageSquare className="w-6 h-6 text-indigo-600" />
                  Community Intelligence
                </h3>
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-zinc-100 px-3 py-1 rounded-full">
                  {ratings.length} Nodes
                </div>
              </div>

              {/* Add Review Form */}
              {user ? (
                <div className="glass-card p-8 rounded-[2rem] bg-white border-zinc-100 shadow-xl shadow-black/[0.01]">
                  <form onSubmit={handleSubmitRating} className="space-y-8">
                    <div className="flex items-center gap-6">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Protocol Rating:</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setUserRating(star)}
                            className="focus:outline-none transition-transform hover:scale-125"
                          >
                            <Star 
                              className={`w-7 h-7 ${star <= userRating ? 'text-indigo-600 fill-current' : 'text-zinc-100'}`} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea 
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your architectural experience with this module..."
                      className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-6 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-600/5 min-h-[140px] placeholder:text-zinc-400 font-medium"
                    />
                    <button 
                      type="submit"
                      disabled={isSubmitting || userRating === 0}
                      className="bg-zinc-900 hover:bg-black disabled:opacity-50 text-white px-10 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-xl shadow-black/10 active:scale-95"
                    >
                      {isSubmitting ? 'Synchronizing...' : 'Post Intelligence'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="glass-card p-10 rounded-[2rem] border-zinc-100 bg-white shadow-xl shadow-black/[0.01] text-center">
                  <p className="text-zinc-500 font-medium mb-6 tracking-tight">Access restricted. Sign in to contribute intelligence.</p>
                  <button 
                    onClick={signIn}
                    className="bg-zinc-900 hover:bg-black text-white px-8 py-3.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                  >
                    Authenticate Nexus
                  </button>
                </div>
              )}

              {/* Reviews List */}
              <div className="space-y-6">
                {ratings.length > 0 ? ratings.map((rating) => (
                  <motion.div 
                    key={rating.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-8 rounded-3xl bg-white border-zinc-100 shadow-xl shadow-black/[0.01]"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl overflow-hidden grayscale-[0.5]">
                           <img src={rating.userPhoto} className="w-full h-full object-cover" alt={rating.userName} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-zinc-900">{rating.userName}</p>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`w-3 h-3 ${i < rating.rating ? 'text-indigo-600 fill-current' : 'text-zinc-100'}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest">
                        {rating.createdAt?.seconds ? new Date(rating.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                      </span>
                    </div>
                    <p className="text-zinc-500 text-sm leading-relaxed font-medium tracking-tight italic">"{rating.comment}"</p>
                  </motion.div>
                )) : (
                  <div className="py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-zinc-50 mx-auto mb-6 flex items-center justify-center">
                       <MessageSquare className="w-6 h-6 text-zinc-200" />
                    </div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">No Intelligence nodes submitted yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <div className="glass-card p-8 rounded-[2rem] bg-white border-zinc-100 shadow-xl shadow-black/[0.01]">
              <h3 className="text-[10px] font-bold text-zinc-900 uppercase tracking-[0.2em] mb-10 flex items-center gap-3">
                <Zap className="w-4 h-4 text-indigo-600" />
                Technical Specs
              </h3>
              <div className="space-y-7">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Industry</span>
                  <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">{tool.industry}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Pricing</span>
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{tool.isFree ? 'Open Access' : 'Premium'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Category</span>
                  <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">{tool.category}</span>
                </div>
                <div className="pt-8 border-t border-zinc-100">
                  <p className="text-[8px] font-bold text-zinc-300 uppercase tracking-widest mb-4">Neural Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {tool?.tags?.map(tag => (
                      <span key={tag} className="bg-zinc-50 px-3 py-1.5 rounded-lg text-[9px] font-bold text-zinc-500 border border-zinc-100 hover:border-indigo-500/20 transition-colors">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-10 rounded-[2rem] bg-zinc-900 text-white relative overflow-hidden group shadow-2xl shadow-black/10">
              <div className="absolute top-0 right-0 p-6 opacity-20 transform group-hover:rotate-12 transition-transform">
                 <Shield className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-display font-bold mb-4 tracking-tight">Need Expert Hub?</h3>
              <p className="text-xs text-zinc-400 mb-8 leading-relaxed font-medium">
                Our AI Oracle can help you integrate {tool.name} into your specific neural workflow.
              </p>
              <button className="w-full bg-white text-zinc-900 p-4 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-lg active:scale-95">
                Consult Oracle Nexus
              </button>
            </div>

            {/* Related Neural Nodes */}
            <div className="space-y-8">
              <h3 className="text-[10px] font-bold text-zinc-900 uppercase tracking-[0.2em] flex items-center gap-3 px-2">
                <BrainCircuit className="w-4 h-4 text-indigo-600" />
                Related Node Modules
              </h3>
              <div className="space-y-4">
                {initialTools.filter(t => t.category === tool.category && t.id !== tool.id).slice(0, 3).map(related => (
                  <Link 
                    key={related.id}
                    to={`/tool/${related.id}`}
                    className="group block glass-card p-5 rounded-3xl bg-white border-zinc-100 hover:border-indigo-500/20 shadow-sm hover:shadow-xl hover:shadow-black/[0.02] transition-all"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-zinc-100 bg-zinc-50 flex items-center justify-center p-2 group-hover:bg-indigo-50/50 transition-colors">
                        <img 
                          src={`https://www.google.com/s2/favicons?domain=${getHostname(related.link)}&sz=128`} 
                          alt={related.name} 
                          className="w-full h-full object-contain grayscale-[0.8] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors tracking-tight">{related.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Star className="w-2.5 h-2.5 text-indigo-600 fill-current" />
                          <span className="text-[10px] font-bold text-zinc-400">{related.rating}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
