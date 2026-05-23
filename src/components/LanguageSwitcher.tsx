import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe, ChevronDown, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const MAJOR_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'zh-CN', name: 'Chinese', native: '简体中文' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
];

export default function LanguageSwitcher() {
  const { language, setLanguage, isUrdu, translateTo } = useLanguage();
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');

  const filteredLanguages = MAJOR_LANGUAGES.filter(l => 
    l.name.toLowerCase().includes(search.toLowerCase()) || 
    l.native.toLowerCase().includes(search.toLowerCase())
  );

  const handleLanguageSelect = (code: string) => {
    if (code === 'en' || code === 'ur') {
      setLanguage(code as any);
      // Also clear google translate if it was active
      translateTo('en'); 
    } else {
      translateTo(code);
    }
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2.5 rounded-2xl border border-white/5 transition-all group"
      >
        <Globe className="w-4 h-4 text-emerald-400 group-hover:rotate-12 transition-transform" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white hidden sm:block">
          {MAJOR_LANGUAGES.find(l => l.code === language)?.name || (language === 'en' ? 'English' : language === 'ur' ? 'Urdu' : 'Translate')}
        </span>
        <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className={`absolute top-full mt-4 ${isUrdu ? 'left-0' : 'right-0'} w-64 bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-4xl overflow-hidden z-[150]`}
          >
            <div className="p-3 border-b border-white/5 bg-white/5">
               <div className="relative flex items-center">
                  <Search className="absolute left-3 w-3.5 h-3.5 text-slate-600" />
                  <input 
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search world languages..."
                    className="w-full bg-slate-900 border border-white/5 rounded-xl pl-9 pr-4 py-2 text-[10px] text-white focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-800"
                  />
               </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
              {filteredLanguages.length > 0 ? (
                filteredLanguages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => handleLanguageSelect(l.code)}
                    className={`w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/5 transition-colors text-left ${language === l.code ? 'bg-white/5' : ''}`}
                  >
                    <div>
                      <p className="text-[10px] font-black text-white uppercase tracking-widest mb-0.5">{l.name}</p>
                      <p className="text-[9px] text-slate-600 font-mono italic">{l.native}</p>
                    </div>
                    {language === l.code && (
                      <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    )}
                  </button>
                ))
              ) : (
                <div className="p-8 text-center">
                   <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest italic">No match found</p>
                </div>
              )}
            </div>
            
            <div className="p-3 bg-emerald-500/5 border-t border-white/5">
               <p className="text-[8px] text-center font-black text-emerald-500/50 uppercase tracking-[0.2em] italic">Neural Translation Engine</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
