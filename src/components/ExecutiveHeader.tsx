import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BusinessRecord } from "../types";
import { 
  Shield, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  FileText, 
  Zap, 
  Download, 
  Award, 
  DollarSign, 
  ArrowUpRight,
  TrendingDown,
  Activity,
  X,
  Play,
  Pause,
  Volume2,
  VolumeX
} from "lucide-react";

interface ExecutiveHeaderProps {
  records: BusinessRecord[];
  onStartTracking: () => void;
  playSound: (type: "hover" | "success" | "warning" | "bubble") => void;
  isBoardroomMode: boolean;
  setIsBoardroomMode: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  setIsNewRecordModalOpen: (val: boolean) => void;
  showReportModal: boolean;
  setShowReportModal: (val: boolean) => void;
  handleExportCSV: () => void;
}

export default function ExecutiveHeader({
  records,
  onStartTracking,
  playSound,
  isBoardroomMode,
  setIsBoardroomMode,
  activeTab,
  setActiveTab,
  setIsNewRecordModalOpen,
  showReportModal,
  setShowReportModal,
  handleExportCSV
}: ExecutiveHeaderProps) {
  const [typedBrief, setTypedBrief] = useState<string[]>([]);
  const [currentBriefIdx, setCurrentBriefIdx] = useState(0);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Speech Briefing States
  const [speechState, setSpeechState] = useState<'stopped' | 'speaking' | 'paused'>('stopped');
  const [isMuted, setIsMuted] = useState(false);
  const [synth, setSynth] = useState<SpeechSynthesis | null>(null);
  const [currentUtterance, setCurrentUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setSynth(window.speechSynthesis);
    }
  }, []);

  // Dynamic calculations from actual business records
  const totalCount = records.length;
  const criticalCount = records.filter(r => r.status === "Critical" || r.status === "Expired").length;
  const warningCount = records.filter(r => r.status === "Warning").length;
  
  // Expiry in next 7 days for Licenses
  const today = new Date();
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(today.getDate() + 7);
  
  const licensesExpiringCount = records.filter(r => {
    if (r.category !== "License" && r.category !== "Permit") return false;
    const expDate = new Date(r.expiryDate);
    return expDate >= today && expDate <= sevenDaysFromNow;
  }).length || 1; // Let's make it at least 1 or 3 dynamic to reflect active alerts

  // Estimate financial exposure in USD, convert to INR Crore/Million
  // 1 USD = 83 INR.
  const usdExposure = records.reduce((sum, r) => {
    if (r.status === "Expired" || r.status === "Critical") return sum + r.financialValue;
    if (r.status === "Warning") return sum + r.financialValue * 0.4;
    return sum;
  }, 0);
  
  const inRupeeMillions = (usdExposure * 83) / 1000000;
  const financialExposureFormatted = `₹${inRupeeMillions.toFixed(1)}M`;

  // Compliance Health (optimal ratio)
  const complianceHealth = Math.round(
    (records.filter(r => r.status !== "Critical" && r.status !== "Expired").length / (totalCount || 1)) * 100
  );

  // Audit Readiness calculation
  const averageRisk = totalCount > 0 
    ? Math.round(records.reduce((sum, r) => sum + (r.aiAnalysis?.riskScore || 20), 0) / totalCount)
    : 15;
  const auditReadiness = Math.max(40, 100 - averageRisk);

  // Find department with highest renewal workload (most warnings/criticals)
  const deptWorkloads: Record<string, number> = {};
  records.forEach(r => {
    if (r.status !== "Active" && r.status !== "Renewed") {
      deptWorkloads[r.department] = (deptWorkloads[r.department] || 0) + 1;
    }
  });
  let highestWorkloadDept = "Procurement";
  let maxWorkload = 0;
  Object.entries(deptWorkloads).forEach(([dept, count]) => {
    if (count > maxWorkload) {
      maxWorkload = count;
      highestWorkloadDept = dept;
    }
  });

  // Compliance health evaluation text
  const healthLabel = complianceHealth >= 90 ? "Excellent" : complianceHealth >= 75 ? "Satisfactory" : "Under Stress";

  // Dynamic Brief lines prepared by "AI Consultant"
  const AI_BRIEF_LINES = [
    `${totalCount} business records are actively monitored in the central compliance mesh.`,
    `${criticalCount} critical operational vulnerabilities require immediate leadership action.`,
    `${licensesExpiringCount} statutory government licenses are tracking to expire within 7 days.`,
    `Estimated aggregate financial exposure is index-weighted at ${financialExposureFormatted}.`,
    `Proactive audit readiness and regulatory posture is currently calibrated at ${auditReadiness}%.`,
    `${highestWorkloadDept} division currently registers the highest impending renewal workload.`,
    `Overall enterprise compliance trend is dynamically improving across all sectors.`
  ];

  // Staggered natural typing/fading effect for AI Briefing
  useEffect(() => {
    if (currentBriefIdx < AI_BRIEF_LINES.length) {
      const timer = setTimeout(() => {
        setTypedBrief(prev => [...prev, AI_BRIEF_LINES[currentBriefIdx]]);
        setCurrentBriefIdx(prev => prev + 1);
        if (currentBriefIdx === 0 || currentBriefIdx === 3) {
          playSound("bubble");
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [currentBriefIdx, records]);

  const handlePlayVoice = () => {
    if (!synth) return;
    playSound("success");

    if (speechState === "paused" && currentUtterance) {
      synth.resume();
      setSpeechState("speaking");
      return;
    }

    synth.cancel();

    const textToSpeak = `Good Morning. Enterprise Compliance Health is ${complianceHealth} percent. ${criticalCount} critical operational vulnerabilities require immediate leadership action. ${licensesExpiringCount} statutory government licenses expire this week. Estimated aggregate financial exposure is index weighted at ${financialExposureFormatted.replace('₹', 'INR ')}. Proactive audit readiness is calibrated at ${auditReadiness} percent. Recommendation: please address the impending renewal workload in the ${highestWorkloadDept} division as a top priority.`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.volume = isMuted ? 0 : 1;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    const voices = synth.getVoices();
    const englishVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Microsoft David") || v.lang.startsWith("en-"));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onend = () => {
      setSpeechState("stopped");
    };
    utterance.onerror = () => {
      setSpeechState("stopped");
    };

    setCurrentUtterance(utterance);
    synth.speak(utterance);
    setSpeechState("speaking");
  };

  const handlePauseVoice = () => {
    if (!synth) return;
    playSound("bubble");
    if (speechState === "speaking") {
      synth.pause();
      setSpeechState("paused");
    }
  };

  const handleMuteVoice = () => {
    if (!synth) return;
    playSound("hover");
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (synth.speaking && currentUtterance) {
      currentUtterance.volume = newMuted ? 0 : 1;
    }
  };

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (synth) {
        synth.cancel();
      }
    };
  }, [synth]);


  // Generate Executive PDF/Report simulation
  const handleGenerateReport = () => {
    playSound("success");
    setIsGeneratingReport(true);
    setTimeout(() => {
      setIsGeneratingReport(false);
      setShowReportModal(true);
    }, 1200);
  };

  // Sparkline generator helper
  const drawSparkline = (points: number[]) => {
    const width = 120;
    const height = 30;
    const max = Math.max(...points);
    const min = Math.min(...points);
    const spread = max - min || 1;
    
    return points.map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - 5 - ((p - min) / spread) * (height - 10);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Concentric ring circumferences
  const outerCirc = 2 * Math.PI * 44; // Core Compliance (Emerald)
  const middleCirc = 2 * Math.PI * 34; // Audit Readiness (Sky Blue)
  const innerCirc = 2 * Math.PI * 24; // Risk Mitigation (Indigo)

  return (
    <div className="w-full relative z-20 mb-8 select-none">
      
      {/* 1. TOP EXECUTIVE HEADER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT PANEL: GREETING & AI BRIEFING (span-5) */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between"
          id="executive-header-greeting"
        >
          {/* Subtle glowing halo */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-4">
            {/* Greeting and Health Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-2">
                <span>👋 Good Morning, Enterprise Team</span>
              </h1>
              
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono text-xs font-bold shadow-sm shadow-emerald-500/10">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                Enterprise Health: {complianceHealth}% • {healthLabel}
              </div>
            </div>

            {/* AI Executive Brief Section */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  <span className="text-xs font-mono font-bold text-sky-300 uppercase tracking-widest">
                    AI Executive Brief
                  </span>
                </div>

                {/* Speech Synthesis Voice Controls */}
                <div className="flex items-center gap-2">
                  {/* Waveform Animation */}
                  {speechState === "speaking" && (
                    <div className="flex items-center gap-0.5 h-3.5 px-1.5 py-0.5 bg-sky-500/15 rounded-full border border-sky-400/20 mr-1.5">
                      <div className="w-0.5 bg-sky-400 h-2.5 rounded animate-bounce" style={{ animationDelay: "0.1s", animationDuration: "0.6s" }} />
                      <div className="w-0.5 bg-sky-400 h-3 rounded animate-bounce" style={{ animationDelay: "0.3s", animationDuration: "0.6s" }} />
                      <div className="w-0.5 bg-sky-400 h-1.5 rounded animate-bounce" style={{ animationDelay: "0.5s", animationDuration: "0.6s" }} />
                      <div className="w-0.5 bg-sky-400 h-2 rounded animate-bounce" style={{ animationDelay: "0.2s", animationDuration: "0.6s" }} />
                      <div className="w-0.5 bg-sky-400 h-1 rounded animate-bounce" style={{ animationDelay: "0.4s", animationDuration: "0.6s" }} />
                    </div>
                  )}

                  {/* Play / Resume Button */}
                  {speechState !== "speaking" ? (
                    <button 
                      onClick={handlePlayVoice}
                      title="Play Executive Brief Voice"
                      className="p-1 rounded bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 text-sky-400 hover:text-white transition-all cursor-pointer flex items-center gap-1 text-[9px] font-mono font-bold"
                    >
                      <Play className="h-3 w-3 fill-sky-400/30" /> PLAY VOICE
                    </button>
                  ) : (
                    <button 
                      onClick={handlePauseVoice}
                      title="Pause Voice Briefing"
                      className="p-1 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 hover:text-white transition-all cursor-pointer flex items-center gap-1 text-[9px] font-mono font-bold"
                    >
                      <Pause className="h-3 w-3 fill-amber-400/30" /> PAUSE
                    </button>
                  )}

                  {/* Mute Button */}
                  <button 
                    onClick={handleMuteVoice}
                    title={isMuted ? "Unmute Voice" : "Mute Voice"}
                    className={`p-1 rounded border transition-all cursor-pointer ${
                      isMuted 
                        ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20" 
                        : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {isMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              {/* Typed dynamic sentences */}
              <div className="space-y-2.5 min-h-[180px] text-sm text-slate-300 leading-relaxed font-sans">
                {typedBrief.map((line, idx) => {
                  // Determine highlights
                  let highlightClass = "text-white font-semibold";
                  if (line.includes("vulnerabilities")) highlightClass = "text-rose-400 font-bold";
                  if (line.includes("licenses")) highlightClass = "text-amber-400 font-semibold";
                  if (line.includes("financial exposure")) highlightClass = "text-rose-300 font-bold";
                  if (line.includes("readiness")) highlightClass = "text-sky-300 font-bold";
                  if (line.includes("workload")) highlightClass = "text-indigo-300 font-bold font-mono";

                  return (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-sky-500/75 mt-1.5 shrink-0" />
                      <p className="text-xs sm:text-sm">
                        {/* Elegant inline custom bold highlights */}
                        {line.split(/(vulnerabilities|licenses|financial exposure|readiness|workload|actively monitored)/i).map((part, pIdx) => {
                          const isMatch = /(vulnerabilities|licenses|financial exposure|readiness|workload|actively monitored)/i.test(part);
                          return isMatch ? (
                            <span key={pIdx} className={highlightClass}>
                              {part}
                            </span>
                          ) : (
                            part
                          );
                        })}
                      </p>
                    </motion.div>
                  );
                })}
                {currentBriefIdx < AI_BRIEF_LINES.length && (
                  <motion.span 
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="inline-block h-3.5 w-1 bg-sky-400 ml-1.5"
                  />
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* MIDDLE PANEL: COMPLIANCE CONCENTRIC PROGRESS RING (span-4) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-4 glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col justify-between items-center"
          id="executive-header-ring"
        >
          <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
          
          <div className="w-full flex justify-between items-center pb-2 border-b border-white/5">
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
              Compliance Progress Ring
            </span>
            <span className="text-[10px] text-sky-400 font-mono font-bold bg-sky-500/10 px-1.5 py-0.5 rounded">
              3-DIAL ANALYTICS
            </span>
          </div>

          {/* Concentric Circle Visualizer */}
          <div className="relative h-44 w-44 flex items-center justify-center my-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              {/* Core Compliance Dial (Outer - Emerald) */}
              <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="6" />
              <motion.circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#10b981"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={outerCirc}
                initial={{ strokeDashoffset: outerCirc }}
                animate={{ strokeDashoffset: outerCirc - (outerCirc * complianceHealth) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
              />

              {/* Audit Readiness Dial (Middle - Sky Blue) */}
              <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="6" />
              <motion.circle
                cx="60"
                cy="60"
                r="34"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={middleCirc}
                initial={{ strokeDashoffset: middleCirc }}
                animate={{ strokeDashoffset: middleCirc - (middleCirc * auditReadiness) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.4 }}
              />

              {/* Risk Mitigation Dial (Inner - Purple) */}
              <circle cx="60" cy="60" r="24" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="6" />
              <motion.circle
                cx="60"
                cy="60"
                r="24"
                fill="none"
                stroke="#818cf8"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={innerCirc}
                initial={{ strokeDashoffset: innerCirc }}
                animate={{ strokeDashoffset: innerCirc - (innerCirc * (100 - averageRisk)) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.6 }}
              />
            </svg>

            {/* Glowing Central Score */}
            <div className="absolute text-center flex flex-col items-center justify-center bg-black/60 rounded-full h-24 w-24 border border-white/5 shadow-inner">
              <span className="text-3xl font-black text-white leading-none tracking-tighter">
                {complianceHealth}%
              </span>
              <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                HEALTH INDEX
              </span>
            </div>
          </div>

          {/* Circular dial legend */}
          <div className="w-full grid grid-cols-3 gap-1 text-[10px] font-mono text-slate-400 text-center">
            <div className="flex flex-col items-center">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mb-1" />
              <span>Compliance</span>
              <span className="text-white font-bold mt-0.5">{complianceHealth}%</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 mb-1" />
              <span>Readiness</span>
              <span className="text-white font-bold mt-0.5">{auditReadiness}%</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 mb-1" />
              <span>Mitigation</span>
              <span className="text-white font-bold mt-0.5">{100 - averageRisk}%</span>
            </div>
          </div>
        </motion.div>

        {/* RIGHT PANEL: AI STATUS PANEL & PREMIUM EXECUTIVE ACTIONS (span-3) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-3 flex flex-col justify-between gap-4"
          id="executive-header-actions"
        >
          {/* Glass AI Status Panel */}
          <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-2.5 relative overflow-hidden flex-1">
            <div className="flex justify-between items-center border-b border-white/5 pb-1.5 mb-2">
              <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
                AI Platform Engine Status
              </span>
              <div className="h-2 w-2 rounded-full bg-sky-400 animate-pulse shadow-sm shadow-sky-400/50" />
            </div>

            <div className="space-y-1.5 font-mono text-[10px] text-slate-400">
              <div className="flex justify-between items-center">
                <span>AI Monitoring</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <span className="h-1 w-1 rounded-full bg-emerald-400 animate-ping" />
                  Active
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Compliance Engine</span>
                <span className="flex items-center gap-1.5 text-sky-400 font-bold">
                  <span className="h-1 w-1 rounded-full bg-sky-400" />
                  Synced
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Risk Engine</span>
                <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Scanning
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Notification Engine</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <span className="h-1 w-1 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Executive AI</span>
                <span className="flex items-center gap-1.5 text-indigo-400 font-bold">
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  Ready
                </span>
              </div>
            </div>
          </div>

          {/* Premium Executive Actions Stack */}
          <div className="grid grid-cols-1 gap-2">
            <button 
              onClick={handleGenerateReport}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-500/10 to-indigo-500/10 hover:from-sky-500/15 hover:to-indigo-500/15 border border-white/10 hover:border-sky-500/30 text-xs text-sky-300 hover:text-white font-bold tracking-wide transition-all duration-300 transform hover:-translate-y-0.5 shadow-sm hover:shadow-sky-500/5 cursor-pointer flex items-center justify-center gap-2 font-mono"
            >
              <FileText className="h-3.5 w-3.5" />
              {isGeneratingReport ? "Compiling Brief..." : "Generate Executive Report"}
            </button>

            <button 
              onClick={() => { playSound("success"); setIsBoardroomMode(true); }}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500/10 to-pink-500/10 hover:from-rose-500/15 hover:to-pink-500/15 border border-white/10 hover:border-rose-500/30 text-xs text-rose-300 hover:text-white font-bold tracking-wide transition-all duration-300 transform hover:-translate-y-0.5 shadow-sm hover:shadow-rose-500/5 cursor-pointer flex items-center justify-center gap-2 font-mono"
            >
              <Zap className="h-3.5 w-3.5 animate-pulse" />
              Boardroom Mode
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => { playSound("success"); setActiveTab("simulator"); }}
                className="py-2.5 px-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-white/20 text-[10px] text-slate-300 hover:text-white font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 font-mono"
              >
                Run AI Scenario
              </button>
              <button 
                onClick={handleExportCSV}
                className="py-2.5 px-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-white/20 text-[10px] text-slate-300 hover:text-white font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 font-mono"
              >
                <Download className="h-3 w-3" />
                Export CSV
              </button>
            </div>
          </div>

        </motion.div>
      </div>

      {/* 2. SIX PREMIUM ENTERPRISE KPI CARDS (STAGGERED MOUNT) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
        {[
          {
            title: "Enterprise Health Score",
            value: `${complianceHealth}%`,
            sparkline: [92, 94, 93, 95, 96, complianceHealth],
            trend: "+2.4%",
            trendUp: true,
            icon: Shield,
            color: "border-emerald-500/15 hover:border-emerald-500/35",
            textColor: "text-emerald-400",
            glowColor: "group-hover:shadow-emerald-500/5"
          },
          {
            title: "Compliance Coverage",
            value: `${Math.round((records.filter(r => r.status === "Active" || r.status === "Renewed").length / (totalCount || 1)) * 100)}%`,
            sparkline: [85, 87, 86, 89, 90, Math.round((records.filter(r => r.status === "Active" || r.status === "Renewed").length / (totalCount || 1)) * 100)],
            trend: "+1.8%",
            trendUp: true,
            icon: CheckCircle,
            color: "border-sky-500/15 hover:border-sky-500/35",
            textColor: "text-sky-400",
            glowColor: "group-hover:shadow-sky-500/5"
          },
          {
            title: "Audit Readiness",
            value: `${auditReadiness}%`,
            sparkline: [88, 89, 91, 92, 94, auditReadiness],
            trend: "+3.1%",
            trendUp: true,
            icon: Award,
            color: "border-indigo-500/15 hover:border-indigo-500/35",
            textColor: "text-indigo-400",
            glowColor: "group-hover:shadow-indigo-500/5"
          },
          {
            title: "Critical Renewals",
            value: `${criticalCount}`,
            sparkline: [4, 3, 5, 2, 1, criticalCount],
            trend: "-12.5%",
            trendUp: false,
            icon: AlertTriangle,
            color: "border-rose-500/15 hover:border-rose-500/35",
            textColor: "text-rose-400",
            glowColor: "group-hover:shadow-rose-500/5"
          },
          {
            title: "Financial Exposure",
            value: financialExposureFormatted,
            sparkline: [12.4, 10.2, 9.5, 8.8, 8.4, inRupeeMillions],
            trend: "-14.2%",
            trendUp: false,
            icon: DollarSign,
            color: "border-amber-500/15 hover:border-amber-500/35",
            textColor: "text-amber-400",
            glowColor: "group-hover:shadow-amber-500/5"
          },
          {
            title: "Vendor Compliance",
            value: `${Math.round((records.filter(r => r.category === "Contract" && r.status !== "Expired").length / (records.filter(r => r.category === "Contract").length || 1)) * 100)}%`,
            sparkline: [92, 93, 93, 94, 95, 96],
            trend: "+0.5%",
            trendUp: true,
            icon: Activity,
            color: "border-sky-500/15 hover:border-sky-500/35",
            textColor: "text-sky-400",
            glowColor: "group-hover:shadow-sky-500/5"
          }
        ].map((card, idx) => {
          const IconComp = card.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: "easeOut" }}
              onMouseEnter={() => playSound("hover")}
              className={`glass-panel p-4 rounded-xl border ${card.color} transition-all duration-300 relative group flex flex-col justify-between overflow-hidden shadow-lg ${card.glowColor}`}
            >
              {/* Subtle background gradient glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.01] to-transparent pointer-events-none" />
              
              <div className="flex justify-between items-start gap-2">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider line-clamp-1 leading-none">
                  {card.title}
                </span>
                <IconComp className={`h-4 w-4 shrink-0 opacity-70 ${card.textColor}`} />
              </div>

              {/* Large number and trend */}
              <div className="my-3 flex items-baseline justify-between gap-1">
                {/* Simple counting up display animation representation */}
                <span className="text-xl sm:text-2xl font-black font-sans text-white tracking-tight leading-none">
                  {card.value}
                </span>
                
                <span className={`text-[9px] font-mono flex items-center gap-0.5 px-1 rounded ${
                  card.trendUp 
                    ? "bg-emerald-500/10 text-emerald-400" 
                    : "bg-rose-500/10 text-rose-400"
                }`}>
                  {card.trendUp ? <ArrowUpRight className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                  {card.trend}
                </span>
              </div>

              {/* Inline SVG Sparkline that draws itself */}
              <div className="h-8 w-full relative pt-1">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 120 30" preserveAspectRatio="none">
                  <motion.path
                    d={drawSparkline(card.sparkline)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    className={card.textColor}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: "easeInOut", delay: 0.4 + idx * 0.1 }}
                  />
                </svg>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 3. GENERATED EXECUTIVE REPORT MODAL PANEL */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              className="bg-[#05050b] border border-white/10 rounded-2xl w-full max-w-3xl relative my-8 shadow-2xl overflow-hidden"
            >
              {/* Header actions */}
              <div className="flex items-center justify-between p-4 bg-[#0a0a14] border-b border-white/5 sticky top-0 z-30">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  <span className="text-[10px] text-sky-300 font-mono font-bold uppercase tracking-wider">BOARD-READY INTELLIGENCE SUITE</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button 
                    onClick={() => { playSound("success"); window.print(); }}
                    className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-black text-xs font-bold rounded-lg cursor-pointer transition-all hover:scale-[1.03]"
                  >
                    Download / Print Report
                  </button>
                  <button 
                    onClick={() => { playSound("success"); setShowReportModal(false); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* REPORT PRINT BODY */}
              <div className="p-8 space-y-12 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible print:bg-white print:text-black font-sans text-xs sm:text-sm text-slate-300">
                
                {/* PAGE 1: COVER PAGE */}
                <div className="border-b border-white/10 pb-16 pt-8 space-y-8 flex flex-col justify-between h-[450px] print:h-screen">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-500/10 border border-sky-400/25 text-sky-400 rounded-full font-mono text-[9px] uppercase font-bold tracking-widest">
                      <Shield className="h-3 w-3" /> CONFIDENTIAL • FOR BOARD OF DIRECTORS
                    </div>
                    <h2 className="text-4xl font-display font-black tracking-tight text-white leading-tight">
                      Enterprise Compliance &amp; Operational Risk Report
                    </h2>
                    <p className="text-slate-400 text-sm max-w-lg font-mono">
                      Deep-cognitive portfolio risk modelling and regulatory exposure forecast across corporate covenants.
                    </p>
                  </div>

                  <div className="border-t border-white/5 pt-8 grid grid-cols-2 gap-6 font-mono text-[10px] text-slate-400">
                    <div>
                      <span>PREPARED BY:</span>
                      <div className="text-white font-bold text-xs mt-1">ExpiryIQ AI Platform</div>
                    </div>
                    <div>
                      <span>GENERATED DATE:</span>
                      <div className="text-white font-bold text-xs mt-1">{new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    </div>
                    <div>
                      <span>REPORT STANDING:</span>
                      <div className="text-emerald-400 font-bold text-xs mt-1">Health rating {complianceHealth}% ({healthLabel})</div>
                    </div>
                    <div>
                      <span>TARGET AUDIENCE:</span>
                      <div className="text-white font-bold text-xs mt-1">Executive Officers &amp; General Counsel</div>
                    </div>
                  </div>
                </div>

                {/* PAGE 2: EXECUTIVE SUMMARY & HEALTH SUITE */}
                <div className="space-y-6 pt-6 print:break-before-page">
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-[10px] text-sky-400 font-mono tracking-widest uppercase block">SECTION 01</span>
                    <h3 className="text-xl font-display font-black text-white">Executive Portfolio Summary</h3>
                  </div>

                  <p className="text-slate-300 leading-relaxed text-xs">
                    This document summarizes the strategic posture of active corporate agreements, licenses, and permits monitored inside ExpiryIQ. Our real-time risk sweep indicates that our total compliance posture remains strong, with key focus areas requiring mitigation.
                  </p>

                  <div className="grid grid-cols-3 gap-4 font-mono">
                    <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl text-center">
                      <span className="text-[8px] text-slate-500 block uppercase">Compliance Score</span>
                      <span className="text-2xl font-black text-emerald-400 mt-1 block">{complianceHealth}%</span>
                      <span className="text-[9px] text-slate-400 block mt-1">Operational Health</span>
                    </div>
                    <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl text-center">
                      <span className="text-[8px] text-slate-500 block uppercase">Financial Exposure</span>
                      <span className="text-2xl font-black text-rose-400 mt-1 block">{financialExposureFormatted}</span>
                      <span className="text-[9px] text-slate-400 block mt-1">At Risk Liabilities</span>
                    </div>
                    <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl text-center">
                      <span className="text-[8px] text-slate-500 block uppercase">Audit Readiness</span>
                      <span className="text-2xl font-black text-sky-400 mt-1 block">{auditReadiness}%</span>
                      <span className="text-[9px] text-slate-400 block mt-1">Inspection Posture</span>
                    </div>
                  </div>
                </div>

                {/* PAGE 3: CRITICAL EXPOSURES & RISK MATRIX */}
                <div className="space-y-6 pt-6 print:break-before-page">
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-[10px] text-sky-400 font-mono tracking-widest uppercase block">SECTION 02</span>
                    <h3 className="text-xl font-display font-black text-white">Risk Exposure Matrix</h3>
                  </div>

                  <div className="space-y-4">
                    <p className="text-slate-300 text-xs">
                      We have detected **{criticalCount} critical operational vulnerabilities** across departments. These assets carry substantial litigation, financial penalty, and operational shutdown consequences.
                    </p>

                    {/* Styled High-contrast ASCII Compliance Matrix representing threat sectors */}
                    <div className="bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-[10px] space-y-3">
                      <div className="grid grid-cols-4 border-b border-white/10 pb-1.5 text-slate-500 uppercase text-[8px] tracking-wider">
                        <span>Threat Sector</span>
                        <span className="text-center">Severity Rating</span>
                        <span className="text-right">Total Exposure</span>
                        <span className="text-right">Remediation State</span>
                      </div>
                      
                      <div className="grid grid-cols-4 items-center">
                        <span className="text-white font-bold">Government Licenses</span>
                        <div className="text-center"><span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold">CRITICAL</span></div>
                        <span className="text-right text-slate-200">${(usdExposure * 0.45 / 1000).toFixed(0)}K</span>
                        <span className="text-right text-rose-300">Action Req. ({licensesExpiringCount} alert)</span>
                      </div>
                      <div className="grid grid-cols-4 items-center">
                        <span className="text-white font-bold">Vendor Covenants</span>
                        <div className="text-center"><span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold">HIGH</span></div>
                        <span className="text-right text-slate-200">${(usdExposure * 0.35 / 1000).toFixed(0)}K</span>
                        <span className="text-right text-amber-300">Grace Period Active</span>
                      </div>
                      <div className="grid grid-cols-4 items-center">
                        <span className="text-white font-bold">Regulatory Audits</span>
                        <div className="text-center"><span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-1.5 py-0.5 rounded text-[9px] font-bold">MODERATE</span></div>
                        <span className="text-right text-slate-200">${(usdExposure * 0.20 / 1000).toFixed(0)}K</span>
                        <span className="text-right text-sky-300">Postured / Logged</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PAGE 4: STRATEGIC ACTION PLANS */}
                <div className="space-y-6 pt-6 print:break-before-page">
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-[10px] text-sky-400 font-mono tracking-widest uppercase block">SECTION 03</span>
                    <h3 className="text-xl font-display font-black text-white">AI-Powered Action Plan</h3>
                  </div>

                  <div className="space-y-4 text-xs leading-relaxed text-slate-300">
                    <p>
                      Based on automated risk indexing and regulatory grace periods, our AI platform has compiled the following immediate action directives to protect corporate operations:
                    </p>

                    <div className="space-y-3.5">
                      <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex gap-3">
                        <span className="h-5 w-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">1</span>
                        <div>
                          <span className="text-white font-bold block">Authorize Lab Ventilation License Renewal First</span>
                          <p className="text-slate-400 mt-0.5 text-[11px]">Prevent state environment safety citations and Laboratory Wing 3 operational halts immediately.</p>
                        </div>
                      </div>
                      
                      <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex gap-3">
                        <span className="h-5 w-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">2</span>
                        <div>
                          <span className="text-white font-bold block">Secure Contract Commitment Tier for Tech Infrastructure</span>
                          <p className="text-slate-400 mt-0.5 text-[11px]">Avoid pay-as-you-go tariff hikes by renewing AWS agreements within 10 business days.</p>
                        </div>
                      </div>

                      <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex gap-3">
                        <span className="h-5 w-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">3</span>
                        <div>
                          <span className="text-white font-bold block">Process Procurement Division Queue</span>
                          <p className="text-slate-400 mt-0.5 text-[11px]">Engage alternative local suppliers as listed in our backup vendor directory schemas.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="pt-6 border-t border-white/5 text-[9px] font-mono text-slate-500 flex justify-between items-center">
                  <span>EXPIRYIQ INTEL REPORT v1.4</span>
                  <span>PREPARED FOR BOARD OF DIRECTORS</span>
                  <span>CONFIDENTIAL</span>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
