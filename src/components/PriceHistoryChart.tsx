import React from 'react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, onSnapshot, setDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, RefreshCw, Loader2, DollarSign, PlusCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { soundService } from '../services/soundService';
import { AITool } from '../data/tools';

interface PricePoint {
  date: string;
  price: number;
}

interface PriceHistoryDoc {
  toolId: string;
  history: PricePoint[];
  updatedAt: any;
}

interface PriceHistoryChartProps {
  tool: AITool;
}

export default function PriceHistoryChart({ tool }: PriceHistoryChartProps) {
  const { user, profile } = useAuth();
  const [history, setHistory] = React.useState<PricePoint[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [updating, setUpdating] = React.useState(false);

  // Admin Controls
  const [newPrice, setNewPrice] = React.useState<string>('');
  const [newDate, setNewDate] = React.useState<string>(new Date().toISOString().split('T')[0]);
  const [error, setError] = React.useState<string | null>(null);

  const isAdmin = profile?.email === 'jbaar007860@gmail.com';

  React.useEffect(() => {
    const q = query(
      collection(db, 'price-history'),
      where('toolId', '==', tool.id)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        // Automatically initialize historical baseline for this tool!
        await initializeDefaultHistory();
      } else {
        const data = snapshot.docs[0].data() as PriceHistoryDoc;
        // Sort history by date ASC
        const sortedHistory = [...(data.history || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setHistory(sortedHistory);
        setLoading(false);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'price-history');
      setLoading(false);
    });

    return unsubscribe;
  }, [tool.id]);

  const initializeDefaultHistory = async () => {
    try {
      // Determine premium multiplier
      const isPaid = tool.isPremium || tool.pricingModel === 'Paid';
      const isFreemium = tool.pricingModel === 'Freemium';
      
      const currentPrice = isPaid ? 49 : isFreemium ? 20 : 0;
      const historyPoints: PricePoint[] = [];
      const months = ['Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026'];
      
      // Build a realistic curve leading to the current tool price over 6 months
      months.forEach((month, idx) => {
        let price = 0;
        if (isPaid) {
          price = Math.round(30 + idx * 3.8); // Rising towards current
        } else if (isFreemium) {
          price = Math.round(12 + idx * 1.6);
        }
        historyPoints.push({ date: month, price });
      });

      // Insert baseline data
      await setDoc(doc(db, 'price-history', tool.id), {
        toolId: tool.id,
        history: historyPoints,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error("Failed to seed pricing trend:", err);
    }
  };

  const handleAddPriceLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrice || isNaN(parseFloat(newPrice))) {
      setError("Please specify a valid technical pricing numerical entry.");
      return;
    }

    setUpdating(true);
    setError(null);
    soundService.playSelect();

    try {
      const parsedPrice = parseFloat(newPrice);
      // Format date beautifully (e.g. "May 2026" or "2026-05-23")
      // Check if item date already logged to avoid multiples
      const updatedHistory = [...history];
      
      const parts = newDate.split('-');
      const formattedDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
        .toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      // Check if matching date exists to update instead of append
      const existingIdx = updatedHistory.findIndex(itm => itm.date === formattedDate);
      if (existingIdx !== -1) {
        updatedHistory[existingIdx].price = parsedPrice;
      } else {
        updatedHistory.push({ date: formattedDate, price: parsedPrice });
      }

      await setDoc(doc(db, 'price-history', tool.id), {
        toolId: tool.id,
        history: updatedHistory,
        updatedAt: serverTimestamp()
      }, { merge: true });

      setNewPrice('');
      soundService.playWhoosh();
    } catch (err: any) {
      console.error(err);
      setError("Failed to stream pricing logs update to network registry.");
    } finally {
      setUpdating(false);
    }
  };

  const currentPriceDisplay = history.length > 0 ? `$${history[history.length - 1].price}/mo` : 'No pricing data';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
        <span className="text-xs font-black uppercase tracking-widest italic animate-pulse">Mapping Valuation Grid...</span>
      </div>
    );
  }

  return (
    <div className="rounded-[2.5rem] bg-white border border-slate-100 p-8 md:p-10 shadow-lg relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/5 blur-[50px] rounded-full pointer-events-none" />
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b border-slate-100 pb-6">
        <div>
          <h3 className="text-2xl font-display font-black text-slate-900 tracking-tight flex items-center gap-2.5 uppercase italic">
            <TrendingUp className="w-6 h-6 text-emerald-500 shrink-0" />
            <span>Pricing Historical Delta</span>
          </h3>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
            Over-time modular cost tracking and valuation indices
          </p>
        </div>

        <div className="px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-end shrink-0">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Estimated Base Price</span>
          <span className="text-xl font-display font-black text-emerald-600 italic uppercase tracking-tight mt-0.5">{currentPriceDisplay}</span>
        </div>
      </div>

      <div className="h-64 w-full mb-8 select-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#94a3b8" 
              fontSize={10} 
              fontFamily="monospace"
              tickLine={false} 
              axisLine={false} 
              dy={10} 
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={10} 
              fontFamily="monospace"
              tickLine={false} 
              axisLine={false} 
              tickFormatter={(val) => `$${val}`} 
              dx={-5}
            />
            <Tooltip 
              contentStyle={{ 
                background: 'rgba(255, 255, 255, 0.95)', 
                border: '1px solid #e2e8f0', 
                borderRadius: '1.25rem',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                fontSize: '11px',
                fontFamily: 'monospace'
              }}
              labelClassName="font-extrabold uppercase text-slate-400"
              formatter={(value: any) => [`$${value}`, 'Price Index']}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#10b981" 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#priceGradient)" 
              activeDot={{ r: 6, strokeWidth: 0, fill: '#10b981' }} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {isAdmin && (
        <div className="mt-4 pt-8 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <ShieldAlert className="w-4 h-4 text-emerald-600" />
            <h4 className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.3em] italic">Admin Pricing Console</h4>
          </div>

          <form onSubmit={handleAddPriceLog} className="flex flex-col md:flex-row gap-3 items-end">
            <div className="flex-1 space-y-2 w-full">
              <label className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Log Price (USD)</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 font-bold" />
                <input 
                  type="number"
                  placeholder="30"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 font-semibold text-xs transition-colors text-slate-800"
                />
              </div>
            </div>

            <div className="flex-1 space-y-2 w-full">
              <label className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Log Date</label>
              <input 
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 font-semibold text-xs transition-colors text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={updating}
              className="px-6 py-4 rounded-xl bg-slate-900 border border-slate-900 hover:bg-emerald-600 hover:border-emerald-600 text-white font-black text-[9px] uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all select-none shrink-0 cursor-pointer disabled:opacity-50"
            >
              {updating ? (
                <div className="flex items-center gap-1.5 justify-center">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Logging...</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 justify-center">
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Commit Log</span>
                </div>
              )}
            </button>
          </form>

          {error && (
            <div className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-3 animate-pulse">{error}</div>
          )}
        </div>
      )}
    </div>
  );
}
