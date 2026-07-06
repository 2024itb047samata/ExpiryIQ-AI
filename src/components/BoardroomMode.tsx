import React, { useState } from "react";
import { BusinessRecord } from "../types";
import { Shield, Sparkles, AlertTriangle, ArrowRight, ArrowLeft, TrendingUp, CheckCircle, Award, DollarSign, X } from "lucide-react";

interface BoardroomModeProps {
  records: BusinessRecord[];
  onClose: () => void;
  playSound: (type: "hover" | "success" | "warning" | "bubble") => void;
}

export default function BoardroomMode({ records, onClose, playSound }: BoardroomModeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Compute metrics
  const totalCount = records.length;
  const criticalCount = records.filter(r => r.status === "Critical" || r.status === "Expired").length;
  const warningCount = records.filter(r => r.status === "Warning").length;
  const compliantCount = totalCount - criticalCount - warningCount;
  
  const totalExposure = records.reduce((sum, r) => {
    if (r.status === "Expired" || r.status === "Critical") return sum + r.financialValue;
    if (r.status === "Warning") return sum + r.financialValue * 0.5;
    return sum + r.financialValue * 0.1;
  }, 0);

  const complianceRatio = Math.round((compliantCount / (totalCount || 1)) * 100);

  // Slides configuration
  const TOTAL_SLIDES = 3;

  const handleNext = () => {
    playSound("bubble");
    setCurrentSlide(prev => (prev + 1) % TOTAL_SLIDES);
  };

  const handlePrev = () => {
    playSound("bubble");
    setCurrentSlide(prev => (prev - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  };

  return (
    <div className="fixed inset-0 bg-[#040408] text-white z-50 flex flex-col p-6 sm:p-12 overflow-y-auto font-sans animate-fadeIn">
      {/* Background glow animations */}
      <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-rose-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header Boardroom navigation bar */}
      <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8 relative z-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-indigo-400 tracking-widest uppercase">BOARDROOM CONFERENCE DEPLOYED</span>
            <h2 className="font-display font-bold text-lg text-white">ExpiryIQ Executive Briefing</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-slate-500 hidden sm:inline">
            SLIDE {currentSlide + 1} OF {TOTAL_SLIDES}
          </span>
          <button
            onClick={() => { playSound("success"); onClose(); }}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <X className="h-4 w-4" /> Exit Boardroom Mode
          </button>
        </div>
      </div>

      {/* Slide body area */}
      <div className="flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full relative z-10 py-4 sm:py-8">
        
        {/* SLIDE 1: General Executive overview and high KPIs */}
        {currentSlide === 0 && (
          <div className="space-y-10 animate-fadeIn">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-sky-500/10 border border-sky-400/20 text-sky-400 text-xs font-mono rounded-full uppercase tracking-widest">
                <Sparkles className="h-3.5 w-3.5" /> High-Level Executive Summary
              </span>
              <h1 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl text-white tracking-tight leading-[1.1]">
                Compliance Health &amp; <span className="bg-gradient-to-r from-sky-400 to-indigo-400 text-transparent bg-clip-text">Liability Exposure Portfolio</span>
              </h1>
              <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-3xl">
                An active overview of regulatory compliance covenants, supplier warranty dependencies, and critical license statuses across core corporate divisions.
              </p>
            </div>

            {/* Giant KPIs grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-[#090911]/60 border border-white/5 rounded-2xl p-6 shadow-xl">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider block uppercase">compliance rating</span>
                <span className="text-4xl sm:text-5xl font-bold font-mono text-emerald-400 block mt-2">{complianceRatio}%</span>
                <p className="text-xs text-slate-500 mt-2">Active registers in optimal standing</p>
              </div>

              <div className="bg-[#090911]/60 border border-white/5 rounded-2xl p-6 shadow-xl">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider block uppercase">exposure weighted risk</span>
                <span className="text-4xl sm:text-5xl font-bold font-mono text-rose-400 block mt-2">${(totalExposure / 1000000).toFixed(2)}M</span>
                <p className="text-xs text-rose-300/60 mt-2">Active liability exposed to lapses</p>
              </div>

              <div className="bg-[#090911]/60 border border-white/5 rounded-2xl p-6 shadow-xl">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider block uppercase">monitored corporate assets</span>
                <span className="text-4xl sm:text-5xl font-bold font-mono text-indigo-400 block mt-2">{totalCount} Registers</span>
                <p className="text-xs text-slate-500 mt-2">Spanning Legal, Facilities, IT, and HR</p>
              </div>
            </div>

            {/* Generated description briefing in high-fidelity serif-style typography */}
            <div className="border-l-2 border-indigo-500 pl-6 text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl italic">
              "ExpiryIQ compliance modeling currently indexes {totalCount} corporate operational pipelines. Today's audit maps {criticalCount} high-risk breaches representing critical exposures. Early remediation triggers suggest immediate administrative extensions for Bio-Lab filter certifications and AWS compute contracts to prevent severe production freezes and regulatory penalty assessments."
            </div>
          </div>
        )}

        {/* SLIDE 2: Focus on Critical Exposures timeline & playbooks */}
        {currentSlide === 1 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-rose-500/10 border border-rose-400/20 text-rose-400 text-xs font-mono rounded-full uppercase tracking-widest">
                <AlertTriangle className="h-3.5 w-3.5 animate-pulse" /> Strategic Action &amp; Exposure Playbooks
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">
                Critical Exposures Requiring <span className="text-rose-400">Immediate Action</span>
              </h2>
              <p className="text-slate-400 text-sm sm:text-base">
                A prioritized overview of active lapses and upcoming expiration triggers requiring immediate executive authorization.
              </p>
            </div>

            {/* Timelines of critical records */}
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
              {records.filter(r => r.status === "Critical" || r.status === "Expired").map(record => (
                <div 
                  key={record.id}
                  className="bg-[#0c0c16]/80 border border-rose-500/20 rounded-2xl p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-rose-400 uppercase bg-rose-500/10 px-2 py-0.5 rounded">
                      {record.status} ({record.category})
                    </span>
                    <h3 className="text-lg font-bold text-white font-display">{record.title}</h3>
                    <p className="text-xs text-slate-400">{record.description}</p>
                    {record.aiAnalysis?.aiRecommendations && (
                      <p className="text-xs text-emerald-400 font-semibold mt-1">
                        ✓ Action Plan: {record.aiAnalysis.aiRecommendations[0]}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-slate-500 font-mono block">EXPOSED VALUE</span>
                    <span className="text-xl font-bold font-mono text-rose-400 mt-1 block">${record.financialValue.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Expires: {record.expiryDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SLIDE 3: Departmental Threat Vectors with interactive metrics comparison */}
        {currentSlide === 2 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 text-xs font-mono rounded-full uppercase tracking-widest">
                <TrendingUp className="h-3.5 w-3.5" /> Departmental Risk Projections
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">
                Organizational Threat Vector Analysis
              </h2>
              <p className="text-slate-400 text-sm sm:text-base">
                An analysis of active document compliance standing grouped by department.
              </p>
            </div>

            {/* Beautiful visual layout of departments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {["Compliance", "Facilities", "Legal", "IT"].map(dept => {
                const deptRecords = records.filter(r => r.department === dept);
                const avgRisk = deptRecords.length > 0 
                  ? Math.round(deptRecords.reduce((sum, r) => sum + (r.aiAnalysis?.riskScore || 0), 0) / deptRecords.length)
                  : 0;
                
                return (
                  <div key={dept} className="bg-[#080811]/60 border border-white/5 rounded-2xl p-5 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                      <h3 className="font-semibold text-white text-sm">{dept} Division</h3>
                      <span className={`text-xs font-mono font-bold ${
                        avgRisk > 75 ? "text-rose-400" : avgRisk > 40 ? "text-amber-400" : "text-emerald-400"
                      }`}>
                        {avgRisk}% Threat Score
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${
                          avgRisk > 75 ? "bg-rose-500" : avgRisk > 40 ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${avgRisk}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                      <span>{deptRecords.length} Registers Monitored</span>
                      <span>Exposure: ${(deptRecords.reduce((sum, r) => sum + r.financialValue, 0) / 1000).toFixed(0)}K USD</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Footer boardroom navigation slide bar controls */}
      <div className="border-t border-white/5 pt-6 mt-8 flex justify-between items-center relative z-10 max-w-5xl mx-auto w-full">
        <button
          onClick={handlePrev}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Previous slide
        </button>

        <div className="flex gap-2">
          {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
            <div 
              key={i} 
              onClick={() => { playSound("bubble"); setCurrentSlide(i); }}
              className={`h-2.5 w-2.5 rounded-full cursor-pointer transition-all ${
                currentSlide === i ? "bg-sky-400 scale-125" : "bg-white/10 hover:bg-white/20"
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg shadow-sky-500/10 border border-white/15"
        >
          Next slide <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
