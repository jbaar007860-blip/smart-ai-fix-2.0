import React from 'react';
import { motion } from 'motion/react';
import { 
  Cpu, 
  Github, 
  Twitter, 
  Linkedin, 
  Globe, 
  Mail, 
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Workflow
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 pt-32 pb-24 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-indigo-600/5 blur-[130px] rounded-full" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-brand-gold/5 blur-[100px] rounded-full" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24 text-left">
          {/* Brand Column */}
          <div className="space-y-8 text-left">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-display font-black text-slate-900 uppercase italic tracking-tighter">Smart<span className="text-indigo-600">AI</span>Fix</span>
            </Link>
            <p className="text-[11px] text-slate-500 font-bold italic leading-relaxed uppercase tracking-[0.1em]">
              The definitive neural repository for high-tier AI protocols. Architecture built for the next decade of human-machine synthesis.
              <br />
              <span className="text-indigo-600/60 mt-3 block font-black tracking-widest">(Dunya bhar ke behtareen AI tools ka markaz. Humari website apko naye aur mufeed AI tools se ba-khabar rakhti hai.)</span>
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: Twitter, href: '#' },
                { icon: Github, href: '#' },
                { icon: Linkedin, href: '#' }
              ].map((social, i) => (
                <a 
                  key={i} 
                  href={social.href}
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-500/20 hover:shadow-lg transition-all"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Directory Links */}
          <div className="space-y-8">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Neural Repository</h4>
            <ul className="space-y-4">
              {[
                { label: 'Protocols', path: '/directory' },
                { label: 'Leaderboard', path: '/leaderboard' },
                { label: 'Differential Analysis', path: '/comparisons' },
                { label: 'Active Workflows', path: '/workflows' }
              ].map((link) => (
                <li key={link.path}>
                  <Link 
                    to={link.path}
                    className="text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-colors italic flex items-center gap-2 group"
                  >
                    <div className="w-1 h-1 rounded-full bg-slate-200 group-hover:bg-indigo-600 transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-8">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Knowledge Base</h4>
            <ul className="space-y-4">
              {[
                { label: 'Global Status', path: '/about' },
                { label: 'Submit Protocol', path: '/submit' },
                { label: 'Verification Process', path: '#' },
                { label: 'Neural Ethics', path: '#' }
              ].map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.path}
                    className="text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-colors italic flex items-center gap-2 group"
                  >
                    <div className="w-1 h-1 rounded-full bg-slate-200 group-hover:bg-indigo-600 transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-8">
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Nexus Connection</h4>
            <div className="relative group">
              <input 
                type="email" 
                placeholder="Nexus ID (Email)" 
                className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 transition-all font-bold italic shadow-sm"
              />
              <button className="absolute right-2 top-2 p-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 transition-all shadow-lg">
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest leading-loose">
              Receive bi-weekly neural transmissions of optimized workflows and new protocol releases.
            </p>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-12 border-t border-slate-200/60 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-8">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">© {currentYear} SmartAIFix Nexus</span>
            <div className="flex items-center gap-4">
              <ShieldCheck className="w-4 h-4 text-emerald-500/40" />
              <span className="text-[10px] font-black text-emerald-500/40 uppercase tracking-widest">Encrypted</span>
            </div>
          </div>
          
          <div className="flex items-center gap-10">
            <Link to="/privacy" className="text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Terms of Service</Link>
            <Link to="/contact" className="text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Contact Hub</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
