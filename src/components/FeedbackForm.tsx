import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, MessageSquare, Star, Loader2, Sparkles, Zap } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { soundService } from '../services/soundService';
import { useAuth } from '../context/AuthContext';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const { user } = useAuth();
  const [rating, setRating] = React.useState(0);
  const [hoverRating, setHoverRating] = React.useState<number | null>(null);
  const [message, setMessage] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !message.trim()) return;

    setIsSubmitting(true);
    soundService.playWhoosh();
    
    try {
      await addDoc(collection(db, 'feedback'), {
        userId: user?.uid || 'anonymous',
        userEmail: user?.email || 'anonymous',
        rating,
        message,
        createdAt: serverTimestamp(),
        source: 'web_portal'
      });
      
      setIsSuccess(true);
      soundService.playSelect();
      setTimeout(() => {
        setIsSuccess(false);
        setRating(0);
        setMessage('');
        onClose();
      }, 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020617]/80 backdrop-blur-xl"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-full max-w-xl glass-card rounded-[3rem] border-white/10 overflow-hidden relative shadow-3xl bg-slate-950"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500 to-emerald-500/0" />
            
            <div className="p-12 relative">
              <button 
                onClick={onClose}
                className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center mb-10">
                <div className="badge-premium mb-4 mx-auto w-fit">
                   <MessageSquare className="w-4 h-4" />
                   <span>Neural Feedback Loop</span>
                </div>
                <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">
                  Calibrate the <span className="text-gradient">System.</span>
                </h2>
                <p className="text-slate-500 text-sm mt-4 italic font-medium">
                  Your feedback synchronizes our neural networks. Help us refine the matrix.
                </p>
              </div>

              {isSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6">
                    <Sparkles className="w-10 h-10 text-emerald-500" />
                  </div>
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-[0.2em] mb-2">Signal Received</h3>
                  <p className="text-slate-500 text-xs italic font-black uppercase tracking-widest">Calibration successful.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Rating */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 italic flex items-center gap-3">
                      <Zap className="w-3 h-3 text-emerald-500" />
                      Neural Satisfaction Index
                    </label>
                    <div className="flex justify-center gap-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => {
                            soundService.playHover();
                            setRating(star);
                          }}
                          className={`w-14 h-14 rounded-2xl border transition-all duration-500 flex items-center justify-center ${
                            (hoverRating || rating) >= star 
                            ? 'bg-amber-500/10 border-amber-500 text-amber-500 shadow-lg shadow-amber-500/20' 
                            : 'bg-white/5 border-white/5 text-slate-700 hover:border-white/10'
                          }`}
                        >
                          <Star className={`w-6 h-6 ${(hoverRating || rating) >= star ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 italic flex items-center gap-3">
                      <MessageSquare className="w-3 h-3 text-indigo-500" />
                      Transmission Payload
                    </label>
                    <textarea 
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Input your observation, bug report, or feature request..."
                      className="w-full bg-slate-900/50 border border-white/10 rounded-[2rem] p-6 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all min-h-[150px] placeholder:italic placeholder:text-slate-700 font-medium"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={isSubmitting || !rating || !message.trim()}
                    className={`button-premium w-full !py-6 !rounded-[2rem] flex items-center justify-center gap-4 group ${
                      (isSubmitting || !rating || !message.trim()) 
                      ? 'opacity-50 cursor-not-allowed grayscale' 
                      : ''
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="font-black uppercase tracking-widest italic">Synchronizing...</span>
                      </>
                    ) : (
                      <>
                        <span className="font-black uppercase tracking-widest italic">Submit Signal</span>
                        <Send className="w-5 h-5 group-hover:translate-x-3 group-hover:-translate-y-3 transition-transform" />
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
