import React from 'react';
import { Calendar, User, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { BlogPost } from '../data/posts';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { getReadingTime } from '../lib/utils';

interface BlogCardProps {
  post: BlogPost;
}

export default function BlogCard({ post }: BlogCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group flex flex-col md:flex-row gap-8 p-6 glass-card rounded-[2rem] hover-glow transition-all duration-500"
    >
      <div className="w-full md:w-80 h-56 rounded-2xl overflow-hidden flex-shrink-0 relative">
        <img 
          src={post.image} 
          alt={post.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
      </div>
      
      <div className="flex flex-col justify-center flex-grow py-2">
        <div className="flex items-center space-x-6 mb-4">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            {post.category}
          </span>
          {post.title.toLowerCase().includes('how-to') && (
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              How-To Guide
            </span>
          )}
          <div className="flex items-center text-slate-500 text-xs font-bold uppercase tracking-widest">
            <Calendar className="w-3.5 h-3.5 mr-2 text-slate-600" />
            {post.date}
          </div>
          <div className="flex items-center text-slate-500 text-xs font-bold uppercase tracking-widest">
            <Clock className="w-3.5 h-3.5 mr-2 text-slate-600" />
            {getReadingTime(post.excerpt + " " + post.title + " " + "Artificial Intelligence is rapidly reshaping how we approach complex tasks. In this detailed guide, we explore the nuances of development and its ethical implications. As we move deeper into the current year, the integration of AI into daily workflows has become not just a luxury, but a necessity for staying competitive. The tools we discuss today represent the cutting edge of this revolution.")}
          </div>
        </div>
        
        <h3 className="text-2xl md:text-3xl font-black text-white mb-4 group-hover:text-emerald-400 transition-colors duration-300 leading-tight">
          {post.title}
        </h3>
        
        <p className="text-slate-400 mb-6 line-clamp-2 leading-relaxed font-medium">
          {post.excerpt}
        </p>
        
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-slate-300">Admin</span>
          </div>
          <Link 
            to={`/blog/${post.slug}`} 
            className="flex items-center text-sm font-black uppercase tracking-widest text-white group/btn"
          >
            Read Article <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1 text-emerald-500" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
