import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Search, Sparkles, ArrowRight, CheckCircle2, ChevronRight, Zap, Target, MousePointer2 } from 'lucide-react';
import { tools } from '../data/tools';
import { soundService } from '../services/soundService';
import { AIService } from '../services/aiService';

const QUESTIONS = [
  {
    id: 'goal',
    text: 'What is your primary objective?',
    options: [
      { id: 'content', label: 'Create Content', icon: Sparkles, desc: 'Writing, Blog, Social Media' },
      { id: 'dev', label: 'Code & Build', icon: Zap, desc: 'Software, Apps, Debugging' },
      { id: 'design', label: 'Visual Design', icon: Target, desc: 'Images, UI/UX, Assets' },
      { id: 'productivity', label: 'Efficiency', icon: Brain, desc: 'Workflows, Automation' }
    ]
  },
  {
    id: 'experience',
    text: 'Level of expertise in AI?',
    options: [
      { id: 'beginner', label: 'Beginner', icon: MousePointer2, desc: 'Easy to use, no-code' },
      { id: 'pro', label: 'Professional', icon: Target, desc: 'Advanced controls, APIs' }
    ]
  },
  {
    id: 'budget',
    text: 'Budget preference?',
    options: [
      { id: 'free', label: 'Free Only', icon: CheckCircle2, desc: 'Community & Open Source' },
      { id: 'any', label: 'Any Budget', icon: Sparkles, desc: 'Best tools, regardless of cost' }
    ]
  }
];

export default function NeuralMatchmaker() {
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [results, setResults] = React.useState<any[] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [aiReasons, setAiReasons] = React.useState<Record<string, string>>({});

  const handleOptionClick = (questionId: string, optionId: string) => {
    soundService.playHover();
    const newAnswers = { ...answers, [questionId]: optionId };
    setAnswers(newAnswers);

    if (step < QUESTIONS.length - 1) {
      setStep(prev => prev + 1);
    } else {
      generateResults(newAnswers);
    }
  };

  const generateResults = async (finalAnswers: typeof answers) => {
    setIsAnalyzing(true);
    soundService.playSuccess();
    
    try {
      // Direct call to Gemini Matching engine
      const matchedArray = await AIService.matchTools(
        finalAnswers.goal,
        finalAnswers.experience,
        finalAnswers.budget,
        tools
      );

      if (matchedArray && matchedArray.length > 0) {
        const foundTools: any[] = [];
        const reasonsMap: Record<string, string> = {};

        matchedArray.forEach((match: any) => {
          const matchedTool = tools.find(t => t.id === match.id);
          if (matchedTool) {
            foundTools.push(matchedTool);
            reasonsMap[match.id] = match.reason;
          }
        });

        if (foundTools.length > 0) {
          setResults(foundTools);
          setAiReasons(reasonsMap);
          setIsAnalyzing(false);
          return;
        }
      }
    } catch (e) {
      console.error("Matchmaking API error, falling back:", e);
    }

    // Heuristics Fallback fallback
    const filtered = tools.filter(tool => {
      let matches = true;
      
      // Goal mapping
      if (finalAnswers.goal === 'content' && !['Writing', 'Marketing', 'Video'].includes(tool.category)) matches = false;
      if (finalAnswers.goal === 'dev' && !['Development', 'Productivity'].includes(tool.category)) matches = false;
      if (finalAnswers.goal === 'design' && !['Design', 'Image Generation'].includes(tool.category)) matches = false;
      
      // Budget mapping
      if (finalAnswers.budget === 'free' && !tool.isFree) matches = false;

      return matches;
    });

    setResults(filtered.slice(0, 3));
    setIsAnalyzing(false);
  };

  const reset = () => {
    setStep(0);
    setAnswers({});
    setResults(null);
    setAiReasons({});
  };

  return (
    <section className="py-24 relative overflow-hidden bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 mb-6 shadow-sm"
          >
            <Brain className="w-4 h-4 text-indigo-600" />
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Assistant Engine v2.0</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 italic tracking-tighter mb-4">Neural <span className="text-indigo-600">Matchmaker</span></h2>
          <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Find your perfect AI node in the synapse network</p>
        </div>

        <div className="glass-card rounded-[3rem] p-12 bg-slate-50 border border-slate-100 relative overflow-hidden shadow-xl shadow-indigo-500/5">
          <AnimatePresence mode="wait">
            {!results && !isAnalyzing && (
              <motion.div
                key="questions"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between mb-12">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Step {step + 1} of {QUESTIONS.length}</span>
                   <div className="flex gap-1">
                      {QUESTIONS.map((_, i) => (
                        <div key={i} className={`w-8 h-1 rounded-full transition-all ${i <= step ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                      ))}
                   </div>
                </div>

                <h3 className="text-2xl font-black text-slate-900 italic mb-10">{QUESTIONS[step].text}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {QUESTIONS[step].options.map(option => (
                    <button
                      key={option.id}
                      onClick={() => handleOptionClick(QUESTIONS[step].id, option.id)}
                      className="group flex items-start gap-4 p-6 rounded-3xl bg-white border border-slate-100 hover:border-indigo-600 shadow-sm hover:shadow-indigo-500/10 transition-all text-left"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <option.icon className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-slate-900 font-black uppercase tracking-tight mb-1">{option.label}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{option.desc}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 ml-auto self-center opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {isAnalyzing && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 text-center space-y-8"
              >
                <div className="relative w-24 h-24 mx-auto">
                   <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                   <motion.div 
                     animate={{ rotate: 360 }}
                     transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                     className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent"
                   />
                   <Brain className="absolute inset-0 m-auto w-10 h-10 text-indigo-600 animate-pulse" />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900 italic uppercase tracking-widest animate-pulse">Syncing Synapses...</h3>
                   <p className="text-[10px] text-slate-400 font-black uppercase mt-2 tracking-[0.3em]">Mapping tool vectors to your intent</p>
                </div>
              </motion.div>
            )}

            {results && (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black text-slate-900 italic">Neural Matches Found</h3>
                  <button onClick={reset} className="text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">Re-Initialize</button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                   {results.length > 0 ? results.map((tool, idx) => (
                     <motion.div
                       key={tool.id}
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: idx * 0.1 }}
                       className="flex items-center justify-between p-6 rounded-[2rem] bg-white border border-slate-100 hover:border-indigo-600 shadow-sm transition-all group"
                     >
                        <div className="flex items-center gap-6">
                           <div className="w-14 h-14 rounded-2xl bg-slate-50 p-2 flex items-center justify-center border border-slate-100 group-hover:bg-indigo-50 transition-colors">
                              <img src={`https://www.google.com/s2/favicons?domain=${tool.link}&sz=128`} className="w-8 h-8 object-contain" alt="" />
                           </div>
                           <div>
                              <div className="flex items-center gap-2 mb-1">
                                 <h4 className="text-lg font-black text-slate-900 uppercase tracking-tighter">{tool.name}</h4>
                                 <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[8px] font-black border border-indigo-100">{tool.rating}/5</span>
                              </div>
                              <p className="text-xs text-slate-500 font-medium line-clamp-1">{tool.description}</p>
                              {aiReasons[tool.id] && (
                                <p className="text-xs text-indigo-600 bg-indigo-50/30 border border-indigo-100/50 px-4 py-2 mt-3 rounded-2xl font-bold italic w-fit">
                                  ⚡ AI Match Verdict: {aiReasons[tool.id]}
                                </p>
                              )}
                           </div>
                        </div>
                        <a 
                          href={tool.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
                        >
                           <ArrowRight className="w-5 h-5" />
                        </a>
                     </motion.div>
                   )) : (
                     <div className="py-12 text-center">
                        <p className="text-slate-400 font-bold uppercase tracking-widest">No direct matches. Broaden your search protocols.</p>
                     </div>
                   )}
                </div>

                <div className="pt-8 border-t border-slate-100 text-center">
                   <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">Protocol Success Rate: 99.4%</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
