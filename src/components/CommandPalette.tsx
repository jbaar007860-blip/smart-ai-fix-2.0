import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Command, X, Zap, ArrowRight, Layout, Cpu, Box } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { tools } from '../data/tools';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = React.useState('');
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const navigate = useNavigate();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filteredResults = React.useMemo(() => {
    if (!query) return tools.slice(0, 5);
    return tools.filter(tool => 
      tool.name.toLowerCase().includes(query.toLowerCase()) ||
      tool.category.toLowerCase().includes(query.toLowerCase()) ||
      tool.description.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 8);
  }, [query]);

  React.useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredResults.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredResults.length) % filteredResults.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredResults[selectedIndex]) {
          navigate(`/tool/${filteredResults[selectedIndex].id}`);
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex, navigate, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#020617]/80 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-2xl bg-[#0b1120] rounded-[2.5rem] border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] overflow-hidden relative z-10"
          >
            {/* Search Bar */}
            <div className="relative p-6 border-b border-white/5">
              <Search className="absolute left-10 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the neural matrix..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 transition-all font-medium text-lg"
              />
              <div className="absolute right-10 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <Command className="w-3 h-3" />
                <span>ESC</span>
              </div>
            </div>

            {/* Results */}
            <div className="p-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="px-4 py-2 mb-2">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 italic">
                  {query ? 'Detected Signals' : 'Suggested Nodes'}
                </span>
              </div>

              {filteredResults.length > 0 ? (
                <div className="space-y-1">
                  {filteredResults.map((tool, index) => (
                    <motion.button
                      key={tool.id}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => {
                        navigate(`/tool/${tool.id}`);
                        onClose();
                      }}
                      className={`w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all group ${
                        selectedIndex === index ? 'bg-emerald-500/10 border-emerald-500/20' : 'hover:bg-white/5 border-transparent'
                      } border`}
                    >
                      <div className={`w-12 h-12 rounded-xl border border-white/5 overflow-hidden p-2 bg-white/[0.02] flex items-center justify-center transition-all ${
                        selectedIndex === index ? 'scale-110 border-emerald-500/30' : ''
                      }`}>
                        <img 
                          src={`https://www.google.com/s2/favicons?domain=${new URL(tool.link).hostname}&sz=64`} 
                          alt="" 
                          className={`w-full h-full object-contain grayscale transition-all duration-500 ${
                            selectedIndex === index ? 'grayscale-0' : ''
                          }`}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-base">{tool.name}</h4>
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            selectedIndex === index ? 'bg-emerald-500 text-white' : 'bg-white/5 text-slate-500'
                          } transition-colors`}>
                            {tool.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-1 italic font-medium">
                          {tool.description}
                        </p>
                      </div>
                      <div className={`transition-all duration-500 ${
                        selectedIndex === index ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                      }`}>
                        <ArrowRight className="w-5 h-5 text-emerald-500" />
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="py-20 flex flex-col items-center justify-center text-center opacity-40">
                  <Cpu className="w-12 h-12 text-slate-700 mb-4 animate-pulse" />
                  <p className="text-sm font-medium text-slate-500 italic uppercase tracking-widest">
                    No matching protocol found. <br /> Check signal integrity.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 bg-black/40 border-t border-white/5 flex items-center justify-between">
              <div className="flex gap-6">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-600">
                  <div className="w-4 h-4 rounded bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">↑↓</div>
                  <span>Navigate</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-600">
                  <div className="w-6 h-4 rounded bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">ENT</div>
                  <span>Select</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-emerald-500/50">
                <Zap className="w-3 h-3" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] italic">Neural Engine v2.0</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
