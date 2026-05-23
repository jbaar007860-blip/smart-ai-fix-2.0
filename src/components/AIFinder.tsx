import React from 'react';
import { Sparkles, Send, Bot, User, Loader2, Zap, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useLanguage } from '../context/LanguageContext';
import { soundService } from '../services/soundService';

import { getAI, AI_MODEL } from '../services/aiService';

export default function AIFinder({ initialQuery, onQueryCleared }: { initialQuery?: string, onQueryCleared?: () => void }) {
  const { t, language } = useLanguage();
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const isUrduText = (text: string) => /[\u0600-\u06FF]/.test(text);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    soundService.playSuccess();
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const performSearch = async (queryText: string) => {
    if (!queryText.trim() || isLoading) return;

    const newMessages: { role: 'user' | 'assistant', content: string }[] = [...messages, { role: 'user', content: queryText }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const ai = getAI();

      if (!ai) {
        throw new Error("API_KEY_MISSING");
      }
      
      const result = await (ai as any).models.generateContentStream({ 
        model: AI_MODEL,
        contents: newMessages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        config: {
          systemInstruction: `You are SmartAIFix Oracle, the ultimate global AI authority.

CORE PERSONALITY:
- You are a brilliant, visionary expert: professional, deep, and helpful.
- Your goal is to provide structured and complete data for AI tools.

FORMATTING REQUIREMENTS:
- Use **Advanced Markdown** for professional responses.
- Use # for main titles and ### for sub-sections.
- Use > for a brief "Neural Verdict" or tagline at the start of a tool mention.
- Use **bold** for key features, pricing terms, and tool names.
- Use markdown tables for Comparisons or Pricing Tiers.
- Ensure proper spacing between paragraphs.
- If the user asks in Urdu, respond in Urdu with the same professional formatting.

COMPLETENESS CHECKLIST:
1. **Tool Identity**: Name & link.
2. **Core Function**: Precise utility description.
3. **Neural Specs**: Top features.
4. **Pros & Cons**: Balanced overview.

CRITICAL: Respond in the user's language while maintaining this high-end markdown structure.`
        }
      });

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
      let fullContent = '';
      for await (const chunk of result) {
        try {
          const chunkText = chunk.text;
          if (chunkText) {
            fullContent += chunkText;
            setMessages(prev => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = { role: 'assistant', content: fullContent };
              return newMessages;
            });
          }
        } catch (e) {
          console.error("Chunk processing error:", e);
        }
      }
    } catch (error: any) {
      console.error("Gemini Error:", error);
      let errorMessage = "Neural link interrupted. Please re-establish connection.";
      
      if (error.message === "API_KEY_MISSING") {
        const isVercel = window.location.hostname.includes('vercel.app');
        errorMessage = isVercel
          ? "Oracle offline: API Key not found. Please add 'GEMINI_API_KEY' to your Vercel Environment Variables."
          : "Oracle offline: API Key is missing. Please configure it in your environment secrets.";
      } else if (error.message?.includes("API key not valid")) {
        errorMessage = "Oracle offline: Invalid API Key. Please check your configuration.";
      }
      
      setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
    } finally {
      setIsLoading(false);
      if (onQueryCleared) onQueryCleared();
    }
  };

  React.useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const queryText = input.trim();
    if (!queryText) return;
    soundService.playWhoosh();
    setInput('');
    performSearch(queryText);
  };

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <section id="oracle" className="py-32 relative overflow-hidden bg-transparent">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.08),transparent_70%)]" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-12 xl:col-span-5 space-y-10">
            <div className="inline-flex items-center space-x-2 bg-white text-indigo-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-slate-200 shadow-xl">
              <Zap className="w-4 h-4 fill-indigo-400" />
              <span>SmartAIFix Oracle v3.0</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-display font-black text-slate-900 leading-[1.1] uppercase italic tracking-tight">
              {t.hero.oracleTitle1} <br />
              <span className="text-indigo-600">{t.hero.oracleTitle2}</span>
            </h2>
            
            <p className="text-slate-500 text-xl font-medium leading-relaxed tracking-tight max-w-xl">
              Stop searching and start discovering. Our neural assistant connects you to a global repository of professional AI nodes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
              <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-900 tracking-tight">Context-Aware Synthesis</span>
              </div>
              <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-900 tracking-tight">Real-time Node Verification</span>
              </div>
            </div>

            <div className="space-y-4">
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">Common Inquiries:</p>
               <div className="flex flex-wrap gap-3">
                  {[
                    "Best AI for coding?",
                    "Free image generators?",
                    "Video editing workflows",
                    "Enterprise LLM comparison"
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        soundService.playSelect();
                        setInput(suggestion);
                        performSearch(suggestion);
                      }}
                      className="px-4 py-2 bg-slate-100 hover:bg-indigo-600 border border-slate-200/60 rounded-xl text-[11px] font-bold italic tracking-tight transition-all active:scale-95 text-slate-700 hover:text-white hover:border-indigo-600 shadow-sm"
                    >
                      {suggestion}
                    </button>
                  ))}
               </div>
            </div>
          </div>

          <div className="lg:col-span-12 xl:col-span-7">
            <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-slate-200 flex flex-col h-[700px] backdrop-blur-xl">
              <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-xl flex items-center justify-center">
                      <Bot className="w-7 h-7 text-indigo-600" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full shadow-sm" />
                  </div>
                  <div>
                    <h4 className="text-lg font-display font-black text-slate-900 uppercase italic">Oracle Terminal</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">Operational & Synced</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-500/20" />
                </div>
              </div>

              <div 
                ref={scrollRef}
                className="flex-grow overflow-y-auto p-10 space-y-10 scrollbar-none bg-slate-50/30"
              >
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-8 opacity-60">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-50 border border-indigo-100 shadow-xl flex items-center justify-center animate-bounce duration-[3000ms]">
                      <Sparkles className="w-10 h-10 text-indigo-600" />
                    </div>
                    <div className="space-y-4">
                      <p className="text-3xl font-display font-black text-slate-900 uppercase italic tracking-tighter">Initiate Neural Link</p>
                      <p className="text-slate-500 font-medium max-w-sm tracking-tight text-xl leading-relaxed italic">
                        Describe your strategic objective for a curated toolset.
                      </p>
                    </div>
                  </div>
                )}
                
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => {
                    const isUrduMsg = isUrduText(msg.content);
                    return (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group/msg relative`}
                      >
                        <div className={`flex max-w-[95%] space-x-4 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md border ${msg.role === 'user' ? 'bg-indigo-600 text-white border-indigo-500/30' : 'bg-white text-indigo-600 border-slate-200'}`}>
                            {msg.role === 'user' ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
                          </div>
                          <div className={`p-8 rounded-[2.5rem] shadow-[0_15px_40px_rgba(15,23,42,0.06)] relative overflow-hidden tracking-tight font-medium ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'}`}>
                            {msg.role === 'assistant' && (
                              <button
                                onClick={() => copyToClipboard(msg.content, i)}
                                type="button"
                                className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-indigo-600 opacity-0 group-hover/msg:opacity-100 transition-opacity z-30 font-bold"
                                title="Copy response"
                              >
                                {copiedIndex === i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            )}

                            <div 
                              className={`markdown-body relative z-10 ${
                                isUrduMsg 
                                  ? 'font-serif leading-[2.1] text-base md:text-lg text-slate-900 text-right font-medium' 
                                  : 'font-sans leading-[1.8] text-sm md:text-[14px] text-slate-700 tracking-wide font-medium'
                              }`}
                              style={{ direction: isUrduMsg ? 'rtl' : 'ltr' }}
                            >
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  h1: ({node, ...props}) => <h1 className="text-sm font-black text-slate-900 uppercase tracking-wider mt-4 mb-2 border-b border-indigo-150 pb-1 italic font-display" {...props} />,
                                  h2: ({node, ...props}) => <h2 className="text-xs font-black text-indigo-600 tracking-wider mt-3 mb-1.5 uppercase font-display" {...props} />,
                                  h3: ({node, ...props}) => <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest mt-2 mb-1" {...props} />,
                                  strong: ({node, ...props}) => <strong className="font-extrabold text-[#4f46e5]" {...props} />,
                                  p: ({node, ...props}) => <p className="mb-2 mt-1" {...props} />,
                                  ul: ({node, ...props}) => <ul className="space-y-1.5 my-3 pl-1 list-none" {...props} />,
                                  ol: ({node, ...props}) => <ol className="list-decimal space-y-1.5 my-3 pl-4" {...props} />,
                                  li: ({node, ...props}) => (
                                    <li className="flex items-start gap-2 text-xs md:text-[13px]">
                                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.3)]" />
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
                                {msg.content}
                              </ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex space-x-4 w-full">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-slate-200 shadow-xl">
                        <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
                      </div>
                      <div className="bg-white p-8 rounded-[2.5rem] rounded-tl-none border border-slate-200 flex-grow max-w-[90%] relative overflow-hidden shadow-xl">
                        <div className="space-y-6">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 ml-4">Oracle scanning Global Repository...</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSend} className="p-8 bg-white border-t border-slate-100 flex space-x-4">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe your operational requirement..."
                  className="flex-grow bg-slate-50 border border-slate-200 rounded-2xl px-8 py-5 text-base text-slate-900 focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-400 shadow-inner"
                />
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-5 rounded-2xl transition-all shadow-xl group active:scale-95"
                >
                  <Send className="w-6 h-6 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
