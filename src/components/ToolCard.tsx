import React from 'react';
import { Star, ExternalLink, ShieldCheck, ArrowUpRight, ArrowRight, Building2, Scale, GitCompare, Users, Check, Minus, Heart, Share2, Sparkles, Loader2, Command, Zap, BrainCircuit, Clock } from 'lucide-react';
import { AITool } from '../data/tools';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove, query, where, onSnapshot } from 'firebase/firestore';
import { GoogleGenAI } from "@google/genai";
import { soundService } from '../services/soundService';
import { GeminiService } from '../services/geminiService';
import { getReadingTime } from '../lib/utils';

interface ToolCardProps {
  tool: AITool;
  onCompare?: (tool: AITool) => void;
  isComparing?: boolean;
  showAiDescription?: boolean;
}

export default React.memo(function ToolCard({ tool, onCompare, isComparing, showAiDescription }: ToolCardProps) {
  const { user, profile, signIn } = useAuth();
  const navigate = useNavigate();
  const [userRating, setUserRating] = React.useState<number | null>(null);
  const [isRatingSubmitted, setIsRatingSubmitted] = React.useState(false);
  const [hoverRating, setHoverRating] = React.useState<number | null>(null);
  const [realRatings, setRealRatings] = React.useState<any[]>([]);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = React.useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = React.useState(false);
  const [aiData, setAiData] = React.useState<{ description: string; tags: string[] } | null>(null);
  const [showAiMode, setShowAiMode] = React.useState(false);
  const [showCopiedToast, setShowCopiedToast] = React.useState(false);

  const isFavorited = profile?.favorites?.includes(tool.id);

  const handleGenerateImage = React.useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsGenerating(true);
    soundService.playWhoosh();
    try {
      const url = await GeminiService.generateToolVisual(tool);
      if (url) {
        setGeneratedImageUrl(url);
      }
    } catch (error) {
      console.error("Image generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [tool]);

  const handleEnhance = React.useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (aiData) {
      setShowAiMode(!showAiMode);
      return;
    }
    
    setIsEnhancing(true);
    soundService.playWhoosh();
    try {
      const result = await GeminiService.enhanceTool(tool);
      setAiData(result);
      setShowAiMode(true);
    } catch (error) {
      console.error("Enhancement failed:", error);
    } finally {
      setIsEnhancing(false);
    }
  }, [tool, aiData, showAiMode]);

  React.useEffect(() => {
    if (showAiDescription && !aiData && !isEnhancing) {
      handleEnhance(new MouseEvent('click') as any);
    }
  }, [showAiDescription, aiData, isEnhancing, handleEnhance]);

  React.useEffect(() => {
    const q = query(collection(db, 'ratings'), where('toolId', '==', tool.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ratings = snapshot.docs.map(doc => doc.data());
      setRealRatings(ratings);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'ratings');
    });
    return unsubscribe;
  }, [tool.id]);

  const handleRate = React.useCallback(async (rating: number) => {
    if (!user) {
      signIn();
      return;
    }
    
    setUserRating(rating);
    setIsRatingSubmitted(true);
    
    try {
      await addDoc(collection(db, 'ratings'), {
        toolId: tool.id,
        userId: user.uid,
        rating,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'ratings');
    }
    
    setTimeout(() => setIsRatingSubmitted(false), 2000);
  }, [user, tool.id, signIn]);

  const handleFavorite = React.useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      signIn();
      return;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        favorites: isFavorited ? arrayRemove(tool.id) : arrayUnion(tool.id)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  }, [user, tool.id, isFavorited, signIn]);

  const handleShare = React.useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    soundService.playSelect();
    const shareUrl = window.location.origin + '/tool/' + tool.id;
    if (navigator.share) {
      try {
        await navigator.share({
          title: tool.name,
          text: tool.description,
          url: shareUrl
        });
      } catch (err) {
        // Canceled or failed - fallback gracefully
        try {
          await navigator.clipboard.writeText(shareUrl);
          setShowCopiedToast(true);
          setTimeout(() => setShowCopiedToast(false), 2000);
        } catch (clipErr) {
          console.error("Clipboard copy failed:", clipErr);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShowCopiedToast(true);
        setTimeout(() => setShowCopiedToast(false), 2000);
      } catch (clipErr) {
        console.error("Clipboard copy failed:", clipErr);
      }
    }
  }, [tool]);

  const avgUserRating = React.useMemo(() => {
    const allRatings = [...(tool.userRatings || []), ...realRatings.map(r => r.rating)];
    if (allRatings.length === 0) return null;
    const sum = allRatings.reduce((a, b) => a + b, 0);
    return (sum / allRatings.length).toFixed(1);
  }, [tool.userRatings, realRatings]);

  const domain = React.useMemo(() => {
    try {
      return new URL(tool.link).hostname;
    } catch {
      return '';
    }
  }, [tool.link]);

  const neuralMatch = React.useMemo(() => {
    // Deterministic "match" score based on tool ID for consistent UI
    const seed = tool.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return 90 + (seed % 10);
  }, [tool.id]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      whileHover={{ y: -12, scale: 1.01 }}
      onMouseEnter={() => soundService.playHover()}
      onClick={() => {
        soundService.playSelect();
        navigate(`/tool/${tool.id}`);
      }}
      className={`group relative rounded-[3rem] overflow-hidden bg-white transition-all duration-700 flex flex-col h-full cursor-pointer border ${
        tool.isPremium 
        ? 'border-indigo-200 shadow-2xl shadow-indigo-500/10 bg-gradient-to-b from-indigo-50/30 to-white' 
        : 'border-slate-100 shadow-lg shadow-slate-200/40'
      } hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 ${isComparing ? 'ring-2 ring-indigo-600 shadow-xl shadow-indigo-600/10' : ''}`}
    >
      {/* Interactive Neural Scan Sweep on Hover */}
      <motion.div 
        className="absolute inset-x-0 h-[1.5px] bg-indigo-500/50 blur-[1px] pointer-events-none z-50 opacity-0 group-hover:opacity-100"
        initial={{ top: "0%" }}
        whileHover={{
          top: ["0%", "100%"],
          transition: {
            duration: 2.2,
            repeat: Infinity,
            ease: "linear"
          }
        }}
      />

      {/* Cyberphosphor Digital Background Grid on Hover */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:16px_16px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      {/* Premium Interactive Glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/10 blur-[80px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-gold/5 blur-[80px] rounded-full" />
      </div>

      {tool.isTrending && (
         <div className="absolute top-8 left-8 z-50">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 backdrop-blur-md text-[9px] font-black text-white uppercase tracking-[0.3em] border border-slate-800 shadow-2xl animate-pulse">
               <Zap className="w-3 h-3 fill-indigo-400 text-indigo-400" />
               Trending Node
            </div>
         </div>
      )}
      <div className="relative aspect-[16/11] overflow-hidden bg-slate-50/50">
        {/* Brand Integration Layer */}
        {domain ? (
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-1000 scale-150">
              <img 
                src={tool.cachedFavicon || generatedImageUrl || `https://www.google.com/s2/favicons?domain=${domain}&sz=128`} 
                alt=""
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                loading="lazy"
              />
            </div>
 
            <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent z-10" />
            
            <div className="relative z-20 transition-all duration-1000 group-hover:scale-105 group-hover:translate-y-[-10px]">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white border border-slate-100 flex items-center justify-center shadow-xl group-hover:border-indigo-500/30 group-hover:shadow-indigo-500/10 transition-all duration-700 p-5">
                <img 
                  src={tool.cachedFavicon || `https://www.google.com/s2/favicons?domain=${domain}&sz=256`} 
                  alt={`${tool.name} logo`}
                  className="w-full h-full object-contain grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>
            </div>
 
            {/* AI Control Rack */}
            <div className="absolute bottom-6 right-6 z-40 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-700">
              <button
                onClick={(e) => { e.stopPropagation(); handleGenerateImage(e); }}
                disabled={isGenerating}
                className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-xl group/gen"
                title="Neural Visual"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              </button>
              
              <button
                onClick={(e) => { e.stopPropagation(); handleEnhance(e); }}
                disabled={isEnhancing}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all shadow-xl ${
                  showAiMode 
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
                title="Cortex Sync"
              >
                {isEnhancing ? <Loader2 className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
             <img src={tool.image} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700" alt="" referrerPolicy="no-referrer" loading="lazy" />
          </div>
        )}
        
        {/* Floating Badges */}
        <div className="absolute top-5 left-5 z-40 flex flex-col gap-2">
          {tool.isVerified && (
            <div className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg flex items-center gap-2 shadow-lg scale-90 origin-left">
               <ShieldCheck className="w-3 h-3" />
               <span className="text-[8px] font-black uppercase tracking-widest italic leading-none">Verified</span>
            </div>
          )}
          {tool.isTrending && (
            <div className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg flex items-center gap-2 shadow-lg scale-90 origin-left">
               <Zap className="w-3 h-3" />
               <span className="text-[8px] font-black uppercase tracking-widest italic leading-none">Trending</span>
            </div>
          )}
          {tool.isNew && (
            <div className="px-3 py-1.5 bg-rose-500 text-white rounded-lg flex items-center gap-2 shadow-lg scale-90 origin-left">
               <Sparkles className="w-3 h-3" />
               <span className="text-[8px] font-black uppercase tracking-widest italic leading-none">New Protocol</span>
            </div>
          )}
          <div className="px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-100 rounded-xl flex items-center gap-2 shadow-sm">
             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
             <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-900 italic leading-none">
                {tool.category || 'Neural'}
             </span>
          </div>
        </div>
      </div>
      
      <div className="p-8 pt-10 flex flex-col flex-grow bg-white relative z-20">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
             <div className="px-3.5 py-2 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-700 italic">
                  {tool.category || 'Neural'}
                </span>
             </div>
             <div className="px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-1.5 shrink-0">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
                  {getReadingTime(tool.description)}
                </span>
             </div>
          </div>
          <div className="flex items-center bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl text-indigo-600 shadow-sm shrink-0">
            <Star className="w-3.5 h-3.5 fill-indigo-600" />
            <span className="ml-1.5 text-sm font-black text-slate-900 leading-none italic">{avgUserRating || tool.rating}</span>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <h3 className="text-2xl font-display font-black text-slate-900 tracking-tight leading-none uppercase italic group-hover:text-indigo-600 transition-colors duration-500">
            {tool.name}
          </h3>
          <p className="text-[13px] font-medium text-slate-500 line-clamp-3 leading-relaxed italic opacity-80 group-hover:opacity-100 transition-opacity">
             {tool.description}
          </p>
        </div>

        <div className="flex gap-3 mb-10">
          <button 
             onClick={(e) => { e.stopPropagation(); onCompare?.(tool); }}
             className={`flex-1 flex items-center justify-center gap-3 px-4 py-4 rounded-2xl border transition-all text-[9px] font-black uppercase tracking-[0.2em] italic ${
               isComparing 
               ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl' 
               : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-white hover:border-slate-200 hover:text-slate-900 hover:shadow-sm'
             }`}
          >
            <GitCompare className="w-4 h-4" />
            <span>{isComparing ? 'Neural Linking' : 'Cross-Compare'}</span>
          </button>
          
          <button 
             onClick={(e) => { e.stopPropagation(); handleFavorite(e); }}
             className={`flex items-center justify-center px-5 py-4 rounded-2xl border transition-all ${
               isFavorited 
               ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-600' 
               : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-white hover:border-slate-200 hover:text-slate-900 hover:shadow-sm'
             }`}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>

          <button 
             onClick={(e) => { e.stopPropagation(); handleShare(e); }}
             className="flex items-center justify-center px-5 py-4 rounded-2xl border bg-slate-50 border-slate-100 text-slate-400 hover:bg-white hover:border-slate-200 hover:text-slate-900 hover:shadow-sm transition-all"
             title="Share Protocol"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
 
        <div className="mt-auto pt-8 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em] italic leading-none">Access Node</span>
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.4em] mt-2 leading-none">Status: Available</span>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); navigate(`/tool/${tool.id}`); }}
            className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl active:scale-95 group/arrow"
          >
            <ArrowRight className="w-5 h-5 group-hover/arrow:translate-x-1 transition-transform duration-300" />
          </button>
        </div>

        <AnimatePresence>
          {showCopiedToast && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className="absolute inset-x-8 bottom-28 bg-indigo-950 text-white p-4 rounded-2.5xl text-center shadow-2xl z-[100] border border-indigo-500/20 backdrop-blur-md bg-opacity-95"
            >
              <div className="flex items-center justify-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">Link Copy Ho Gaya!</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
 
        {isRatingSubmitted && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute inset-x-8 top-1/2 -translate-y-1/2 bg-zinc-900 text-white p-6 rounded-3xl text-center shadow-2xl z-[100] border border-white/10"
          >
            <Zap className="w-8 h-8 text-indigo-400 mx-auto mb-3 animate-pulse" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] italic">Neural Link Established</p>
            <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-[0.3em] mt-2 italic">Cortex Data Synchronized</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
});
