import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dna, 
  Search, 
  ChevronRight, 
  Zap, 
  MessageSquare, 
  Image as ImageIcon, 
  Code2, 
  Video, 
  Mic2,
  ArrowRight,
  Brain,
  Shield,
  Loader2,
  RefreshCw,
  Award,
  BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { tools } from '../data/tools';
import { AIService } from '../services/aiService';
import { soundService } from '../services/soundService';

const cases = [
  { problem: 'I need to generate photorealistic humans for a brand marketing campaign.', category: 'Visuals', tool: 'Midjourney', id: '2' },
  { problem: 'I want to build a full-stack website from natural language prompts.', category: 'Code', tool: 'Cursor', id: '4' },
  { problem: 'I need to clone my own voice with emotional subtexts and dialects.', category: 'Audio', tool: 'ElevenLabs', id: '16' },
  { problem: 'I want to automate complex legal document summarization & clause scans.', category: 'Business', tool: 'Harvey', id: '30' },
  { problem: 'I need to generate cinematic high-definition video from text cues.', category: 'Video', tool: 'Sora', id: '14' },
  { problem: 'I want to optimize search keyword density and ad creatives.', category: 'Marketing', tool: 'AdCreative.ai', id: '12' },
];

export default function NeuralProblemSolver({ isCompact = false }: { isCompact?: boolean }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [customProblem, setCustomProblem] = React.useState('');
  const [diagnosing, setDiagnosing] = React.useState(false);
  const [auditResult, setAuditResult] = React.useState<any | null>(null);
  const [errorStr, setErrorStr] = React.useState<string | null>(null);

  const filteredCases = cases.filter(c => 
    c.problem.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tool.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLiveAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customProblem.trim() || diagnosing) return;

    setDiagnosing(true);
    setAuditResult(null);
    setErrorStr(null);
    soundService.playWhoosh();

    try {
      const match = await AIService.solveProblem(customProblem, tools);
      setAuditResult(match);
      soundService.playSuccess();
    } catch (err) {
      console.error(err);
      setErrorStr("Diagnostic uplink was filtered by regional gateway protocols. Try again.");
    } finally {
      setDiagnosing(false);
    }
  };

  return (
    <section className={`${isCompact ? 'py-8' : 'py-24'} relative overflow-hidden bg-slate-950 h-full overflow-y-auto custom-scrollbar`}>
      {/* Absolute space elements */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      <div className={`${isCompact ? 'max-w-full' : 'max-w-7xl'} mx-auto px-6`}>
        <div className={`flex flex-col ${isCompact ? 'mb-8' : 'lg:flex-row justify-between items-start lg:items-end mb-16'} gap-8`}>
          <div className="space-y-3">
            {!isCompact && (
              <div className="inline-flex items-center space-x-2 text-emerald-400 font-black text-xs uppercase tracking-[0.2em] font-mono">
                <Dna className="w-4 h-4 animate-spin-slow text-emerald-400" />
                <span>Diagnostic Matrix Core</span>
              </div>
            )}
            <h2 className={`${isCompact ? 'text-xl' : 'text-4xl md:text-5xl'} font-display font-bold text-white tracking-tight uppercase italic leading-[1.1]`}>
              Solve with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-450">Neural Power.</span>
            </h2>
            {!isCompact && (
              <p className="text-slate-400 max-w-xl font-medium text-xs md:text-sm">
                Don't guess what tools to use. Type any specific corporate bottleneck, developer friction, or creative task below for real-time operational answers.
              </p>
            )}
          </div>

          <div className={`${isCompact ? 'w-full' : 'w-full lg:max-w-md'} relative group`}>
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-indigo-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
            <div className="relative flex items-center bg-slate-900 border border-slate-800 rounded-xl px-5 py-4">
              <Search className="w-4 h-4 text-emerald-500 mr-3" />
              <input 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search preset scenario solutions..."
                className="w-full bg-transparent text-white text-xs font-bold focus:outline-none placeholder:text-slate-600 italic"
              />
            </div>
          </div>
        </div>

        {/* Live Interactive Query Dashboard Workspace */}
        {!isCompact && (
          <div className="mb-16 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-slate-800 p-8 md:p-12 rounded-[3rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/[0.02] blur-[80px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 flex flex-col xl:flex-row gap-10 items-stretch">
              
              {/* Form Side */}
              <div className="flex-1 space-y-6">
                <div>
                  <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.3em] font-mono block">Operator Sandbox UI</span>
                  <h3 className="text-xl font-display font-black text-white italic uppercase tracking-wider mt-1.5">Execute Live Solution Diagnosis</h3>
                </div>

                <form onSubmit={handleLiveAudit} className="space-y-4">
                  <div className="relative">
                    <textarea 
                      value={customProblem}
                      onChange={(e) => setCustomProblem(e.target.value)}
                      placeholder="Type your workflow goal here (e.g., 'I want to build a fully automated transcription pipeline with real time translation...')"
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-xs font-semibold text-slate-100 placeholder:text-slate-600 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 transition-all outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={diagnosing || !customProblem.trim()}
                    className="w-full py-5 bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-25 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-[10px] uppercase tracking-[0.3em] rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer flex items-center justify-center gap-2 italic"
                  >
                    {diagnosing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                        Analyzing Synapse Nodes...
                      </>
                    ) : (
                      <>
                        <Brain className="w-4 h-4 text-slate-950" />
                        Compile Tactical Solution
                      </>
                    )}
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">Try asking:</span>
                  {[
                    "Generate vector SVG assets for high end corporate branding",
                    "Clone human voices from short voice clips cleanly",
                    "Write robust secure Rust code blocks for server backend"
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => { soundService.playSelect(); setCustomProblem(preset); }}
                      className="text-[9px] font-black uppercase tracking-wider text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 bg-slate-900 border border-slate-800 hover:border-emerald-500/30 px-3 py-1.5 rounded-lg transition-all"
                    >
                      {preset.slice(0, 32)}...
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Output Side */}
              <div className="w-full xl:w-[28rem] bg-slate-950 border border-slate-800 rounded-[2rem] p-8 flex flex-col justify-center relative min-h-[16rem]">
                <AnimatePresence mode="wait">
                  {diagnosing && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center z-10"
                    >
                      <Brain className="w-12 h-12 text-emerald-400 animate-pulse mb-3" />
                      <span className="text-[10px] font-mono font-black uppercase tracking-[0.3em] text-emerald-400 animate-pulse">Running Diagnostic Core...</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {auditResult ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 font-mono">Top Matched Solution</span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400 tracking-widest uppercase font-mono">
                        {auditResult.confidence}% Confidence
                      </span>
                    </div>

                    <div className="pb-4 border-b border-white/[0.05]">
                      <h4 className="text-2xl font-black text-white italic tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-indigo-300">
                        {auditResult.matchedToolName}
                      </h4>
                      <p className="text-xs text-slate-400 font-medium leading-relaxed mt-1.5">
                        {auditResult.verdict}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block font-mono">Dynamic Tactical Protocol Checklist</span>
                      <div className="space-y-3">
                        {auditResult.tacticalSteps?.map((step: string, idx: number) => (
                          <div key={idx} className="flex gap-3 items-start">
                            <span className="w-5 h-5 font-mono text-[10px] uppercase font-black rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                              0{idx+1}
                            </span>
                            <p className="text-xs text-slate-300 font-bold leading-normal">{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/[0.05] flex items-center justify-between">
                      {auditResult.alternativeToolName && (
                        <div>
                          <span className="text-[8px] font-black text-slate-600 uppercase block font-mono">Alternative Node</span>
                          <span className="text-xs text-slate-400 font-black">{auditResult.alternativeToolName}</span>
                        </div>
                      )}
                      
                      <Link
                        to={`/directory`}
                        onClick={() => soundService.playSelect()}
                        className="px-4 py-2 bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 rounded-lg text-[9px] font-black text-white hover:text-emerald-400 uppercase tracking-wider transition-all"
                      >
                        Explore Space
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center space-y-3">
                    <Shield className="w-12 h-12 text-slate-850 mx-auto animate-pulse" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 italic">No Active Audit Result</h4>
                    <p className="text-[10px] text-slate-500 max-w-xs mx-auto font-medium leading-relaxed">
                      Enter your operational crisis in the form or trigger one of our fast recommendations to populate system diagnostic reports.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        <div className={`grid grid-cols-1 ${isCompact ? 'gap-4 md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3 gap-6'}`}>
          {filteredCases.map((item, i) => (
            <motion.div
              key={item.problem}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              viewport={{ once: true }}
              className={`group flex flex-col justify-between ${isCompact ? 'p-6 rounded-2xl' : 'p-8 rounded-[2.5rem]'} bg-white/[0.01] border border-white/5 hover:border-emerald-500/20 hover:bg-emerald-500/[0.02] transition-all`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest px-2 py-0.5 bg-white/5 rounded-full border border-white/10 font-mono">
                    {item.category}
                  </span>
                  <Zap className="w-2.5 h-2.5 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <h4 className={`${isCompact ? 'text-sm' : 'text-md'} font-bold text-slate-100 leading-relaxed group-hover:text-emerald-400 transition-colors`}>
                  "{item.problem}"
                </h4>
              </div>

              <div className={`${isCompact ? 'mt-8 pt-4' : 'mt-12 pt-8'} border-t border-white/5 flex items-center justify-between`}>
                 <div>
                    <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest block mb-0.5 font-mono">Cured Solution Node</span>
                    <span className="text-xs font-black text-white italic">{item.tool}</span>
                 </div>
                 <Link 
                   to={`/tool/${item.id}`}
                   onClick={() => soundService.playSelect()}
                   onMouseEnter={() => soundService.playHover()}
                   className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:bg-emerald-400 group-hover:text-slate-950 group-hover:border-emerald-300 transition-all"
                 >
                   <ArrowRight className="w-4 h-4" />
                 </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

