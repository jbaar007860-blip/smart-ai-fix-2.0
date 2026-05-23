import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Crown, Star, Wallet } from 'lucide-react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export default function Leaderboard() {
  const { t } = useLanguage();
  const [leaders, setLeaders] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('reputation', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeaders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });
    return unsubscribe;
  }, []);

  if (leaders.length === 0) return null;

  return (
    <div className="glass-card p-10 rounded-[3rem] border-slate-200 bg-white shadow-xl shadow-indigo-500/5">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <Trophy className="w-6 h-6 text-indigo-600" />
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">{t.leaderboard.title}</h2>
        </div>
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.leaderboard.rank}</div>
      </div>

      <div className="space-y-6">
        {leaders.map((user, i) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <img src={user.photoURL} className="w-12 h-12 rounded-2xl grayscale group-hover:grayscale-0 transition-all border border-slate-100" alt="" />
                <div className="absolute -top-2 -left-2 w-6 h-6 bg-white rounded-lg border border-slate-100 flex items-center justify-center text-[10px] font-black text-slate-900 shadow-sm">
                  {i === 0 ? <Crown className="w-3 h-3 text-indigo-600" /> : i + 1}
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{user.displayName}</p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.leaderboard.reputation}</span>
                  <div className="flex items-center gap-0.5 text-indigo-600">
                    <Star className="w-2 h-2 fill-current" />
                    <span className="text-[10px] font-black">{user.reputation || 0}</span>
                  </div>
                </div>
              </div>
            </div>
            {user.walletAddress && (
              <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors border border-slate-100 shadow-inner">
                <Wallet className="w-4 h-4" />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-10 pt-10 border-t border-slate-100">
        <p className="text-[10px] text-center text-slate-400 font-bold leading-relaxed">
          {t.leaderboard.footer}
        </p>
      </div>
    </div>
  );
}
