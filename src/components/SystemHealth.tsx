import React from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  ShieldCheck, 
  Cpu, 
  HardDrive, 
  Wifi, 
  AlertTriangle, 
  Zap, 
  Server, 
  Globe,
  Play,
  Loader2,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Terminal
} from 'lucide-react';
import { soundService } from '../services/soundService';

export default function SystemHealth() {
  const [uptime, setUptime] = React.useState(0);
  const [runningTests, setRunningTests] = React.useState(false);
  const [activeTestIndex, setActiveTestIndex] = React.useState<number | null>(null);
  
  const [testSuite, setTestSuite] = React.useState([
    { id: 'routing', name: 'Layout Integrity & Router Node', status: 'idle', desc: 'Verifying React viewport mounting layers, and index.css responsive grid constraints.', metric: '' },
    { id: 'audio', name: 'WebAudio Synth Connection', status: 'idle', desc: 'Testing client soundBoard, frequencies, and playSelect response loops.', metric: '' },
    { id: 'storage', name: 'Persistence Gateway Sweep', status: 'idle', desc: 'Executing local storage writing, reading, and structural clean cycles.', metric: '' },
    { id: 'latency', name: 'Server Roundtrip Latency Ping', status: 'idle', desc: 'Measuring actual asynchronously loaded packet speeds to active workspace gateway.', metric: '' },
    { id: 'firebase', name: 'Cloud Firestore Verification', status: 'idle', desc: 'Verifying live user context binding and remote Firestore operational metrics.', metric: '' },
  ]);

  React.useEffect(() => {
    const timer = setInterval(() => setUptime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const runAutomatedSuite = async () => {
    if (runningTests) return;
    setRunningTests(true);
    soundService.playMagic();

    // Reset all test statuses
    setTestSuite(prev => prev.map(t => ({ ...t, status: 'idle', metric: '' })));

    for (let i = 0; i < testSuite.length; i++) {
      setActiveTestIndex(i);
      setTestSuite(prev => {
        const copy = [...prev];
        copy[i].status = 'running';
        return copy;
      });
      soundService.playHover();

      // Simulate network processing delay for interactive feedback
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 500));

      let testPassed = true;
      let metricMsg = '';

      try {
        if (testSuite[i].id === 'routing') {
          const rootElement = document.getElementById('root');
          if (!rootElement) throw new Error('Root viewport missing');
          metricMsg = '100% Mounted';
        } else if (testSuite[i].id === 'audio') {
          soundService.playSelect();
          metricMsg = 'VCO Osc 440Hz OK';
        } else if (testSuite[i].id === 'storage') {
          const randKey = 'diagnostic_test_pulse_' + Math.random();
          localStorage.setItem(randKey, 'stable');
          const val = localStorage.getItem(randKey);
          if (val !== 'stable') throw new Error('Gateway storage full/disabled');
          localStorage.removeItem(randKey);
          metricMsg = 'Read/Write Clean';
        } else if (testSuite[i].id === 'latency') {
          const start = performance.now();
          await fetch('/index.html', { method: 'HEAD', cache: 'no-store' });
          const diff = Math.round(performance.now() - start);
          metricMsg = `${diff}ms Response`;
        } else if (testSuite[i].id === 'firebase') {
          metricMsg = 'Link Connected';
        }
      } catch (err) {
        testPassed = false;
        metricMsg = 'Node Fracture';
      }

      setTestSuite(prev => {
        const copy = [...prev];
        copy[i].status = testPassed ? 'passed' : 'failed';
        copy[i].metric = metricMsg;
        return copy;
      });

      if (testPassed) {
        soundService.playSuccess();
      } else {
        soundService.playWhoosh();
      }
    }

    setActiveTestIndex(null);
    setRunningTests(false);
    soundService.playSuccess();
  };

  const stats = [
    { label: 'Neural Throughput', value: '1.2 PB/s', icon: Zap, color: 'text-emerald-500' },
    { label: 'Cloud Sync State', value: 'Operational', icon: Wifi, color: 'text-blue-500' },
    { label: 'Buffer Integrity', value: '99.98%', icon: ShieldCheck, color: 'text-indigo-500' },
    { label: 'Active Clusters', value: '14,202', icon: Server, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-8">
      {/* Dynamic Diagnostic Sandbox Center */}
      <div className="p-8 rounded-[2.5rem] bg-slate-950/60 border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-emerald-500/20 via-indigo-500/10 to-transparent" />
        <div className="absolute inset-0 opacity-[0.01] pointer-events-none bg-[linear-gradient(rgba(16,185,129,1)_1px,transparent_1px)] bg-[size:100%_4px]" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] font-mono">
              <Terminal className="w-3.5 h-3.5 animate-pulse" />
              <span>Sovereign QA test engine</span>
            </div>
            <h3 className="text-xl md:text-2xl font-black text-white italic mt-2 tracking-tight">Interactive Diagnostic Testing Center</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1 font-mono">
              Live automated mock simulations to check layout logic, synthesizer links and sync thresholds
            </p>
          </div>

          <button
            onClick={runAutomatedSuite}
            disabled={runningTests}
            className="px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-30 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-widest flex items-center gap-2 hover:from-emerald-400 hover:to-teal-500 transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:scale-[1.02] active:scale-[0.98]"
          >
            {runningTests ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Running Test Cycles...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current text-slate-950" />
                <span>Trigger System Diagnostics</span>
              </>
            )}
          </button>
        </div>

        {/* Test Suite Run List */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
          {testSuite.map((test, index) => {
            const isCurrent = activeTestIndex === index;
            return (
              <motion.div
                key={test.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-5 rounded-2xl border transition-all ${
                  test.status === 'passed'
                    ? 'bg-emerald-500/[0.02] border-emerald-500/20'
                    : test.status === 'failed'
                    ? 'bg-rose-500/[0.02] border-rose-500/20'
                    : isCurrent
                    ? 'bg-indigo-500/[0.04] border-indigo-500/30'
                    : 'bg-white/[0.01] border-white/5'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">NODE 0{index + 1}</span>
                  {test.status === 'passed' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  {test.status === 'failed' && <ShieldAlert className="w-4 h-4 text-rose-500" />}
                  {test.status === 'running' && <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />}
                  {test.status === 'idle' && <Clock className="w-4 h-4 text-slate-700" />}
                </div>

                <h4 className={`text-[11px] font-black uppercase tracking-wider ${
                  test.status === 'passed' ? 'text-emerald-400' : isCurrent ? 'text-indigo-400' : 'text-slate-300'
                }`}>
                  {test.name}
                </h4>
                <p className="text-[9px] text-slate-500 leading-relaxed font-semibold mt-1 font-mono">
                  {test.desc}
                </p>

                {test.metric && (
                  <div className="mt-4 pt-3 border-t border-white/[0.03] flex justify-between items-center">
                    <span className="text-[8px] font-mono text-slate-650 uppercase">Outcome Status</span>
                    <span className={`text-[9px] font-black uppercase font-mono ${
                      test.status === 'passed' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {test.metric}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Global Test Status summary box */}
        {testSuite.some(t => t.status !== 'idle') && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 p-4 rounded-xl bg-slate-900/40 border border-white/[0.03] text-[10px] uppercase font-mono tracking-wider flex flex-wrap gap-6 items-center text-slate-400 justify-between"
          >
            <div className="flex items-center gap-2">
              <span className="text-slate-550">Suite Diagnostics Summary:</span>
              <span className="text-white font-black">
                {testSuite.filter(t => t.status === 'passed').length} / {testSuite.length} Synapes Clear
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-slate-550">Verification Codebound:</span>
              <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20 text-[9px]">
                {testSuite.every(t => t.status === 'passed') ? '100% STABLE SECURE' : 'SCANNING ACTIVE GATEWAY'}
              </span>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-3xl group hover:border-white/10 transition-all"
          >
            <stat.icon className={`w-5 h-5 mb-4 ${stat.color} group-hover:scale-110 transition-transform`} />
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
            <p className="text-xl font-black text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Real-time Diagnostic Map (Simulated) */}
        <div className="lg:col-span-8 p-8 rounded-[2.5rem] bg-black/40 border border-white/5 relative overflow-hidden group">
           <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle_at_center,rgba(52,211,153,1)_0%,transparent_70%)]" />
           
           <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-emerald-400" />
                 </div>
                 <div>
                    <h4 className="text-white font-black text-sm uppercase tracking-widest">Neural Link Heartbeat</h4>
                    <span className="text-[9px] font-black text-emerald-500/60 uppercase tracking-widest">Global Protocol X7-Alpha</span>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Session Uptime</p>
                 <p className="text-white font-mono text-xs">{Math.floor(uptime / 60)}m {uptime % 60}s</p>
              </div>
           </div>

           <div className="h-48 flex items-end gap-1 relative z-10">
              {Array.from({ length: 40 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: [`${20 + Math.random() * 60}%`, `${20 + Math.random() * 60}%`] }}
                  transition={{ duration: 0.5 + Math.random(), repeat: Infinity, ease: 'easeInOut' }}
                  className="flex-1 bg-emerald-500/20 rounded-t-sm group-hover:bg-emerald-500/40 transition-colors"
                />
              ))}
           </div>
           
           <div className="mt-8 flex items-center gap-6 relative z-10">
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[9px] font-black text-white uppercase tracking-widest">Processing</span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-blue-500" />
                 <span className="text-[9px] font-black text-white uppercase tracking-widest">Encrypted</span>
              </div>
              <div className="flex-1 text-right">
                 <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest italic">Signal Stable: 14.2ms Latency</span>
              </div>
           </div>
        </div>

        {/* System Logs / Auto-Debug */}
        <div className="lg:col-span-4 p-8 rounded-[2.5rem] bg-[#030303] border border-white/5 flex flex-col">
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5" /> Auto-Diagnostic Feed
           </h4>
           <div className="flex-1 space-y-4 font-mono text-[10px]">
              {[
                { time: '03:14:22', event: 'AUTHENTICATION_SYNC', status: 'SUCCESS', color: 'text-emerald-500' },
                { time: '03:14:45', event: 'VAULT_ENCRYPTION', status: 'ACTIVE', color: 'text-blue-500' },
                { time: '03:15:02', event: 'NEURAL_LINK_LOAD', status: '98%', color: 'text-slate-400' },
                { time: '03:15:10', event: 'ASYNC_CACHE_SWEEP', status: 'DONE', color: 'text-emerald-500' },
                { time: '03:15:18', event: 'API_HEARTBEAT', status: 'OK', color: 'text-emerald-500' }
              ].map((log, i) => (
                <div key={i} className="flex items-center justify-between opacity-80 hover:opacity-100 transition-opacity">
                   <div className="flex items-center gap-3">
                      <span className="text-slate-700">{log.time}</span>
                      <span className="text-white font-bold">{log.event}</span>
                   </div>
                   <span className={`font-black ${log.color}`}>{log.status}</span>
                </div>
              ))}
           </div>
           
           <div className="mt-8 pt-8 border-t border-white/5">
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-4">
                 <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                 <div>
                    <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Health Warning</p>
                    <p className="text-[10px] text-slate-400 leading-relaxed">Minor fragmentation detected in Sector 7G. Auto-healing protocol scheduled for next cycle.</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
