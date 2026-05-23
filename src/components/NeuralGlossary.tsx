import React from 'react';
import { motion } from 'motion/react';
import { Book, Search, ChevronRight, HelpCircle, Terminal, Cpu, Database, Zap } from 'lucide-react';

const terms = [
  { term: 'LLM', full: 'Large Language Model', definition: 'Neural networks trained on massive datasets to understand and generate human-like text.', icon: Database },
  { term: 'RAG', full: 'Retrieval Augmented Generation', definition: 'Enhancing LLMs by retrieving relevant data from external knowledge bases during processing.', icon: Search },
  { term: 'Inference', full: 'Neural Execution', definition: 'The process of a trained model making predictions or generating outputs from new input data.', icon: Zap },
  { term: 'Fine-tuning', full: 'Parameter Refinement', definition: 'The process of taking a pre-trained model and training it further on a specialized dataset.', icon: Terminal },
  { term: 'Hallucination', full: 'Neural confabulation', definition: 'When an AI generates plausible-sounding but factually incorrect or nonsensical information.', icon: HelpCircle },
  { term: 'Multimodal', full: 'Synthetic Convergence', definition: 'AI systems capable of processing and producing multiple types of data (text, image, audio).', icon: Cpu },
];

export default function NeuralGlossary() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center space-x-2 text-indigo-400 font-black text-xs uppercase tracking-[0.2em]">
              <Book className="w-4 h-4" />
              <span>Cerebral Dictionary</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter italic">
              Neural <span className="text-gradient">Glossary.</span>
            </h2>
            <p className="text-slate-400 max-w-xl font-medium">
              Decode the architectural language of the emerging artificial intelligence biosphere.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {terms.map((item, i) => (
            <motion.div
              key={item.term}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group glass-card p-8 rounded-[2rem] border-white/5 hover:border-white/10 transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
              
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-4xl font-black text-white/[0.03] italic group-hover:text-white/[0.08] transition-colors">{item.term}</span>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-black text-white italic tracking-tight">{item.term}</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                  {item.full}
                </p>
                <div className="h-px w-12 bg-indigo-500/30 my-4" />
                <p className="text-sm text-slate-400 leading-relaxed font-medium">
                  {item.definition}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
            <button className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-400 transition-colors">
                View All Architectural Terms <ChevronRight className="w-3 h-3" />
            </button>
        </div>
      </div>
    </section>
  );
}
