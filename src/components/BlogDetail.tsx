import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { posts } from '../data/posts';
import { Calendar, User, Clock, ArrowLeft, Share2, MessageSquare, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Helmet } from 'react-helmet-async';
import { getReadingTime } from '../lib/utils';

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const post = posts.find(p => p.slug === slug);

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4">
        <h2 className="text-3xl font-black text-white mb-4">Article Not Found</h2>
        <Link to="/" className="text-emerald-400 font-bold hover:underline flex items-center">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <main className="bg-[#020617] min-h-screen pt-32 pb-24">
      <Helmet>
        <title>{post.title} | SmartAIFix Blog</title>
        <meta name="description" content={post.excerpt} />
        <meta name="keywords" content={`${post.category}, AI Blog, SmartAIFix, ${post.author}, AI Research`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:image" content={post.image} />
        <meta property="og:type" content="article" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.excerpt} />
        <meta name="twitter:image" content={post.image} />

        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": post.title,
            "image": post.image,
            "author": {
              "@type": "Person",
              "name": post.author
            },
            "publisher": {
              "@type": "Organization",
              "name": "SmartAIFix Global",
              "logo": {
                "@type": "ImageObject",
                "url": "https://smartaifix.com/logo.png"
              }
            },
            "datePublished": post.date,
            "description": post.excerpt
          })}
        </script>
      </Helmet>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/" className="inline-flex items-center text-slate-400 hover:text-emerald-400 transition-colors mb-8 font-bold uppercase tracking-widest text-xs">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Directory
          </Link>

          <div className="flex items-center space-x-4 mb-6">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20">
              {post.category}
            </span>
            <div className="flex items-center text-slate-500 text-xs font-bold uppercase tracking-widest">
              <Calendar className="w-4 h-4 mr-2" />
              {post.date}
            </div>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight tracking-tight">
            {post.title}
          </h1>

          <div className="flex items-center justify-between py-8 border-y border-white/5 mb-12">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-white/10 flex items-center justify-center text-emerald-400">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="text-white font-bold">{post.author}</p>
                <p className="text-slate-500 text-xs uppercase tracking-widest font-black">AI Specialist</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center text-slate-400 text-sm font-bold">
                <Clock className="w-4 h-4 mr-2" /> {getReadingTime(post.excerpt + " " + "Artificial Intelligence is rapidly reshaping how we approach complex tasks. In this detailed guide, we explore the nuances of development and its ethical implications. As we move deeper into the current year, the integration of AI into daily workflows has become not just a luxury, but a necessity for staying competitive. The tools we discuss today represent the cutting edge of this revolution.")}
              </div>
              <button className="p-3 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="rounded-[2.5rem] overflow-hidden mb-12 shadow-2xl border border-white/5">
            <img 
              src={post.image} 
              alt={post.title} 
              className="w-full h-auto object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="markdown-body prose prose-invert prose-emerald max-w-none">
            <p className="text-xl text-slate-300 leading-relaxed mb-8 font-medium italic border-l-4 border-emerald-500 pl-6">
              {post.excerpt}
            </p>
            
            <div className="text-slate-300 leading-relaxed space-y-6 text-lg">
              <p>
                Artificial Intelligence is rapidly reshaping how we approach complex tasks. In this detailed guide, we explore the nuances of {post.title.toLowerCase()} and how it impacts the current technological landscape.
              </p>
              
              <h2 className="text-2xl font-black text-white mt-12 mb-6">The Evolution of AI Tools</h2>
              <p>
                As we move further into 2026, the integration of AI into daily workflows has become not just a luxury, but a necessity for staying competitive. The tools we discuss today represent the cutting edge of this revolution.
              </p>
              
              <div className="bg-slate-900/50 border border-white/5 p-8 rounded-3xl my-12">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                  <Sparkles className="w-5 h-5 mr-2 text-emerald-400" /> Key Takeaways
                </h3>
                <ul className="space-y-3 text-slate-400">
                  <li className="flex items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 mr-3 flex-shrink-0" />
                    Efficiency gains of up to 40% in standard workflows.
                  </li>
                  <li className="flex items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 mr-3 flex-shrink-0" />
                    Seamless integration with existing cloud platforms.
                  </li>
                  <li className="flex items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 mr-3 flex-shrink-0" />
                    Advanced neural processing for more natural outputs.
                  </li>
                </ul>
              </div>

              <p>
                We will continue to monitor the development of these platforms. Stay tuned for more updates as the SmartAIFix team brings you the latest from the frontier of AI innovation.
              </p>
            </div>
          </div>

          <div className="mt-20 pt-12 border-t border-white/5">
            <div className="flex items-center justify-between">
              <h4 className="text-xl font-black text-white">Thoughts on this?</h4>
              <button className="flex items-center space-x-2 bg-emerald-500/10 text-emerald-400 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border border-emerald-500/20 hover:bg-emerald-500/20 transition-all">
                <MessageSquare className="w-4 h-4" />
                <span>Join the Discussion</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
