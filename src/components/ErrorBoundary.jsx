import React from 'react';
import { AlertTriangle, RefreshCw, Terminal, Layers, HelpCircle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null, showFixes: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ error, info });
    console.error('[DEV-DIAG] Captured UI Render Error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, info: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const errorMsg = this.state.error ? this.state.error.toString() : 'Unknown UI Exception';
      const stackTrace = this.state.info ? this.state.info.componentStack : 'No component stack available.';
      
      return (
        <div className="min-h-screen w-screen flex items-center justify-center bg-slate-950 p-6 font-outfit relative overflow-hidden select-none">
          {/* Neon mesh backing */}
          <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-rose-500/10 rounded-full blur-[120px]" />
          
          <div className="max-w-3xl w-full bg-slate-900/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden relative z-10 flex flex-col p-8 md:p-10 animate-fade-in animate-duration-500">
            {/* Header / Brand */}
            <div className="flex items-center gap-3.5 border-b border-white/5 pb-6 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-500/10 text-rose-400">
                <AlertTriangle size={24} className="animate-pulse" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-rose-400 tracking-[0.25em] uppercase px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20">
                    ERR-500: RENDERING_FAILURE
                  </span>
                </div>
                <h1 className="text-white font-black text-2xl tracking-tight mt-1">
                  Darshnam AI Dev-Portal
                </h1>
              </div>
            </div>

            {/* Error Message */}
            <div className="bg-slate-950/70 border border-white/5 rounded-2xl p-5 mb-6">
              <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1.5 flex items-center gap-1.5">
                <Terminal size={10} className="text-rose-400" />
                <span>Exception Signature</span>
              </div>
              <p className="text-rose-300 font-mono font-bold text-sm select-text break-all">
                {errorMsg}
              </p>
            </div>

            {/* Stack trace collapse */}
            <div className="flex-1 min-h-0 flex flex-col mb-6 bg-slate-950/40 border border-white/5 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/80 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Layers size={14} className="text-indigo-400" />
                  <span className="text-[11px] font-black text-indigo-300 tracking-widest uppercase">
                    Component Call Stack Trace
                  </span>
                </div>
                <span className="text-[9px] font-mono text-slate-500">React Core V18</span>
              </div>
              <pre className="flex-1 text-[11px] font-mono text-slate-300 p-5 overflow-auto select-text sacred-scrollbar max-h-[180px] bg-slate-950/80 leading-relaxed">
                {stackTrace}
              </pre>
            </div>

            {/* Troubleshooting tips section */}
            <div className="mb-8">
              <button 
                onClick={() => this.setState(prev => ({ showFixes: !prev.showFixes }))}
                type="button"
                className="w-full flex items-center justify-between p-4 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/20 text-indigo-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <HelpCircle size={14} />
                  <span>How to fix for Developers</span>
                </div>
                <span>{this.state.showFixes ? '▲' : '▼'}</span>
              </button>

              {this.state.showFixes && (
                <div className="mt-3 p-5 rounded-xl border border-white/5 bg-slate-950/50 flex flex-col gap-3 font-outfit animate-fade-in-up">
                  <div className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                    <p className="text-[12px] font-bold text-slate-300 leading-normal">
                      <strong>Check State Mutability:</strong> Ensure you are not mutating state variables directly (e.g. using <code className="bg-slate-900 px-1 py-0.5 rounded font-mono text-pink-400">state.value = x</code>). Always use state hooks/methods.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                    <p className="text-[12px] font-bold text-slate-300 leading-normal">
                      <strong>Verify Prop Validation:</strong> Check if a parent component is passing expected values. Leaflet layers (like Marker, Popup) require a valid parent <code className="bg-slate-900 px-1 py-0.5 rounded font-mono text-indigo-400">&lt;MapContainer&gt;</code> component.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                    <p className="text-[12px] font-bold text-slate-300 leading-normal">
                      <strong>Look up logs:</strong> Check the terminal running your dev/prod build or browser console logs for the file name and line number details.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button 
                onClick={this.handleReset}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-black text-xs uppercase tracking-widest py-4 rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw size={14} />
                <span>Hot Reload & Retry App</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
