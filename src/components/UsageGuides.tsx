import React from 'react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Loader2, PlayCircle, Star, Info, AlertTriangle, ListChecks } from 'lucide-react';
import { soundService } from '../services/soundService';
import { AITool } from '../data/tools';

interface Step {
  stepNumber: number;
  title: string;
  instruction: string;
}

interface UsageGuide {
  id: string;
  toolId: string;
  title?: string;
  steps: Step[];
  tips?: string[];
  warnings?: string[];
  isAiGenerated: boolean;
  createdAt: any;
}

interface UsageGuidesProps {
  tool: AITool;
}

export default function UsageGuides({ tool }: UsageGuidesProps) {
  const [guides, setGuides] = React.useState<UsageGuide[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const q = query(
      collection(db, 'usage-guides'),
      where('toolId', '==', tool.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedGuides = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          toolId: data.toolId,
          title: data.title || `${tool.name} Guide`,
          steps: data.steps || [],
          tips: data.tips || [],
          warnings: data.warnings || [],
          isAiGenerated: !!data.isAiGenerated,
          createdAt: data.createdAt
        };
      }) as UsageGuide[];
      
      setGuides(fetchedGuides);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'usage-guides');
      setError("Failed to stream guide telemetry. Firestore is syncing online.");
      setLoading(false);
    });

    return unsubscribe;
  }, [tool.id, tool.name]);

  const handleGenerateGuide = async () => {
    setIsGenerating(true);
    setError(null);
    soundService.playWhoosh();

    try {
      const apiKey = process.env.GEMINI_API_KEY || (process.env as any).Smart_AI_Fix;
      if (!apiKey) {
        throw new Error("API Key configuration offline in Neural Network matrix.");
      }

      const { GoogleGenAI, Type } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create an actionable, step-by-step masterclass usage guide for the AI tool "${tool.name}". 
Description of the tool: ${tool.description}
Category: ${tool.category}
Pricing Profile: ${tool.pricingModel || 'Varies'}

Return a structured JSON object. Include:
1. "title": A prominent, catchy, technical title for the manual.
2. "steps": An array of objects, each containing:
   - "stepNumber": integer starting from 1
   - "title": Title for that specific procedural step
   - "instruction": Specific, expert mechanical instructions on how to leverage the feature.
3. "tips": An array of 2-3 expert power-user tips.
4. "warnings": An array of 1-2 critical safety warnings, potential rate limits or quality traps.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    instruction: { type: Type.STRING }
                  },
                  required: ["stepNumber", "title", "instruction"]
                }
              },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              warnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["title", "steps", "tips", "warnings"]
          }
        }
      });

      if (!response.text) {
        throw new Error("Zero-signal output received from Gemini core.");
      }

      const parsed = JSON.parse(response.text.trim());

      await addDoc(collection(db, 'usage-guides'), {
        toolId: tool.id,
        title: parsed.title || `${tool.name} Operational Protocol`,
        steps: parsed.steps || [],
        tips: parsed.tips || [],
        warnings: parsed.warnings || [],
        isAiGenerated: true,
        createdAt: serverTimestamp()
      });

      soundService.playSelect();
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "AI Synthesist failure during manual transmission.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
        <span className="text-xs font-black uppercase tracking-widest italic animate-pulse">Syncing Procedural Matrices...</span>
      </div>
    );
  }

  return (
    <div className="rounded-[2.5rem] overflow-hidden bg-slate-50 p-8 md:p-10 border border-slate-100 flex flex-col relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h3 className="text-2xl font-display font-black text-slate-900 tracking-tight flex items-center gap-2.5 uppercase italic">
            <ListChecks className="w-6 h-6 text-indigo-500 shrink-0" />
            <span>Operational Manual</span>
          </h3>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
            Comprehensive step-by-step masterclass guidelines
          </p>
        </div>

        {guides.length > 0 && guides[0].isAiGenerated && (
          <span className="px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-black text-indigo-600 uppercase tracking-widest italic flex items-center gap-1.5 self-start md:self-auto select-none">
            <Sparkles className="w-3.5 h-3.5 fill-indigo-600 animate-pulse" />
            AI Synced
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
            <div className="text-xs font-semibold">
              <p className="font-bold uppercase tracking-widest">{error}</p>
              <p className="opacity-80 mt-1">Retry the syncing protocol or contact system administrators.</p>
            </div>
          </motion.div>
        )}

        {guides.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center justify-center py-10 px-4 bg-white/60 border border-slate-200/50 rounded-[2rem] shadow-sm relative overflow-hidden"
          >
            <div className="relative z-10">
              <PlayCircle className="w-14 h-14 text-indigo-500/20 mx-auto mb-4" />
              <h4 className="text-lg font-black text-slate-800 uppercase italic tracking-tight mb-2">Manual Protocol Absent</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed mb-6 font-medium">
                No step-by-step usage guidelines are registered for this node. Force a real-time smart sync to build high-fidelity training data.
              </p>

              <button
                onClick={handleGenerateGuide}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 px-6 py-4.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Neural Compiling...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Compile AI Usage Guide</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div className="p-6 md:p-8 bg-white border border-slate-200/60 rounded-[2rem] shadow-sm">
              <h4 className="text-xl font-black text-indigo-950 uppercase italic tracking-tight mb-6 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                <span>{guides[0].title}</span>
              </h4>

              <div className="space-y-6">
                {guides[0].steps.sort((a,b) => a.stepNumber - b.stepNumber).map((step, idx) => (
                  <motion.div 
                    key={step.stepNumber}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex gap-4 items-start border-l-2 border-indigo-100 hover:border-indigo-500 p-1 pl-4 transition-colors"
                  >
                    <div className="w-7 h-7 shrink-0 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 font-extrabold text-xs flex items-center justify-center font-mono">
                      {step.stepNumber}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-slate-900 uppercase tracking-tight italic">{step.title}</p>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">{step.instruction}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {guides[0].tips && guides[0].tips.length > 0 && (
              <div className="p-6 md:p-8 bg-emerald-50/50 border border-emerald-100 rounded-[2rem]">
                <h5 className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.3em] flex items-center gap-2 mb-4 italic">
                  <Star className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                  <span>Pro-Tips Checklist</span>
                </h5>
                <ul className="space-y-3">
                  {guides[0].tips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-emerald-800 font-medium flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {guides[0].warnings && guides[0].warnings.length > 0 && (
              <div className="p-6 md:p-8 bg-amber-50/50 border border-amber-100 rounded-[2rem]">
                <h5 className="text-[10px] font-black text-amber-800 uppercase tracking-[0.3em] flex items-center gap-2 mb-4 italic">
                  <Info className="w-4 h-4 text-amber-500" />
                  <span>Operational Limitations</span>
                </h5>
                <ul className="space-y-3">
                  {guides[0].warnings.map((warning, idx) => (
                    <li key={idx} className="text-xs text-amber-800 font-medium flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
