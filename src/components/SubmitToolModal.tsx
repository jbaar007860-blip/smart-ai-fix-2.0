import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Sparkles, Link as LinkIcon, Tag, DollarSign, Info, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { GoogleGenAI } from "@google/genai";
import { FaviconCacheService } from '../services/faviconCacheService';

interface SubmitToolModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  'Writers', 'Designers', 'Developers', 'Marketing', 'Video', 'Audio', 
  'Productivity', 'Business', 'Research', 'Education', 'Social Media', 
  '3D & Gaming', 'Finance', 'Legal', 'Customer Support', 'UI/UX Design',
  'Architecture', 'Fashion', 'Interior Design', 'Product Design',
  'UX Research', 'Motion Design', 'Illustration', 'Data Science',
  'DevOps', 'Cybersecurity'
];

export default function SubmitToolModal({ isOpen, onClose }: SubmitToolModalProps) {
  const { user, profile, signIn } = useAuth();
  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    url: '',
    category: '',
    pricing: 'free',
    tags: [] as string[]
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [isGeneratingTags, setIsGeneratingTags] = React.useState(false);
  const [urlStatus, setUrlStatus] = React.useState<'idle' | 'valid' | 'invalid'>('idle');

  const validateUrl = (url: string) => {
    try {
      new URL(url);
      setUrlStatus('valid');
      return true;
    } catch {
      setUrlStatus('invalid');
      return false;
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, url: value });
    if (value) {
      validateUrl(value);
    } else {
      setUrlStatus('idle');
    }
  };

  const generateAiTags = async () => {
    if (!formData.name || !formData.description) {
      alert('Neural sync requires both name and description telemetry.');
      return;
    }

    setIsGeneratingTags(true);
    try {
      const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || (process as any).env?.GEMINI_API_KEY || (process as any).env?.Smart_AI_Fix;
      if (!apiKey) throw new Error('Neural API Key missing.');

      const genAI = new GoogleGenAI({ apiKey });
      
      const prompt = `Generate 5 relevant SEO tags for an AI tool called "${formData.name}". 
      Description: "${formData.description}". 
      Return ONLY a comma-separated list of tags in lowercase. No explanation.`;

      const result = await (genAI as any).models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });
      const text = result.text || '';
      const tags = text
        .split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(tag => tag.length > 0);

      setFormData(prev => ({ ...prev, tags }));
    } catch (error) {
      console.error('Neural Sync Error:', error);
    } finally {
      setIsGeneratingTags(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      signIn();
      return;
    }

    if (urlStatus === 'invalid') {
      alert('Signal link is corrupted. Please provide a valid URL.');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const cachedFavicon = await FaviconCacheService.fetchAndCache(formData.url, formData.name);
      const path = 'submissions';
      await addDoc(collection(db, path), {
        ...formData,
        cachedFavicon,
        userId: user.uid,
        userName: user.displayName,
        userEmail: user.email,
        walletAddress: profile?.walletAddress || null,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      
      setIsSuccess(true);
      
      // Reset after some time
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
        setFormData({
          name: '',
          description: '',
          url: '',
          category: '',
          pricing: 'free',
          tags: []
        });
        setUrlStatus('idle');
      }, 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'submissions');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-xl glass-card rounded-[2.5rem] border-white/10 overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 via-indigo-500 to-emerald-500 animate-gradient-x" />
            
            <div className="p-8 md:p-12">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="inline-flex items-center space-x-2 text-emerald-400 font-black text-[10px] uppercase tracking-[0.2em] mb-2">
                    <Sparkles className="w-3 h-3" />
                    <span>Neural Signal Input</span>
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">Submit Tool.</h2>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Guidelines Section */}
              <div className="mb-8 p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4 flex items-center gap-2">
                  <Info className="w-3 h-3" />
                  Submission Protocol
                </h3>
                <ul className="space-y-2">
                  {[
                    'Tool must be functional and unique.',
                    'Provide a high-fidelity description.',
                    'Verify the destination URL is secure.',
                    'Classification must match primary utility.'
                  ].map((guideline, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="w-1 h-1 bg-emerald-500 rounded-full mt-1.5" />
                      <span className="text-[11px] text-slate-400 italic font-medium leading-tight">{guideline}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-12 text-center"
                >
                  <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Send className="w-10 h-10 text-emerald-500" />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2">Submission Received!</h3>
                  <p className="text-slate-400">Our team will review your tool shortly. Thank you for contributing to SmartAIFix!</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tool Name</label>
                    <div className="relative">
                      <Info className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        required
                        type="text"
                        placeholder="e.g. ChatGPT, Midjourney..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Website URL</label>
                       <div className="relative">
                         <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                         <input
                           required
                           type="url"
                           placeholder="https://..."
                           className={`w-full bg-white/5 border rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 transition-all ${
                             urlStatus === 'valid' ? 'border-emerald-500/50 focus:ring-emerald-500/50' : 
                             urlStatus === 'invalid' ? 'border-rose-500/50 focus:ring-rose-500/50' : 
                             'border-white/10 focus:ring-emerald-500/50'
                           }`}
                           value={formData.url}
                           onChange={handleUrlChange}
                         />
                         <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            {urlStatus === 'valid' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                            {urlStatus === 'invalid' && <AlertCircle className="w-4 h-4 text-rose-500" />}
                         </div>
                       </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Category</label>
                      <div className="relative">
                        <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <select
                          required
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all cursor-pointer"
                          value={formData.category}
                          onChange={e => setFormData({ ...formData, category: e.target.value })}
                        >
                          <option value="" disabled className="bg-slate-900">Select Category</option>
                          {CATEGORIES.map(cat => (
                            <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">AI Generated Tags</label>
                      <button
                        type="button"
                        onClick={generateAiTags}
                        disabled={isGeneratingTags || !formData.name || !formData.description}
                        className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-emerald-400 hover:text-emerald-300 disabled:opacity-30 disabled:hover:text-emerald-400 transition-colors"
                      >
                        {isGeneratingTags ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                        Generate Tags
                      </button>
                    </div>
                    <div className="min-h-[50px] p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-wrap gap-2">
                      <AnimatePresence>
                        {formData.tags.length > 0 ? (
                          formData.tags.map((tag, i) => (
                            <motion.span
                              key={tag}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full flex items-center gap-1.5"
                            >
                              #{tag}
                              <button 
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, tags: prev.tags.filter((_, idx) => idx !== i) }))}
                                className="hover:text-white"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </motion.span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-600 italic font-medium">Neural tags will appear here...</span>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Pricing Model</label>
                    <div className="grid grid-cols-3 gap-4">
                      {['free', 'freemium', 'paid'].map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFormData({ ...formData, pricing: type })}
                          className={`py-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                            formData.pricing === type 
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                              : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Description</label>
                    <textarea
                      required
                      placeholder="Tell us what this tool does and why it's great..."
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none"
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <button
                    disabled={isSubmitting}
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-500 to-indigo-600 text-white py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center space-x-3"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit for Review</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
