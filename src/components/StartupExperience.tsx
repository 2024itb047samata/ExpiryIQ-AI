import React, { useState, useEffect } from "react";
import { Terminal, Shield, Cpu, Sparkles, RefreshCw } from "lucide-react";

interface StartupExperienceProps {
  onComplete: () => void;
  playSound: (type: "success" | "bubble") => void;
}

const BOOT_LOGS = [
  "🔒 Establishing military-grade TLS telemetry connection...",
  "📡 Initializing distributed compliance ledger query...",
  "🗃️ Fetching portfolio active certification assets...",
  "🧬 Modeling Department exposure and threat weights...",
  "🌡️ Calculating Enterprise Risk Index (ERI) values...",
  "🧠 Engaging ExpiryIQ Generative AI Cognitive Strategic Core...",
  "🎯 Launching live operations predictive dashboard..."
];

export default function StartupExperience({ onComplete, playSound }: StartupExperienceProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    // Add logs progressively
    const logInterval = setInterval(() => {
      if (currentStep < BOOT_LOGS.length) {
        setLogs(prev => [...prev, BOOT_LOGS[currentStep]]);
        setCurrentStep(prev => prev + 1);
        playSound("bubble");
      }
    }, 350);

    // Increment progress bar smoothly
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 24);

    return () => {
      clearInterval(logInterval);
      clearInterval(progressInterval);
    };
  }, [currentStep, playSound]);

  useEffect(() => {
    if (progress === 100 && logs.length === BOOT_LOGS.length) {
      const delay = setTimeout(() => {
        playSound("success");
        onComplete();
      }, 400);
      return () => clearTimeout(delay);
    }
  }, [progress, logs, onComplete, playSound]);

  return (
    <div className="fixed inset-0 bg-[#040408] z-[9999] flex flex-col items-center justify-center font-mono select-none overflow-hidden p-6">
      {/* Immersive radial glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sky-500/10 via-indigo-500/5 to-transparent rounded-full blur-[100px] pointer-events-none" />
      
      <div className="w-full max-w-2xl glass-panel p-8 rounded-2xl relative border-white/10 shadow-2xl overflow-hidden flex flex-col gap-6">
        {/* Hologram scanning line */}
        <div className="absolute left-0 right-0 h-0.5 scanning-bar pointer-events-none" />

        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 animate-pulse">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-lg text-white tracking-tight font-sans">ExpiryIQ</span>
                <span className="bg-sky-500/15 text-sky-400 font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-sky-500/20 font-bold">Risk Engine</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">SECURE CLOUD BOOT PROTOCOL</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-sky-400 font-bold animate-pulse">
            <Terminal className="h-4 w-4" />
            <span>SECURE LINK</span>
          </div>
        </div>

        {/* Console Log Terminal */}
        <div className="bg-[#020204]/80 rounded-xl border border-white/5 p-5 min-h-[220px] max-h-[220px] overflow-y-auto space-y-2.5 text-xs text-slate-300">
          {logs.map((log, index) => (
            <div key={index} className="flex gap-2 items-start animate-fadeIn">
              <span className="text-sky-400 font-semibold shrink-0">[$]</span>
              <p className="leading-relaxed">{log}</p>
            </div>
          ))}
          {logs.length < BOOT_LOGS.length && (
            <div className="flex gap-2 items-center text-slate-500 animate-pulse">
              <span className="shrink-0 animate-spin"><RefreshCw className="h-3.5 w-3.5 text-indigo-400" /></span>
              <span>Running core analysis...</span>
            </div>
          )}
        </div>

        {/* Progress Metrics & Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-baseline font-mono text-xs">
            <span className="text-slate-400">ENGINE INGESTION PROGRESS</span>
            <span className="text-sky-400 font-bold text-sm">{progress}%</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
            <div 
              className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 h-full rounded-full transition-all duration-300 shadow-md"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Branding Footer */}
        <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-white/5 pt-4">
          <span className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
            Predictive Core: v2.8-stable
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-sky-400 animate-spin" />
            Enterprise Defense System
          </span>
        </div>
      </div>
    </div>
  );
}
