import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Brain, Cpu, Zap, Loader2, Bot, Beaker } from 'lucide-react';
import { getAI } from '../services/aiService';
import { soundService } from '../services/soundService';

export default function NeuralLab() {
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<{role: 'user' | 'ai', content: string}[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);
    soundService.playHover();

    try {
      const ai = getAI();
      if (!ai) throw new Error("Neural Engine Offline");
      
      const response = await (ai as any).models.generateContent({
        model: "gemini-3.5-flash",
        contents: userMsg
      });
      
      const text = response.text || "Neural engine returned zero density.";
      
      setMessages(prev => [...prev, { role: 'ai', content: text }]);
      soundService.playSuccess();
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', content: "CRITICAL ERROR: Connection to Neural Grid lost. Please check Admin API settings." }]);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <section className="py-24 relative" id="neural-lab">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-12">
           <div className="w-16 h-16 rounded-[2rem] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Beaker className="w-8 h-8 text-indigo-400" />
           </div>
           <div>
              <h2 className="text-4xl font-black text-white italic tracking-tighter">Neural <span className="text-brand-gold">Lab</span></h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Experimental AI Interaction Node</p>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
           <div className="lg:col-span-3 glass-card rounded-[3rem] border-white/5 h-[600px] flex flex-col overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
              
              {/* Messages Area */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-6 scrollbar-hide">
                 {messages.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                      <Bot className="w-16 h-16 text-indigo-500 mb-6" />
                      <p className="text-sm font-black text-white uppercase tracking-widest">Awaiting Input Sequence...</p>
                      <p className="text-[10px] text-slate-500 mt-2">The Neural Lab is primed for your inquiries</p>
                   </div>
                 ) : (
                   messages.map((m, i) => (
                     <motion.div
                       key={i}
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                     >
                        <div className={`max-w-[80%] p-6 rounded-[2rem] ${
                          m.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'
                        }`}>
                           <p className="text-sm font-medium leading-relaxed">{m.content}</p>
                        </div>
                     </motion.div>
                   ))
                 )}
                 {isLoading && (
                   <div className="flex justify-start">
                      <div className="bg-white/5 border border-white/5 p-6 rounded-[2rem] rounded-tl-none">
                         <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                      </div>
                   </div>
                 )}
              </div>

              {/* Input Area */}
              <div className="p-8 bg-black/40 border-t border-white/5">
                 <div className="relative">
                    <input 
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Input query for the Neural Engine..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white font-bold outline-none focus:border-indigo-500/50 transition-all pr-20"
                    />
                    <button 
                      onClick={handleSend}
                      disabled={isLoading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
                    >
                       <Send className="w-5 h-5" />
                    </button>
                 </div>
              </div>
           </div>

           {/* Sidebar Control */}
           <div className="space-y-6">
              <div className="glass-card p-8 rounded-[2.5rem] border-white/5">
                 <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-brand-gold" />
                    Engine Status
                 </h4>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] text-slate-500 font-bold uppercase">Core Identity</span>
                       <span className="text-[10px] text-brand-gold font-black italic">Gemini v1.5</span>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] text-slate-500 font-bold uppercase">Latency</span>
                       <span className="text-[10px] text-emerald-500 font-black italic">42ms</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mt-2">
                       <motion.div 
                         animate={{ width: ['20%', '80%', '40%', '60%'] }}
                         transition={{ duration: 4, repeat: Infinity }}
                         className="h-full bg-indigo-500" 
                       />
                    </div>
                 </div>
              </div>

              <div className="glass-card p-8 rounded-[2.5rem] border-white/5 bg-brand-gold/5">
                 <p className="text-[8px] font-black text-brand-gold uppercase leading-loose tracking-widest">
                    The Lab uses your global API configuration. Ensure the Gemini protocol is active in the Master Dashboard.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
