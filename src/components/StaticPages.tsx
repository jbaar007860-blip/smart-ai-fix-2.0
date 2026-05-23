import React from 'react';
import { motion } from 'motion/react';
import { Shield, FileText, Mail, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const PageHero = ({ title, description, icon: Icon }: any) => (
  <div className="bg-[#020617] pt-40 pb-20 border-b border-white/5 relative overflow-hidden">
    <div className="absolute inset-0 bg-mesh opacity-10" />
    <div className="max-w-7xl mx-auto px-6 relative z-10">
      <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 hover:text-white transition-colors mb-8 group">
        <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
        Return to Matrix
      </Link>
      <div className="flex items-center gap-6 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <Icon className="w-6 h-6" />
        </div>
        <h1 className="text-5xl lg:text-7xl font-display font-black text-white tracking-tighter uppercase italic">{title}</h1>
      </div>
      <p className="text-slate-400 text-lg font-medium tracking-tight max-w-2xl italic border-l-2 border-indigo-500/20 pl-6 py-2">
        {description}
      </p>
    </div>
  </div>
);

export const PrivacyPage = () => (
  <main className="min-h-screen bg-white">
    <Helmet>
      <title>Privacy Protocol | SmartAIFix Global</title>
      <meta name="description" content="Our commitment to data integrity and neural security. Review the SmartAIFix privacy protocols." />
    </Helmet>
    <PageHero 
      title="Privacy Protocol" 
      description="Safeguarding the neural data of our global users with 100% transparency and encrypted integrity."
      icon={Shield}
    />
    <div className="max-w-4xl mx-auto px-6 py-24 prose prose-indigo">
      <h2 className="text-3xl font-display font-bold italic uppercase tracking-tight mb-8">1. Neural Data Collection</h2>
      <p className="text-slate-600 mb-12">We index publicly available AI tool data. User-specific neural sync data is encrypted and never sold to third-party entities.</p>
      
      <h2 className="text-3xl font-display font-bold italic uppercase tracking-tight mb-8">2. Encryption Standards</h2>
      <p className="text-slate-600 mb-12">All interactions with the SmartAIFix matrix are secured via advanced TLS protocols and end-to-end cryptographic handshakes.</p>
    </div>
  </main>
);

export const TermsPage = () => (
  <main className="min-h-screen bg-white">
    <Helmet>
      <title>Terms of Flux | SmartAIFix Global</title>
      <meta name="description" content="Legal framework for accessing the World's Largest AI Directory." />
    </Helmet>
    <PageHero 
      title="Terms of Flux" 
      description="The standard operating procedures for accessing the Global AI Matrix and neural archives."
      icon={FileText}
    />
    <div className="max-w-4xl mx-auto px-6 py-24 prose prose-indigo">
      <h2 className="text-3xl font-display font-bold italic uppercase tracking-tight mb-8">1. Acceptable Use</h2>
      <p className="text-slate-600 mb-12">Users are permitted to browse the global directory for research, development, and professional integration. Automated crawling of our neural index is strictly prohibited.</p>
      
      <h2 className="text-3xl font-display font-bold italic uppercase tracking-tight mb-8">2. Protocol Integrity</h2>
      <p className="text-slate-600 mb-12">We strive for 100% data accuracy. However, users acknowledge that AI tools evolve rapidly and data may occasionally fluctuate within the flux.</p>
    </div>
  </main>
);

export const ContactPage = () => (
  <main className="min-h-screen bg-white">
    <Helmet>
      <title>Contact Hub | SmartAIFix Global</title>
      <meta name="description" content="Connect with the SmartAIFix Global team for protocol submissions and support." />
    </Helmet>
    <PageHero 
      title="Contact Hub" 
      description="Direct frequency for protocol developers, neural researchers, and global partners."
      icon={Mail}
    />
    <div className="max-w-4xl mx-auto px-6 py-24">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100">
            <h3 className="text-xl font-display font-bold italic uppercase mb-4 text-zinc-900">Protocol Submission</h3>
            <p className="text-sm text-zinc-500 font-medium italic mb-6">Submit your AI tool for global indexing and neural verification.</p>
            <a href="mailto:index@smartaifix.com" className="text-indigo-600 font-black uppercase tracking-widest text-xs hover:underline">index@smartaifix.com</a>
          </div>
          <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100">
            <h3 className="text-xl font-display font-bold italic uppercase mb-4 text-zinc-900">Neural Support</h3>
            <p className="text-sm text-zinc-500 font-medium italic mb-6">Technical support for matrix access and account synchronization.</p>
            <a href="mailto:support@smartaifix.com" className="text-indigo-600 font-black uppercase tracking-widest text-xs hover:underline">support@smartaifix.com</a>
          </div>
        </div>
        <div className="p-10 rounded-[2.5rem] bg-indigo-600 text-white shadow-2xl shadow-indigo-600/20">
          <h3 className="text-3xl font-display font-bold italic uppercase mb-6">HQ Coordinates</h3>
          <p className="text-indigo-100/60 font-medium italic mb-8 leading-relaxed">
            Neural Corridor Alpha<br />
            Global Tech Sector 9<br />
            Ethernet Plains, AI 500
          </p>
          <div className="w-full aspect-video bg-indigo-500/30 rounded-3xl border border-white/10 flex items-center justify-center italic text-[10px] font-black uppercase tracking-widest opacity-60">
            Global Matrix Node: Active
          </div>
        </div>
      </div>
    </div>
  </main>
);
