import React from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  ArrowRight, 
  Cpu, 
  Workflow, 
  Sparkles,
  Search,
  Code,
  Palette,
  FileText,
  Video
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Helmet } from 'react-helmet-async';
import NeuralStats from './NeuralStats';

const workflows = [
  {
    id: 'content-machine',
    title: 'Content Genesis Engine',
    description: 'Transform a single idea into a full multi-channel distribution strategy using a chain of neural nodes.',
    icon: FileText,
    steps: ['Ideation (Grok/GPT-4)', 'Drafting (Jasper/Copy.ai)', 'Refinement (Grammarly)', 'Optimization (Surfer)', 'Distribution (Buffer)'],
    color: 'emerald'
  },
  {
    id: 'visual-synthesis',
    title: 'Visual Core Pipeline',
    description: 'Architect professional brand assets from text prompts to vectorized production-ready files.',
    icon: Palette,
    steps: ['Asset Generation (Midjourney)', 'Upscaling (Magnific)', 'Background Removal (Remove.bg)', 'Vectorization (Vector Magic)', 'Layout (Canva)'],
    color: 'indigo'
  },
  {
    id: 'dev-os',
    title: 'DevNexus Architecture',
    description: 'Build, debug, and deploy complex software systems using collaborative AI agents.',
    icon: Code,
    steps: ['Blueprint (Cursor)', 'Assembly (v0.dev)', 'Logic Audit (SonarCloud)', 'Deployment (Vercel)', 'Monitoring (Sentry)'],
    color: 'rose'
  },
  {
    id: 'motion-matrix',
    title: 'Motion Matrix',
    description: 'Create cinematic video content from scripts using high-fidelity generative video models.',
    icon: Video,
    steps: ['Script (Claude)', 'Voiceover (ElevenLabs)', 'Scene Generation (Runway Gen-2)', 'Sound Design (Suno)', 'Editing (Descript)'],
    color: 'amber'
  }
];

export default function WorkflowsPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen pt-32 pb-20 bg-white selection:bg-indigo-500/30">
      <Helmet>
        <title>Neural Workflows | SmartAIFix</title>
        <meta name="description" content="Discover powerful AI tool chains to automate your creative and technical workflows." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center space-x-3 bg-zinc-50 border border-zinc-100 px-5 py-2.5 rounded-full text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] mb-12 shadow-sm italic"
          >
            <Workflow className="w-4 h-4 text-indigo-600" />
            <span>Process Optimization Protocol</span>
          </motion.div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-extrabold text-zinc-900 tracking-tighter mb-12 leading-[0.85] uppercase italic">
            Neural <span className="text-indigo-600">Workflows.</span>
          </h1>
          
          <p className="text-zinc-500 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed font-bold tracking-tight italic border-l-4 border-indigo-600/10 pl-8">
            Don't just use tools. Build systems. Explore predefined neural chains designed to optimize your creative and technical output.
          </p>
        </div>

        <NeuralStats />

        {/* Workflow Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-32">
          {workflows.map((workflow, idx) => (
            <motion.div
              key={workflow.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="group relative bg-zinc-50 rounded-[3rem] p-12 border border-zinc-100 overflow-hidden hover:border-indigo-600/20 transition-all hover:shadow-2xl hover:shadow-black/5"
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-12">
                  <div className="p-6 bg-white border border-zinc-100 rounded-3xl shadow-sm">
                    <workflow.icon className={`w-8 h-8 text-zinc-900 group-hover:text-indigo-600 transition-colors`} />
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black text-zinc-300 uppercase tracking-[0.4em] mb-2">Complexity</span>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className={`w-3 h-1 rounded-full ${i < (idx + 3) ? 'bg-indigo-600' : 'bg-zinc-200'}`} />
                      ))}
                    </div>
                  </div>
                </div>

                <h3 className="text-3xl font-display font-bold text-zinc-900 mb-4 uppercase italic tracking-tight">{workflow.title}</h3>
                <p className="text-zinc-500 font-bold italic mb-12 leading-relaxed opacity-80">{workflow.description}</p>

                <div className="space-y-4 mb-12">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.4em] block mb-6">Neural Step Sequence</span>
                  {workflow.steps.map((step, sIdx) => (
                    <div key={step} className="flex items-center gap-6 group/step">
                      <div className="w-8 h-8 rounded-full bg-white border border-zinc-100 flex items-center justify-center text-[10px] font-black text-zinc-400 group-hover/step:border-indigo-600 group-hover/step:text-indigo-600 transition-all font-mono">
                        0{sIdx + 1}
                      </div>
                      <div className="flex-grow h-12 bg-white border border-zinc-100 rounded-xl px-6 flex items-center group-hover/step:border-indigo-600/20 transition-all">
                        <span className="text-[11px] font-black uppercase tracking-widest text-zinc-900 italic">{step}</span>
                      </div>
                      {sIdx < workflow.steps.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-zinc-100 absolute left-[15px] translate-y-10 group-hover/step:text-indigo-600/20" />
                      )}
                    </div>
                  ))}
                </div>

                <button className="w-full py-6 bg-zinc-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] italic hover:bg-indigo-600 transition-all shadow-xl shadow-black/10 flex items-center justify-center gap-4 group">
                  Sequence Workflow
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                </button>
              </div>

              {/* Background Accent */}
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-600/5 blur-[120px] pointer-events-none group-hover:bg-indigo-600/10 transition-all" />
            </motion.div>
          ))}
        </div>

        {/* Custom Workflow Builder Teaser */}
        <div className="bg-zinc-900 rounded-[4rem] p-16 md:p-24 relative overflow-hidden text-center shadow-2xl">
          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-3 bg-white/5 border border-white/10 px-5 py-2.5 rounded-full text-[10px] font-black text-white/40 uppercase tracking-[0.4em] mb-12 italic">
               <Cpu className="w-4 h-4 text-white" />
               <span>Foundry Access Only</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-display font-bold text-white uppercase italic tracking-tighter mb-8 leading-none">
              Build Your Own <span className="text-zinc-500">Neural Forge.</span>
            </h2>
            <p className="text-xl text-zinc-400 font-bold tracking-tight italic mb-12 opacity-60">
              Customize step sequences, integrate custom APIs, and automate your entire infrastructure with the Smart AI Forge.
            </p>
            <button className="px-14 py-6 bg-white text-zinc-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.5em] italic hover:bg-zinc-200 transition-all active:scale-95 shadow-2xl shadow-white/5">
              Request Forge Access
            </button>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="absolute bottom-10 right-10 flex gap-4 opacity-20">
            <Sparkles className="w-12 h-12 text-white" />
            <Workflow className="w-24 h-24 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
