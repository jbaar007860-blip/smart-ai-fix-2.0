import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center px-6">
          <div className="max-w-md w-full glass-card p-12 rounded-[3rem] border-rose-500/20 text-center space-y-8">
            <div className="w-20 h-20 bg-rose-500/10 rounded-[2rem] flex items-center justify-center mx-auto border border-rose-500/20">
              <AlertCircle className="w-10 h-10 text-rose-500" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white">Neural Link Severed</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                An unexpected anomaly occurred in the system core. Our engineers have been notified.
              </p>
            </div>

            {this.state.error && (
              <div className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl text-left overflow-hidden">
                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2">Error Signature</p>
                <code className="text-[10px] text-rose-400/70 break-all font-mono">
                  {this.state.error.message}
                </code>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-2 bg-white text-slate-900 px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Reboot System
              </button>
              <button 
                onClick={() => window.location.href = '/'}
                className="w-full flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all"
              >
                <Home className="w-4 h-4" />
                Return to Surface
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
