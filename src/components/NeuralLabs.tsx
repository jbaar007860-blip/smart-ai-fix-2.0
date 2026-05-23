import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Code2, 
  Activity, 
  Map, 
  Send, 
  Cpu, 
  Terminal, 
  Loader2, 
  CheckCircle2, 
  Binary,
  ShieldCheck,
  Zap,
  RotateCcw,
  Copy,
  Save,
  Cloud,
  ChevronRight,
  Sparkles,
  HelpCircle,
  FileCode,
  Check,
  Trash2,
  Calendar,
  Layers,
  Award
} from 'lucide-react';
import { AIService } from '../services/aiService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { soundService } from '../services/soundService';

type LabTool = 'code' | 'diag' | 'roadmap';

const toolsList = [
  { id: 'code', name: 'Code Transfuser', icon: Code2, desc: 'Heal broken logic & optimize codeblocks.' },
  { id: 'diag', name: 'Quantum Diagnostics', icon: Activity, desc: 'Deep-scan system errors & solve crashes.' },
  { id: 'roadmap', name: 'Neural Roadmap', icon: Map, desc: 'Generate futuristic learning pathways.' },
];

export default function NeuralLabs() {
  const { user } = useAuth();
  const [activeTool, setActiveTool] = useState<LabTool>('code');
  const [input, setInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Expanded customized profiles for the upgraded 3 cores
  const [selectedLanguage, setSelectedLanguage] = useState('TypeScript');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [timelineDuration, setTimelineDuration] = useState('4 Weeks');

  // History stores for customized roadmaps (Upgrade feature)
  const [savedRoadmaps, setSavedRoadmaps] = useState<{ id: string; name: string; date: string; content: string }[]>([]);

  useEffect(() => {
    const localData = localStorage.getItem('neural_labs_roadmaps');
    if (localData) {
      try {
        setSavedRoadmaps(JSON.parse(localData));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  const saveRoadmapToLocal = (roadmapContent: string) => {
    if (!roadmapContent || activeTool !== 'roadmap') return;
    const firstLine = roadmapContent.split('\n')[0]?.replace(/[#*]/g, '').trim() || 'Custom Learning Roadmap';
    const newRoadmap = {
      id: Math.random().toString(36).substr(2, 9),
      name: firstLine,
      date: new Date().toLocaleDateString(),
      content: roadmapContent
    };
    const updated = [newRoadmap, ...savedRoadmaps].slice(0, 10);
    setSavedRoadmaps(updated);
    localStorage.setItem('neural_labs_roadmaps', JSON.stringify(updated));
    soundService.playSuccess();
  };

  const deleteRoadmapLocal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = savedRoadmaps.filter(r => r.id !== id);
    setSavedRoadmaps(filtered);
    localStorage.setItem('neural_labs_roadmaps', JSON.stringify(filtered));
    soundService.playWhoosh();
  };

  const handleProcess = async () => {
    if (!input.trim()) return;
    
    setIsLoading(true);
    setOutput('');
    setSaveSuccess(false);
    soundService.playWhoosh();
    
    try {
      let result = '';
      if (activeTool === 'code') {
        const fullInstructions = `Language profile: ${selectedLanguage}. Goals: ${secondaryInput || 'Standard code optimization and robust design rules'}`;
        result = await AIService.fixCode(input, selectedLanguage, fullInstructions);
      } else if (activeTool === 'diag') {
        const fullContext = `Target system: ${selectedLanguage}. System Error Context: ${input}`;
        result = await AIService.diagnoseSystem(fullContext);
      } else {
        const fullGoal = `Goal: ${input}. Duration requested: ${timelineDuration}. Professional Level targeted: ${experienceLevel}`;
        result = await AIService.generateCustomRoadmap(fullGoal);
      }
      setOutput(result);
      soundService.playSuccess();

      if (activeTool === 'roadmap') {
        saveRoadmapToLocal(result);
      }
    } catch (error) {
      setOutput('Neural link fractured. Could not complete synthesis.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToVault = async () => {
    if (!user || !output) return;
    
    setIsSaving(true);
    const path = 'vault_snippets';
    try {
      await addDoc(collection(db, path), {
        userId: user.uid,
        tool: activeTool,
        toolName: toolsList.find(t => t.id === activeTool)?.name,
        input,
        output,
        timestamp: serverTimestamp(),
      });
      setSaveSuccess(true);
      soundService.playSuccess();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setHasCopied(true);
    soundService.playSuccess();
    setTimeout(() => setHasCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] pt-32 pb-24 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-[300px] bg-gradient-to-t from-emerald-500/5 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16 space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em] font-mono"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sovereign Laboratory v3.0</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-display font-bold text-white tracking-tight uppercase italic"
          >
            Neural <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">Labs Workspace.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 max-w-2xl mx-auto font-medium text-xs md:text-sm"
          >
            Deploy ultra-customized AI synthesis algorithms to process logical segments. Fine-tune compile conditions, system timelines, and track outputs.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Tool Selector Panel */}
          <div className="lg:col-span-3 space-y-4">
            {toolsList.map((tool) => (
              <button
                key={tool.id}
                onClick={() => {
                  soundService.playSelect();
                  setActiveTool(tool.id as LabTool);
                  setInput('');
                  setOutput('');
                }}
                className={`w-full text-left p-6 rounded-3xl border transition-all duration-300 group relative overflow-hidden ${
                  activeTool === tool.id 
                    ? 'bg-emerald-500/5 border-emerald-500/40 text-white' 
                    : 'bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/20'
                }`}
              >
                {activeTool === tool.id && (
                  <motion.div 
                    layoutId="active-lab-bg"
                    className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none" 
                  />
                )}
                <div className="flex items-center gap-4 relative z-10">
                  <div className={`p-3 rounded-2xl border transition-colors ${
                    activeTool === tool.id ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-white/5 border-white/10 group-hover:border-white/20'
                  }`}>
                    <tool.icon className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-black text-xs uppercase tracking-wider">{tool.name}</h3>
                    <p className="text-[9px] opacity-60 mt-1 leading-tight">{tool.desc}</p>
                  </div>
                </div>
              </button>
            ))}

            {/* Custom Roadmap History Box (Upgrade addition) */}
            {activeTool === 'roadmap' && savedRoadmaps.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-3xl bg-slate-950/40 border border-slate-900 space-y-3.5 mt-8"
              >
                <div className="flex justify-between items-center text-[8px] font-black text-indigo-400 uppercase tracking-widest font-mono">
                  <span>Saved Pathways</span>
                  <span className="bg-indigo-950 px-2 py-0.5 rounded border border-indigo-550/20">{savedRoadmaps.length} Saved</span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                  {savedRoadmaps.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => { soundService.playSuccess(); setOutput(r.content); setInput(r.name); }}
                      className="group/item flex items-center justify-between p-3 rounded-xl bg-white/[0.02] hover:bg-emerald-500/5 border border-white/[0.03] hover:border-emerald-500/20 cursor-pointer transition-all"
                    >
                      <div className="truncate pr-2">
                        <span className="text-[10px] font-bold text-slate-200 group-hover/item:text-emerald-400 transition-colors block truncate">{r.name}</span>
                        <span className="text-[8px] font-mono text-slate-600 block mt-0.5">{r.date}</span>
                      </div>
                      <button
                        onClick={(e) => deleteRoadmapLocal(r.id, e)}
                        className="p-1 px-1.5 rounded bg-white/5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 border border-white/5 hover:border-rose-500/25 transition-all opacity-0 group-hover/item:opacity-100"
                        title="Delete path"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Interaction Zone */}
          <div className="lg:col-span-9 space-y-6">
            <div className="bg-black/40 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-8 lg:p-12 shadow-2xl relative overflow-hidden">
               {/* Scanning Lines Effect */}
               <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-[linear-gradient(rgba(16,185,129,1)_1px,transparent_1px)] bg-[size:100%_4px]" />
               
               <div className="space-y-8 relative z-10">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center justify-center">
                          <Terminal className="w-5 h-5 text-emerald-400" />
                       </div>
                       <div>
                          <h2 className="text-white font-black text-lg uppercase tracking-widest">{toolsList.find(t => t.id === activeTool)?.name}</h2>
                          <div className="flex items-center gap-2 mt-1">
                             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                             <span className="text-[8px] font-black text-emerald-550 uppercase tracking-widest font-mono">Core state: Diagnostic Syncing</span>
                          </div>
                       </div>
                    </div>
                    <button 
                      onClick={() => { soundService.playWhoosh(); setInput(''); setOutput(''); setSecondaryInput(''); }}
                      className="p-3 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl transition-all border border-white/5"
                    >
                       <RotateCcw className="w-4 h-4" />
                    </button>
                 </div>

                 {/* Upgraded Control Panel Header Settings depends on activeTool */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-3xl bg-slate-950/65 border border-white/[0.04]">
                   {activeTool === 'code' && (
                     <>
                       {/* Language selector */}
                       <div className="space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Source Language Profile</span>
                         <select
                           value={selectedLanguage}
                           onChange={(e) => { soundService.playSelect(); setSelectedLanguage(e.target.value); }}
                           className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none cursor-pointer focus:border-emerald-500"
                         >
                           {['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Ruby', 'HTML/Tailwind'].map(lang => (
                             <option key={lang} value={lang}>{lang}</option>
                           ))}
                         </select>
                       </div>
                       {/* Preset Objectives */}
                       <div className="md:col-span-2 space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Surgical Healing Objectives</span>
                         <div className="flex flex-wrap gap-2">
                           {['Optimize performance', 'Type safety compliance', 'Write unit tests'].map(t => (
                             <button
                               key={t}
                               type="button"
                               onClick={() => { soundService.playSelect(); setSecondaryInput(t); }}
                               className={`px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-wider border transition-all ${
                                 secondaryInput === t 
                                   ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                   : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10'
                               }`}
                             >
                               {t}
                             </button>
                           ))}
                         </div>
                       </div>
                     </>
                   )}

                   {activeTool === 'diag' && (
                     <>
                       {/* Targets */}
                       <div className="space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Host Environment</span>
                         <select
                           value={selectedLanguage}
                           onChange={(e) => { soundService.playSelect(); setSelectedLanguage(e.target.value); }}
                           className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none cursor-pointer focus:border-emerald-500"
                         >
                           {['NodeJS / Express', 'NextJS SSR', 'Docker Sandbox', 'Supabase Core', 'Cloud Run / Ingress'].map(lang => (
                             <option key={lang} value={lang}>{lang}</option>
                           ))}
                         </select>
                       </div>
                       {/* Info */}
                       <div className="md:col-span-2 space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Diagnostics Scope</span>
                         <p className="text-[10px] text-slate-500 leading-normal font-medium">
                           Input your current error stack, server log files, or CORS network crash reports. The quantum auditor will parse the logic, pinpoint issues, and synthesize 3 hot-fixes.
                         </p>
                       </div>
                     </>
                   )}

                   {activeTool === 'roadmap' && (
                     <>
                       {/* Duration */}
                       <div className="space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Milestone Timeline</span>
                         <select
                           value={timelineDuration}
                           onChange={(e) => { soundService.playSelect(); setTimelineDuration(e.target.value); }}
                           className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none cursor-pointer focus:border-emerald-500"
                         >
                           {['2 Weeks Fast-Track', '4 Weeks Sprint', '3 Months Deep-Dive'].map(time => (
                             <option key={time} value={time}>{time}</option>
                           ))}
                         </select>
                       </div>
                       {/* Level Target */}
                       <div className="space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Developer Grade Target</span>
                         <select
                           value={experienceLevel}
                           onChange={(e) => { soundService.playSelect(); setExperienceLevel(e.target.value); }}
                           className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none cursor-pointer focus:border-emerald-500"
                         >
                           {['Junior Assistant', 'Intermediate Engineer', 'Sovereign Architect Masterclass'].map(grade => (
                             <option key={grade} value={grade}>{grade}</option>
                           ))}
                         </select>
                       </div>
                       {/* Quick tip */}
                       <div className="space-y-2">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Roadmapping Rules</span>
                         <p className="text-[9px] text-slate-500 leading-tight font-medium">
                           Provides sequential stages, tooling checklists, concepts to master, and actionable milestones. Persisted immediately in local history drawer.
                         </p>
                       </div>
                     </>
                   )}
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Input Columns */}
                    <div className="space-y-6">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 font-mono">
                             {activeTool === 'code' ? 'Insert Broken Source Code' : activeTool === 'diag' ? 'Insert Error Log Stack / Context' : 'Insert Customized Learning Goal / Stack'}
                          </label>
                          <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={
                              activeTool === 'code' 
                                ? 'e.g. function processData(arr) { return arr.map(x => x*2) }' 
                                : activeTool === 'diag'
                                ? 'e.g. Access to fetch at localhost:3000 had CORS blockage...'
                                : 'e.g. Master React 19 deep concepts and WebSockets in depth'
                            }
                            className="w-full h-80 bg-slate-950/60 border border-white/10 focus:border-emerald-500 p-6 text-white text-xs font-bold font-mono resize-none placeholder:text-slate-800 leading-relaxed rounded-2xl outline-none"
                          />
                       </div>

                       {activeTool === 'code' && (
                         <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 font-mono">Custom Target Directives</label>
                            <input
                              type="text"
                              value={secondaryInput}
                              onChange={(e) => setSecondaryInput(e.target.value)}
                              placeholder="e.g. Optimize React lifecycle states, remove console arrays"
                              className="w-full bg-slate-950/50 border border-white/15 rounded-2xl px-6 py-4 text-white text-xs font-bold focus:border-emerald-500 outline-none placeholder:text-slate-700 font-mono"
                            />
                         </div>
                       )}

                       <button
                         onClick={handleProcess}
                         disabled={isLoading || !input.trim()}
                         className="w-full py-5 bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-25 text-slate-950 font-black rounded-2xl transition-all shadow-[0_0_25px_rgba(16,185,129,0.15)] flex items-center justify-center gap-3 active:scale-[0.98] cursor-pointer italic text-xs uppercase tracking-[0.3em] hover:from-emerald-450 hover:to-teal-550"
                       >
                         {isLoading ? (
                           <>
                             <Loader2 className="w-5 h-5 animate-spin text-slate-950" />
                             <span>Compiling Synthesis Node...</span>
                           </>
                         ) : (
                           <>
                             <Zap className="w-5 h-5 text-slate-950" />
                             <span>Trigger Synthesis</span>
                           </>
                         )}
                       </button>
                    </div>

                    {/* Output Columns */}
                    <div className="space-y-3 flex flex-col">
                       <div className="flex items-center justify-between ml-1 leading-none h-4">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Synthesized Output</label>
                          <div className="flex items-center gap-4">
                            {output && user && (
                              <button 
                                onClick={handleSaveToVault}
                                disabled={isSaving || saveSuccess}
                                className={`flex items-center gap-2 text-[9px] font-black tracking-widest font-mono transition-all ${
                                  saveSuccess ? 'text-blue-400' : 'text-emerald-500/65 hover:text-emerald-400'
                                }`}
                              >
                                 {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : saveSuccess ? <Cloud className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                                 {saveSuccess ? 'SAVED TO CLOUD' : isSaving ? 'SAVING...' : 'SAVE TO CLOUD VAULT'}
                              </button>
                            )}
                            {output && (
                              <button 
                                onClick={copyToClipboard}
                                className="flex items-center gap-2 text-[9px] font-black tracking-widest font-mono text-emerald-400 opacity-60 hover:opacity-100 transition-opacity"
                              >
                                 {hasCopied ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                 {hasCopied ? 'COPIED TO CLIPBOARD' : 'COPY OUTPUT'}
                              </button>
                            )}
                          </div>
                       </div>
                       
                       <div className="flex-1 bg-[#020202] border border-white/[0.05] rounded-[2.5rem] p-8 overflow-y-auto custom-scrollbar relative min-h-[22rem]">
                          <AnimatePresence mode="wait">
                            {!output && !isLoading ? (
                              <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-15"
                              >
                                 <div className="w-20 h-20 rounded-full border-2 border-dashed border-emerald-500/50 flex items-center justify-center animate-spin-slow">
                                    <Cpu className="w-10 h-10 text-emerald-500" />
                                 </div>
                                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Awaiting Neural Stimulus</p>
                              </motion.div>
                            ) : isLoading ? (
                               <div className="mt-20 flex flex-col items-center gap-6">
                                  <div className="relative">
                                    <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                       <Binary className="w-6 h-6 text-emerald-400 animate-pulse" />
                                    </div>
                                  </div>
                                  <div className="space-y-2 text-center">
                                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse font-mono">Processing Quantum Packets</p>
                                    <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                                       <motion.div 
                                         animate={{ x: [-200, 200] }}
                                         transition={{ repeat: Infinity, duration: 1.5 }}
                                         className="w-24 h-full bg-emerald-500" 
                                       />
                                    </div>
                                  </div>
                               </div>
                            ) : (
                              <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="markdown-body prose prose-invert prose-emerald max-w-none text-slate-300 text-xs md:text-sm leading-relaxed"
                              >
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
                              </motion.div>
                            )}
                          </AnimatePresence>
                       </div>
                    </div>
                 </div>
               </div>
            </div>
            
            {/* Quick Stats / Info under page */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               {[
                 { label: 'Neural Core Density', value: '1,560 TFLOPS Cache', icon: Zap },
                 { label: 'Latency Synapse Protocol', value: '0.94ms Quantum Grid', icon: Activity },
                 { label: 'Platform Protection Protocol', value: 'Sovereign-X7 Vault Enabled', icon: ShieldCheck },
               ].map((stat, i) => (
                 <div key={i} className="bg-white/[0.01] border border-white/5 p-6 rounded-3xl flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-xl text-slate-400">
                       <stat.icon className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                       <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] font-mono">{stat.label}</p>
                       <p className="text-white font-black text-xs md:text-sm">{stat.value}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

