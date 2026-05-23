import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { MessageSquare, Sparkles, X, Send, Bot, User, Loader2, Cpu, Zap, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { soundService } from '../services/soundService';
import { tools } from '../data/tools';
import { getAI, AI_MODEL } from '../services/aiService';

type Action = 'idle' | 'walking' | 'jumping' | 'pushups' | 'sitting' | 'interacting' | 'adjusting_glasses' | 'checking_book' | 'victory' | 'nodding' | 'waving';
type Expression = 'neutral' | 'happy' | 'thinking' | 'surprised' | 'error';

export default function OracleCharacter() {
  const [position, setPosition] = useState({ x: 100, y: window.innerHeight - 120 });
  const [currentAction, setCurrentAction] = useState<Action>('idle');
  const [expression, setExpression] = useState<Expression>('neutral');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: "Neural link established. I am Oracle v2.4, the ultimate global AI authority. I have real-time access to every AI tool in existence. How can I transform your workflow with the world's most advanced technology today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTripping, setIsTripping] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(true);
  
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  const isUrduText = (text: string) => /[\u0600-\u06FF]/.test(text);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    soundService.playSuccess();
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsCalibrating(false), 2000);
    return () => clearTimeout(timer);
  }, []);
  const [isBlinking, setIsBlinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<HTMLDivElement>(null);

  // Random blinking
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
      }
    }, 3000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Track mouse for head tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Calculate head rotation based on mouse
  const getHeadRotation = () => {
    if (isDragging || isChatOpen) return { x: 0, y: 0 };
    const charRect = characterRef.current?.getBoundingClientRect();
    if (!charRect) return { x: 0, y: 0 };

    const charCenterX = charRect.left + charRect.width / 2;
    const charCenterY = charRect.top + charRect.height / 2;

    const diffX = mousePos.x - charCenterX;
    const diffY = mousePos.y - charCenterY;

    // Extremely subtle rotation to prevent any distortion
    const rotY = Math.max(-10, Math.min(10, diffX / 40));
    const rotX = Math.max(-8, Math.min(8, -diffY / 40));

    return { x: rotX, y: rotY };
  };

  const headRot = getHeadRotation();

  // Character "Brain" - Randomly decide what to do (Physical Movement)
  useEffect(() => {
    if (isChatOpen || isDragging) return;

    const interval = setInterval(() => {
      const rand = Math.random();
      
      if (rand < 0.35) {
        // Walk to a new spot
        const newX = Math.random() * (window.innerWidth - 120);
        
        // Randomly trip while walking (Funny behavior)
        if (Math.random() > 0.88) {
          setIsTripping(true);
          setTimeout(() => setIsTripping(false), 1500);
        }

        // Decide if walking on ground or an element
        const elements = document.querySelectorAll('h1, h2, .glass-card, .data-row, #directory');
        if (Math.random() > 0.65 && elements.length > 0) {
          const target = elements[Math.floor(Math.random() * elements.length)];
          const rect = target.getBoundingClientRect();
          setPosition({ x: rect.left + rect.width / 2 - 50, y: rect.top - 95 });
          setCurrentAction('walking');
        } else {
          setPosition({ x: newX, y: window.innerHeight - 130 });
          setCurrentAction('walking');
        }
        setTimeout(() => setCurrentAction('idle'), 2000);
      } else if (rand < 0.5) {
        setCurrentAction('jumping');
        setTimeout(() => {
          setCurrentAction('victory');
          setTimeout(() => setCurrentAction('idle'), 1500);
        }, 1000);
      } else if (rand < 0.6) {
        setCurrentAction('pushups');
        setTimeout(() => setCurrentAction('idle'), 3000);
      } else if (rand < 0.7) {
        setCurrentAction('adjusting_glasses');
        setTimeout(() => setCurrentAction('idle'), 2000);
      } else if (rand < 0.8) {
        setCurrentAction('checking_book');
        setTimeout(() => setCurrentAction('idle'), 2500);
      } else {
        setCurrentAction('idle');
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [isChatOpen, isDragging]);

  // Handle window resize to keep him on screen
  useEffect(() => {
    const handleResize = () => {
      setPosition(prev => ({
        x: Math.min(prev.x, window.innerWidth - 100),
        y: Math.min(prev.y, window.innerHeight - 120)
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    const newMessages: { role: 'user' | 'bot', text: string }[] = [...messages, { role: 'user', text: userMsg }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setExpression('thinking');
    setCurrentAction('nodding');
    setTimeout(() => setCurrentAction('idle'), 1000);

    const ai = getAI();
    if (!ai) {
      const isVercel = window.location.hostname.includes('vercel.app');
      const helpText = isVercel 
        ? "Neural Link Failed: API Key not found. Add 'GEMINI_API_KEY' to your Vercel Environment Variables and redeploy."
        : "Neural connectivity error: Please configure your API Key in the environment settings (Secrets panel).";
      
      setMessages(prev => [...prev, { role: 'bot', text: helpText }]);
      setIsLoading(false);
      setExpression('error');
      return;
    }

    try {
      const result = await (ai as any).models.generateContentStream({ 
        model: AI_MODEL,
        contents: newMessages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        })),
        config: {
          systemInstruction: `You are Oracle v2.4, the ultimate AI guide for SmartAIFix.

CORE PERSONALITY:
- Be a helpful, friendly, and highly intelligent expert. Use a sleek, technical but accessible tone.
- Your goal is to give professional and structured answers.
- You also have access to "Neural Labs" which features a Code Fixer (Transfuser), Quantum Diagnostics, and Roadmap generator. Direct users there for advanced technical solving.

FORMATTING REQUIREMENTS:
- Use **Advanced Markdown**.
- Use **bold** for emphasis on important terms or tool names.
- Use \`code spans\` for technical commands or IDs.
- Use bullet points for features or lists.
- For tool summaries, always use this structure:
  ### [Tool Name]
  - **Verdict**: [One sentence summary]
  - **Key Features**: List 2-3 points
- Use proper spacing between paragraphs.
- If giving a long answer, use ### headers to organize sections.

LANGUAGE MATCHING:
- IMPORTANT: Respond in the EXACT SAME LANGUAGE as the user (e.g., if they ask in Urdu, respond in Urdu; if in English, respond in English).`
        }
      });
      
      let fullText = '';
      setMessages(prev => [...prev, { role: 'bot', text: '' }]);

      for await (const chunk of result) {
        try {
          const chunkText = chunk.text;
          if (chunkText) {
            fullText += chunkText;
            setMessages(prev => {
              const updated = [...prev];
              updated[updated.length - 1] = { role: 'bot', text: fullText };
              return updated;
            });
          }
        } catch (e) {
          console.error("Chunk processing error:", e);
        }
      }

      setIsLoading(false);
      setExpression('happy');
      setTimeout(() => setExpression('neutral'), 3000);
    } catch (error: any) {
      console.error("Oracle Chat Error:", error);
      setExpression('error');
      
      let errorMessage = "Neural connection failed. Please check your network or API key.";
      if (error?.message?.includes('API_KEY_INVALID') || error?.message?.includes('403')) {
        errorMessage = "Oracle's brain is locked. Please ensure your API Key is correctly configured in the Secrets panel.";
      }
      
      setMessages(prev => [...prev, { role: 'bot', text: `⚠️ **SYSTEM ERROR**: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* The Character */}
      <motion.div
        ref={characterRef}
        drag
        dragMomentum={false}
        onDragStart={() => {
          setIsDragging(true);
          setCurrentAction('idle');
        }}
        onDragEnd={(_, info) => {
          setIsDragging(false);
          setPosition({ x: info.point.x - 40, y: info.point.y - 50 });
        }}
        className="fixed z-[9999] cursor-grab active:cursor-grabbing pointer-events-auto will-change-transform antialiased"
        animate={{ 
          x: position.x, 
          y: position.y,
          scale: isDragging ? 1.15 : currentAction === 'jumping' ? [1, 1.3, 0.7, 1.1, 1] : isTripping ? [1, 0.8, 1] : currentAction === 'victory' ? [1, 1.2, 1] : 1,
          rotate: isDragging ? [0, 10, -10, 0] : isTripping ? [0, 45, -15, 0] : currentAction === 'pushups' ? [0, -20, 0, -20, 0] : currentAction === 'victory' ? [0, 15, -15, 0] : currentAction === 'nodding' ? [0, 10, 0, 10, 0] : 0,
          // Only apply nodding rotation to the main container, not mouse tracking
          rotateX: currentAction === 'nodding' ? [0, 20, 0, 20, 0] : 0
        }}
        transition={{ 
          type: 'spring', 
          stiffness: 70, 
          damping: 12,
          scale: { type: 'tween', duration: 0.8, times: [0, 0.2, 0.4, 0.6, 1], repeat: currentAction === 'jumping' ? 1 : 0 },
          rotate: { type: 'tween', duration: 0.3, repeat: currentAction === 'pushups' ? 5 : isDragging ? Infinity : currentAction === 'victory' ? 2 : 0 },
          rotateX: { type: 'tween', duration: 0.5, repeat: currentAction === 'nodding' ? 2 : 0 }
        }}
        onClick={() => {
          if (!isDragging) {
            setIsChatOpen(true);
            setCurrentAction('waving');
            setTimeout(() => setCurrentAction('idle'), 2000);
          }
        }}
      >
        <div className="relative group perspective-1000">
          {/* Action Label */}
          <AnimatePresence>
            {!isChatOpen && (currentAction !== 'idle' || isDragging) && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.5 }}
                animate={{ opacity: 1, y: -55, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="absolute -top-12 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full whitespace-nowrap uppercase tracking-widest shadow-2xl border border-blue-400 z-50"
              >
                {isDragging ? 'System Override!' : isTripping ? 'Calibration Error!' : currentAction === 'walking' ? 'Scanning Area...' : currentAction === 'pushups' ? 'Hydraulic Test...' : currentAction === 'jumping' ? 'Vertical Thrust!' : currentAction === 'victory' ? 'Optimization Complete!' : currentAction === 'adjusting_glasses' ? 'Focusing Sensors...' : currentAction === 'checking_book' ? 'Accessing Database...' : 'Processing...'}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Neural Diagnostics (NEW FEATURE) */}
          <AnimatePresence>
            {!isChatOpen && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute -right-32 top-0 w-28 space-y-2 pointer-events-none hidden md:block"
              >
                <div className="p-2 bg-black/80 backdrop-blur-md rounded-lg border border-emerald-500/20 shadow-2xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[7px] font-black text-emerald-500/60 uppercase tracking-tighter">Neural Load</span>
                    <span className="text-[7px] font-black text-emerald-400">{isLoading ? '98%' : '12%'}</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ width: isLoading ? '98%' : '12%' }}
                      className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)]" 
                    />
                  </div>
                </div>
                <div className="p-2 bg-black/80 backdrop-blur-md rounded-lg border border-emerald-500/20 shadow-2xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[7px] font-black text-emerald-500/60 uppercase tracking-tighter">Buffer</span>
                    <span className="text-[7px] font-black text-blue-400">92%</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full w-[92%] bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,1)]" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Data Halo */}
          <motion.div
            animate={{ 
              rotateZ: [0, 360],
              scale: expression === 'thinking' ? [1.1, 1.25, 1.1] : [1, 1.05, 1],
            }}
            transition={{ 
              rotateZ: { repeat: Infinity, duration: 25, ease: "linear" },
              scale: { repeat: Infinity, duration: 3, ease: "easeInOut" }
            }}
            className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-10 border border-emerald-500/10 rounded-[100%] z-0 flex items-center justify-center pointer-events-none"
          >
             <div className="absolute top-0 left-1/4 w-1.5 h-1.5 bg-emerald-400 rounded-full blur-[1px] shadow-[0_0_8px_rgba(52,211,153,1)]" />
             <div className="absolute bottom-0 right-1/4 w-1.5 h-1.5 bg-indigo-400 rounded-full blur-[1px] shadow-[0_0_8px_rgba(99,102,241,1)]" />
          </motion.div>

          {/* Classic Obsidian Robot Design - Sovereign Edition */}
          <motion.div 
            animate={{ 
              y: currentAction === 'idle' ? [0, -10, 0] : isTripping ? [0, 20, 0] : currentAction === 'walking' ? [-5, -15, -5] : 0,
            }}
            transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
            className="w-28 h-44 relative transform-style-3d group/robot"
          >
            {/* Multi-layered Ground Aura */}
            <motion.div 
              animate={{ 
                scale: isDragging ? 0.3 : [1, 1.2, 1],
                opacity: isDragging ? 0.05 : [0.4, 0.2, 0.4]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-28 h-8 bg-emerald-500/10 rounded-full blur-[35px] z-[-1]" 
            />

            {/* Sovereign Head Unit */}
            <motion.div 
              style={{ rotateX: headRot.x, rotateY: headRot.y }}
              className="relative w-24 h-20 bg-[#050505] rounded-[2rem] mx-auto border-2 border-emerald-500/30 shadow-[0_25px_50px_rgba(0,0,0,1)] z-20 flex flex-col items-center justify-center overflow-hidden"
            >
              {/* Outer Glass Shine */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
              
              {/* Internal Neural Core */}
              <div className="absolute inset-1.5 bg-slate-950 rounded-[1.8rem] border border-emerald-500/10 flex flex-col items-center justify-center overflow-hidden">
                <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(16,185,129,1)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,1)_1px,transparent_1px)] bg-[size:7px_7px]" />
                
                {/* Scanning Laser Line */}
                <motion.div 
                  animate={{ y: [-35, 90], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                  className="absolute top-0 left-0 w-full h-[1px] bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]"
                />

                {/* Advanced Binocular Optics */}
                <div className="flex space-x-4 relative z-10">
                  {[0, 1].map((i) => (
                    <div key={i} className="relative">
                      <motion.div 
                        animate={{ 
                          scale: isBlinking || expression === 'thinking' ? 0.1 : [1, 1.1, 1],
                          height: expression === 'happy' ? 10 : 8,
                        }}
                        className={`w-6 h-2 ${expression === 'error' ? 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.8)]' : 'bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,1)]'} rounded-full relative overflow-hidden`}
                      >
                         <div className="absolute inset-0 bg-white/20 blur-[1px]" />
                      </motion.div>
                    </div>
                  ))}
                </div>
                
                {/* Kinetic Frequency Wave (Mouth) */}
                <div className="mt-5 flex items-end gap-1 h-2.5">
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ 
                        height: isLoading ? [2, 10, 2, 7, 2] : [2, 4, 2.5, 2],
                        opacity: isLoading ? [0.4, 1, 0.4] : 0.6
                      }}
                      transition={{ repeat: Infinity, duration: 0.4, delay: i * 0.04 }}
                      className="w-0.5 bg-emerald-400/80 rounded-full"
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Kinetic Neck Link */}
            <div className="relative w-6 h-3 mx-auto -mt-1 flex justify-center items-center">
              <div className="w-3 h-full bg-black border-x border-emerald-500/30" />
            </div>

            {/* Armored Chassis (Body) */}
            <div className="relative w-20 h-28 bg-[#050505] rounded-[2.5rem] mx-auto -mt-1 border-2 border-emerald-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.9)] flex flex-col items-center pt-4 overflow-hidden">
               <motion.div 
                animate={{ 
                  scale: isLoading ? [1, 1.25, 1] : [1, 1.1, 1],
                  rotate: [0, 360]
                }}
                transition={{ 
                  scale: { repeat: Infinity, duration: 2 },
                  rotate: { repeat: Infinity, duration: 20, ease: "linear" }
                }}
                className="w-12 h-12 rounded-2xl bg-black border border-emerald-500/40 flex items-center justify-center relative"
               >
                 <Cpu className="w-6 h-6 text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
               </motion.div>
            </div>

            {/* Precision Articulated Arms */}
            <motion.div 
              animate={{ 
                rotateZ: currentAction === 'walking' ? [-40, 40, -40] : currentAction === 'waving' ? [-160, -100, -160] : -20,
              }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute top-24 -left-3 w-5 h-16 bg-black rounded-full origin-top border border-emerald-500/20"
            />
            <motion.div 
              animate={{ 
                rotateZ: currentAction === 'walking' ? [40, -40, 40] : currentAction === 'victory' ? 150 : 20,
              }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute top-24 -right-3 w-5 h-16 bg-black rounded-full origin-top border border-emerald-500/20"
            />

            {/* Ion-Propulsion Hover Systems */}
            <div className="absolute top-[88%] left-0 w-full flex justify-center space-x-9 px-4">
              {[0, 1].map((i) => (
                <motion.div 
                  key={i}
                  animate={{ 
                    scaleY: currentAction === 'walking' ? (i === 0 ? [1, 0.6, 1] : [0.6, 1, 0.6]) : 1,
                    y: currentAction === 'walking' ? (i === 0 ? [0, -10, 0] : [-10, 0, -10]) : 0
                  }}
                  className="w-5 h-10 bg-black border-x border-b border-emerald-500/30 rounded-b-2xl relative"
                >
                  <motion.div 
                    animate={{ 
                      height: isLoading ? [12, 25, 12] : [7, 12, 7], 
                      opacity: [0.6, 1, 0.6]
                    }}
                    transition={{ repeat: Infinity, duration: 0.15 }}
                    className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3 bg-emerald-400 blur-[2px] rounded-full" 
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Chat Interface */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-4 md:right-8 z-[10000] w-[calc(100vw-2rem)] md:w-[420px] max-w-[90vw] h-[550px] md:h-[650px] bg-white border border-slate-200/90 rounded-[2.5rem] md:rounded-[3rem] shadow-[0_30px_100px_-20px_rgba(15,23,42,0.15)] flex flex-col overflow-hidden"
          >
            {/* Holographic Scanline Effect with super subtle opacity */}
            <div className="absolute inset-0 pointer-events-none z-0 opacity-[0.01] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] bg-[size:100%_4px]" />
            
            {/* Dynamic Neural Grid Background in Light Palette */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.02] z-0">
               <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.08)_1px,transparent_1px)] bg-[size:40px_40px]" />
               <motion.div 
                 animate={{ rotate: 360 }}
                 transition={{ repeat: Infinity, duration: 60, ease: "linear" }}
                 className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(52,211,153,0.05)_0%,transparent_70%)]"
               />
            </div>

            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none z-0" />
            
            {/* Header */}
            <div className="p-8 border-b border-slate-100 bg-slate-50/90 backdrop-blur-3xl flex items-center justify-between relative overflow-hidden shrink-0">
              <motion.div 
                animate={{ x: [-250, 600] }}
                transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
                className="absolute top-0 left-0 w-80 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent" 
              />
              <div className="flex items-center gap-5 relative z-10">
                <div className="relative group">
                  <div className="absolute -inset-2 bg-emerald-500/10 rounded-2xl blur-xl group-hover:bg-emerald-500/25 transition-all duration-700 animate-pulse" />
                  <div className="relative w-16 h-16 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/15 to-transparent" />
                    <Bot className="w-9 h-9 text-emerald-600 drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]" />
                    {/* Scanning Line */}
                    <motion.div 
                      animate={{ y: [-30, 70] }}
                      transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                      className="absolute top-0 inset-x-0 h-0.5 bg-emerald-400/30 blur-[1px]"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-slate-900 font-black text-xl uppercase tracking-[0.2em] leading-none mb-0! p-0!">
                      Oracle
                    </h3>
                    <div className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100">
                       <span className="text-emerald-600 text-[9px] font-black tracking-widest leading-none">OS-X7</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.div 
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                          className="w-1.5 h-1.5 bg-emerald-500 rounded-full" 
                        />
                      ))}
                    </div>
                    <p className="text-emerald-600/80 text-[10px] font-black uppercase tracking-[0.35em] leading-none">Neural Link Stable</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  soundService.playSelect();
                  setIsChatOpen(false);
                }}
                className="p-3.5 hover:bg-slate-100 rounded-2xl text-slate-400 transition-all hover:text-emerald-600 border border-slate-200/60 group relative"
              >
                <div className="absolute inset-0 bg-emerald-400/0 group-hover:bg-emerald-400/5 rounded-2xl transition-colors" />
                <X className="w-6 h-6 group-hover:rotate-180 transition-transform duration-500 relative z-10" />
              </button>
            </div>

            {/* System Metadata Flux */}
            <div className="absolute top-32 left-8 flex items-center gap-10 pointer-events-none opacity-[0.35] z-50">
               <div className="flex flex-col gap-1">
                 <span className="text-[7px] font-black text-emerald-650 uppercase tracking-widest">Flux</span>
                 <motion.span 
                   animate={{ opacity: [0.3, 1, 0.3] }}
                   transition={{ duration: 0.5, repeat: Infinity }}
                   className="text-[9px] font-mono text-emerald-600 font-bold"
                 > 
                   {Math.floor(Math.random() * 1000)} GHz
                 </motion.span>
               </div>
               <div className="flex flex-col gap-1">
                 <span className="text-[7px] font-black text-blue-650 uppercase tracking-widest">Packets</span>
                 <span className="text-[9px] font-mono text-blue-600 font-bold">12.4 MB/s</span>
               </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-8 space-y-10 scrollbar-hide relative z-10 bg-slate-50/50 custom-scrollbar">
              {messages.map((msg, i) => {
                const isUrduMsg = isUrduText(msg.text);
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", damping: 25, stiffness: 120 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[90%] p-8 rounded-[2.5rem] shadow-[0_15px_40px_rgba(15,23,42,0.06)] relative overflow-hidden transition-all duration-500 group/msg ${
                      msg.role === 'user' 
                        ? 'bg-emerald-650 text-white rounded-tr-none border border-emerald-555' 
                        : 'bg-white text-slate-800 border border-slate-200/70 rounded-tl-none'
                    }`}>
                      {msg.role === 'bot' && (
                        <>
                          <div className="absolute top-0 right-0 w-56 h-56 bg-emerald-500/5 blur-[70px] pointer-events-none" />
                          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent" />
                          <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.01)_1px,transparent_1px)] bg-[size:100%_10px] pointer-events-none" />
                          <div className="absolute top-5 right-7 flex gap-2.5">
                            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2.5 }} className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2.5, delay: 0.8 }} className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          </div>
                        </>
                      )}
                      
                      {msg.role === 'bot' && (
                        <button
                          onClick={() => copyToClipboard(msg.text, i)}
                          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-emerald-650 opacity-0 group-hover/msg:opacity-100 transition-opacity z-30 font-bold"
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
                            h1: ({node, ...props}) => <h1 className="text-sm font-black text-slate-900 uppercase tracking-wider mt-4 mb-2 border-b border-emerald-100 pb-1 italic font-display" {...props} />,
                            h2: ({node, ...props}) => <h2 className="text-xs font-black text-emerald-600 tracking-wider mt-3 mb-1.5 uppercase font-display" {...props} />,
                            h3: ({node, ...props}) => <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest mt-2 mb-1" {...props} />,
                            strong: ({node, ...props}) => <strong className="font-extrabold text-emerald-700" {...props} />,
                            p: ({node, ...props}) => <p className="mb-2 mt-1" {...props} />,
                            ul: ({node, ...props}) => <ul className="space-y-1.5 my-3 pl-1 list-none" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal space-y-1.5 my-3 pl-4" {...props} />,
                            li: ({node, ...props}) => (
                              <li className="flex items-start gap-2 text-xs md:text-[13px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.3)]" />
                                <span className="flex-grow">{props.children}</span>
                              </li>
                            ),
                            code: ({node, inline, className, children, ...props}: any) => {
                              if (inline) {
                                return <code className="bg-emerald-50 text-emerald-600 font-mono text-[10px] px-1.5 py-0.5 rounded border border-emerald-100 font-bold" {...props}>{children}</code>
                              }
                              return (
                                <div className="relative group/code my-4">
                                  <div className="absolute right-2 top-2">
                                    <span className="text-[8px] font-mono uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">CODE</span>
                                  </div>
                                  <pre className="bg-slate-900 text-emerald-50 font-mono text-xs p-4 rounded-xl border border-slate-800 overflow-x-auto shadow-inner">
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
                            thead: ({node, ...props}) => <thead className="bg-slate-50 text-emerald-650 font-black uppercase tracking-wider" {...props} />,
                            th: ({node, ...props}) => <th className="p-2.5 border-b border-slate-100" {...props} />,
                            td: ({node, ...props}) => <td className="p-2.5 border-b border-slate-100 text-slate-700" {...props} />,
                            blockquote: ({node, ...props}) => <blockquote className="border-l-2 border-emerald-500/40 pl-3 italic text-emerald-800 bg-emerald-50/70 py-1.5 pr-2 rounded-r" {...props} />
                          }}
                        >
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                      {msg.role === 'bot' && (
                         <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between opacity-50 group-hover/msg:opacity-90 transition-opacity">
                           <span className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-600">Oracle Response Verified</span>
                           <Cpu className="w-3.5 h-3.5 text-emerald-500" />
                         </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 p-7 rounded-[2.5rem] rounded-tl-none space-y-5 min-w-[200px] shadow-[0_15px_40px_rgba(15,23,42,0.06)] relative overflow-hidden">
                    <motion.div 
                      animate={{ x: ['-100%', '300%'] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" 
                    />
                    <div className="flex items-center gap-4">
                      <div className="flex gap-2.5">
                        {[0, 0.25, 0.5].map((delay, idx) => (
                          <motion.div 
                            key={idx}
                            animate={{ scale: [1, 1.6, 1], opacity: [0.3, 1, 0.3] }} 
                            transition={{ repeat: Infinity, duration: 1.2, delay }} 
                            className="w-2.5 h-2.5 bg-emerald-500 rounded-full" 
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-black uppercase tracking-[0.3em] text-emerald-650 animate-pulse">Processing...</span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          animate={{ x: ['-100%', '100%'] }} 
                          transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }} 
                          className="w-1/2 h-full bg-emerald-500/20" 
                        />
                      </div>
                      <div className="h-2 w-2/3 bg-slate-100 rounded-full" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Overlay */}
            <div className="p-8 border-t border-slate-100 bg-white relative shrink-0">
               <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent" />
               <motion.div 
                 animate={{ opacity: [0.1, 0.25, 0.1] }}
                 transition={{ repeat: Infinity, duration: 4 }}
                 className="absolute -top-32 inset-x-0 h-32 bg-emerald-500/5 blur-3xl pointer-events-none" 
               />
              <div className="relative group">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Transmit secure packet..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-[1.8rem] px-8 py-6 text-slate-900 text-sm focus:outline-none focus:bg-white focus:border-emerald-500 transition-all pr-24 placeholder:text-slate-400 group-hover:border-slate-300 shadow-[inset_0_2px_10px_rgba(0,0,0,0.015)] focus:ring-4 focus:ring-emerald-500/5"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-4 bg-emerald-550 text-white font-black rounded-2xl hover:bg-emerald-600 active:scale-95 transition-all disabled:opacity-30 disabled:scale-100 shadow-[0_5px_15px_rgba(16,185,129,0.2)] group/send"
                >
                  <Send className="w-6 h-6 group-hover/send:translate-x-1 group-hover/send:-translate-y-1 transition-transform" />
                  <div className="absolute -inset-1 bg-emerald-400/15 rounded-2xl blur-md opacity-0 group-hover/send:opacity-100 transition-opacity" />
                </button>
              </div>
              <div className="mt-6 flex items-center justify-between px-3">
                <div className="flex gap-8">
                   <div className="flex items-center gap-2.5">
                     <motion.div 
                        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="w-1.5 h-1.5 bg-emerald-500 rounded-full" 
                      />
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Neural Link: Stable</span>
                   </div>
                   <div className="flex items-center gap-2.5">
                     <div className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.3)]" />
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Latency: 1.2ms</span>
                   </div>
                </div>
                <div className="flex items-center gap-2 opacity-50">
                  <span className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.5em]">Obsidian-X Protocol</span>
                  <div className="w-8 h-[1px] bg-emerald-500/20" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
