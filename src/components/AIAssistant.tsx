import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, X, Bot, User, Loader2, Minimize2, Maximize2, Terminal, Cpu, MessageSquare, HelpCircle, ArrowUpRight, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { tools } from '../data/tools';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getAI, AI_MODEL } from '../services/aiService';
import { soundService } from '../services/soundService';

export default function AIAssistant() {
  const { t, isUrdu } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string; tools?: any[] }[]>([
    { 
      role: 'model', 
      text: "Neural Link Established. I am Oracle, your Sovereign AI Guide. Share your objective, what you are trying to build, or your current technical query. I will instantly scan the global synapse network of 100+ premium AI protocols to find your perfect solution." 
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  // Detector for Urdu / Arabic text characters
  const isUrduText = (text: string) => {
    return /[\u0600-\u06FF]/.test(text);
  };

  const handleSend = async (customMessage?: string) => {
    const activeMsg = customMessage || message;
    if (!activeMsg.trim() || isTyping) return;

    setMessage('');
    setChatHistory(prev => [...prev, { role: 'user', text: activeMsg }]);
    setIsTyping(true);

    try {
      const ai = getAI();
      if (!ai) {
        const isVercel = window.location.hostname.includes('vercel.app');
        const helpText = isVercel 
          ? "⚠️ **Neural System Offline**: API Key missing. Please go to your Vercel Dashboard -> Settings -> Environment Variables and configure `GEMINI_API_KEY`."
          : "⚠️ **Neural Connectivity Error**: Please configure your Gemini API Key in your workspace settings Secrets panel first.";
        
        setChatHistory(prev => [...prev, { role: 'model', text: helpText }]);
        setIsTyping(false);
        return;
      }

      // We slice tools to provide high-quality structural context back to the model
      const simplifiedTools = tools.map(({ id, name, category, description, isFree, rating }) => ({ id, name, category, description, isFree, rating }));

      const response = await (ai as any).models.generateContent({ 
        model: AI_MODEL,
        config: {
          systemInstruction: `You are the Sovereign resident AI Oracle. Your main architecture is powered by DeepMind elite design standards. Provide professional, beautiful, and structured instructions.

Context of Premium Directory: ${JSON.stringify(simplifiedTools.slice(0, 18))}

FORMATTING GUIDELINES:
- Use **Advanced Markdown formatting** styled for developer-grade output.
- Use **bold** for tools or vital concepts to highlight them.
- Use Bullet Points to break down steps clearly.
- Create small tables comparing suggestions if relevant.
- Bold subheadings using "### [Section Name]".
- Keep answers dense with real utility, avoid verbose fluff.

LANGUAGE SENSITIVITY:
- IMPORTANT: If user interacts with you in URDU (or Roman Urdu), you MUST answer him in a beautiful Urdu/Arabic script or Roman Urdu with correct sentence formatting. If English, always reply in pristine, futuristic English.`
        },
        contents: activeMsg
      });

      const aiResponse = response.text || "Diagnostic query failed to compile. Please try a different synapse.";
      
      // Auto extraction of mentioned tools
      const foundTools = tools.filter(t => aiResponse.toLowerCase().includes(t.name.toLowerCase()));

      setChatHistory(prev => [...prev, { role: 'model', text: aiResponse, tools: foundTools }]);
    } catch (error) {
      console.error("AI Assistant error:", error);
      setChatHistory(prev => [...prev, { role: 'model', text: "⚠️ **System Overload**: Core quantum processors experienced connection timeouts. Re-transmitting packets shortly." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    soundService.playSuccess();
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const quickPrompts = [
    { label: "🔍 Best design tools?", query: "Which are the best premium generative or vector design AI tools in the directory?" },
    { label: "💼 Writing & Copy?", query: "Recommend top AI tools for professional copywriting and content writing with their rating." },
    { label: "⚡ Code Assistants?", query: "Suggest the most advanced AI code assistants for high-performance software projects." },
    { label: "🎥 Audio/Video cores?", query: "Recommend tools to generate music or edit cinematic video with AI modules." }
  ];

  return (
    <>
      {/* Sovereign Floating Trigger Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => { soundService.playSelect(); setIsOpen(true); }}
            className="fixed bottom-8 right-8 z-[100] w-16 h-16 bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 text-white rounded-2xl shadow-3xl flex items-center justify-center border-2 border-indigo-500/30 hover:border-indigo-400 group transition-all"
            style={{ boxShadow: '0 0 35px rgba(99, 102, 241, 0.25)' }}
          >
            <Sparkles className="w-7 h-7 text-indigo-400 group-hover:text-amber-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
            <div className={`absolute -top-12 ${isUrdu ? 'left-0' : 'right-0'} bg-slate-950 border border-indigo-500/20 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.25em] text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-2xl`}>
              {t.oracle.trigger}
            </div>
            {/* Pulsing indicator core */}
            <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-indigo-500 border border-black animate-ping" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cybernetic Oracle Drawer Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              height: isMinimized ? '76px' : '650px',
              width: isMinimized ? '320px' : '480px'
            }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="fixed bottom-8 right-8 z-[100] bg-white border border-slate-200/90 rounded-[2.5rem] shadow-[0_32px_128px_-16px_rgba(15,23,42,0.18)] flex flex-col overflow-hidden backdrop-blur-2xl transition-all duration-300"
          >
            {/* Scanline grid overlay with extremely subtle opacity */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.01] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] bg-[size:100%_4px] z-0" />
            
            {/* Header Element */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/85 relative z-10 shrink-0">
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <div className="absolute -inset-1.5 bg-indigo-500/20 blur-md rounded-xl animate-pulse" />
                  <div className="relative w-12 h-12 bg-indigo-50 rounded-xl border border-indigo-150 flex items-center justify-center">
                    <Bot className="w-6 h-6 text-indigo-600" />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white animate-pulse" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-black text-slate-900 tracking-[0.25em] font-display uppercase leading-none">{t.oracle.name}</h3>
                    <span className="text-[7px] font-mono font-black text-indigo-650 uppercase tracking-widest bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-150">v4.5</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest font-mono">Matrix Core online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { soundService.playSelect(); setIsMinimized(!isMinimized); }}
                  className="p-2 rounded-xl bg-slate-100 border border-slate-200/60 hover:border-indigo-500/20 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                >
                  {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                </button>
                <button 
                  onClick={() => { soundService.playWhoosh(); setIsOpen(false); }}
                  className="p-2 rounded-xl bg-slate-100 border border-slate-200/60 hover:border-rose-500/20 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Main Chat Core */}
            {!isMinimized && (
              <>
                {/* Message display block */}
                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide relative z-10 custom-scrollbar bg-slate-50/50"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {chatHistory.map((chat, i) => {
                    const isUrduMsg = isUrduText(chat.text);
                    return (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex gap-3 max-w-[90%] ${chat.role === 'user' ? 'flex-row-reverse' : ''} items-start`}>
                          <div className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center border ${
                            chat.role === 'user' 
                              ? 'bg-indigo-650 border-indigo-550 text-white shadow-md' 
                              : 'bg-indigo-50 border-indigo-100/90 text-indigo-600'
                          }`}>
                            {chat.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                          </div>
                          
                          <div className="space-y-3 flex-1">
                            {/* Speech block */}
                            <div className={`px-5 py-4 rounded-[1.8rem] text-sm shadow-sm relative border ${
                              chat.role === 'user' 
                                ? 'bg-indigo-650 text-white rounded-tr-none border-indigo-550 text-left' 
                                : 'bg-white text-slate-800 border-slate-200/80 rounded-tl-none shadow-sm text-left'
                            } ${isUrduMsg ? 'text-right' : 'text-left'}`}>
                              
                              {/* Copy button for model response */}
                              {chat.role === 'model' && (
                                <button
                                  onClick={() => copyToClipboard(chat.text, i)}
                                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                  title="Copy response"
                                >
                                  {copiedIndex === i ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                </button>
                              )}

                              {/* Styled Markdown compiler */}
                              <div 
                                className={`prose prose-sm max-w-none ${
                                  isUrduMsg 
                                    ? 'font-serif leading-[2.1] text-lg text-slate-900 py-1' 
                                    : 'font-sans leading-[1.7] text-[13px] text-slate-700 font-medium'
                                }`}
                                style={{ direction: isUrduMsg ? 'rtl' : 'ltr' }}
                              >
                                <ReactMarkdown
                                  remarkPlugins={[remarkGfm]}
                                  components={{
                                    h1: ({node, ...props}) => <h1 className="text-sm font-black text-slate-900 uppercase tracking-wider mt-4 mb-2 border-b border-indigo-100 pb-1 italic font-display" {...props} />,
                                    h2: ({node, ...props}) => <h2 className="text-xs font-black text-indigo-600 tracking-wider mt-3 mb-1.5 uppercase font-display" {...props} />,
                                    h3: ({node, ...props}) => <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest mt-2 mb-1" {...props} />,
                                    strong: ({node, ...props}) => <strong className="font-extrabold text-indigo-700" {...props} />,
                                    p: ({node, ...props}) => <p className="mb-2 mt-1" {...props} />,
                                    ul: ({node, ...props}) => <ul className="space-y-1.5 my-3 pl-1 list-none" {...props} />,
                                    ol: ({node, ...props}) => <ol className="list-decimal space-y-1.5 my-3 pl-4" {...props} />,
                                    li: ({node, ...props}) => (
                                      <li className="flex items-start gap-2 text-xs md:text-[13px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                                        <span className="flex-grow">{props.children}</span>
                                      </li>
                                    ),
                                    code: ({node, inline, className, children, ...props}: any) => {
                                      if (inline) {
                                        return <code className="bg-indigo-50 text-indigo-600 font-mono text-[10px] px-1.5 py-0.5 rounded border border-indigo-100 font-bold" {...props}>{children}</code>
                                      }
                                      return (
                                        <div className="relative group/code my-4">
                                          <div className="absolute right-2 top-2">
                                            <span className="text-[8px] font-mono uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">CODE</span>
                                          </div>
                                          <pre className="bg-slate-900 text-indigo-50 font-mono text-xs p-4 rounded-xl border border-slate-800 overflow-x-auto shadow-inner">
                                            <code {...props}>{children}</code>
                                          </pre>
                                        </div>
                                      )
                                    },
                                    table: ({node, ...props}) => (
                                      <div className="overflow-x-auto my-4 rounded-xl border border-slate-200">
                                        <table className="w-full border-collapse text-left text-xs" {...props} />
                                      </div>
                                    ),
                                    thead: ({node, ...props}) => <thead className="bg-slate-50 text-indigo-600 font-black uppercase tracking-wider" {...props} />,
                                    th: ({node, ...props}) => <th className="p-2.5 border-b border-slate-100" {...props} />,
                                    td: ({node, ...props}) => <td className="p-2.5 border-b border-slate-100 text-slate-700" {...props} />,
                                    blockquote: ({node, ...props}) => <blockquote className="border-l-2 border-indigo-500/40 pl-3 italic text-indigo-800 bg-indigo-50/70 py-1.5 pr-2 rounded-r" {...props} />
                                  }}
                                >
                                  {chat.text}
                                </ReactMarkdown>
                              </div>
                            </div>

                            {/* Dynamically suggested clickable tool reference cards */}
                            {chat.tools && chat.tools.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {chat.tools.map(tool => (
                                  <Link 
                                    key={tool.id}
                                    to={`/tool/${tool.id}`}
                                    onClick={() => { soundService.playSelect(); setIsOpen(false); }}
                                    className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-600 border border-indigo-150 px-3.5 py-1.5 rounded-full text-[10px] font-black text-indigo-600 hover:text-white uppercase tracking-widest transition-all shadow-sm active:scale-95"
                                  >
                                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                                    {tool.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Typing effect matrix block placeholder */}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex gap-3 max-w-[85%] items-center animate-pulse">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                        </div>
                        <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono tracking-[0.25em] text-indigo-600 uppercase font-black">Syncing Synapses...</span>
                            <div className="flex gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping [animation-delay:0.2s]" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sub-Panel Interactive Prompts (only shown if chat is young to preserve vertical space) */}
                {chatHistory.length <= 2 && (
                  <div className="p-4 bg-slate-50 border-t border-slate-100 relative z-25 shrink-0">
                    <p className="text-[8px] font-black tracking-widest uppercase text-indigo-600 mb-2 px-2">Matrix Suggestions:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {quickPrompts.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            soundService.playSuccess();
                            handleSend(p.query);
                          }}
                          className="text-[9px] font-black uppercase tracking-wider text-slate-600 hover:text-indigo-600 bg-white hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-200 px-3.5 py-2 rounded-xl transition-all text-left"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Real-time secure Input overlay block */}
                <div className="p-5 border-t border-slate-100 bg-white relative z-20 shrink-0">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 rounded-[1.5rem] blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    <input 
                      type="text"
                      placeholder={isUrdu ? "اپنا سوال یہاں لکھیں..." : "Query the neural oracle..."}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          soundService.playWhoosh();
                          handleSend();
                        }
                      }}
                      className="relative w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 pr-16 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/5 transition-all placeholder:text-slate-400"
                    />
                    <button 
                      onClick={() => { soundService.playWhoosh(); handleSend(); }}
                      disabled={!message.trim() || isTyping}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-550 hover:scale-105 active:scale-95 disabled:opacity-20 disabled:hover:scale-100 transition-all shadow-xl shadow-indigo-600/15 group/btn"
                    >
                      {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />}
                    </button>
                  </div>
                  
                  {/* Footer status line */}
                  <div className="flex items-center justify-between mt-4 px-2">
                    <p className="text-[7px] font-black text-slate-450 uppercase tracking-[0.3em] font-mono">
                      Secure Neural Link // Core 104-SYN
                    </p>
                    <div className="flex gap-1.5">
                      <div className="w-1 h-1 rounded-full bg-indigo-500/50" />
                      <div className="w-1 h-1 rounded-full bg-indigo-500/35" />
                      <div className="w-1 h-1 rounded-full bg-indigo-500/15" />
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
