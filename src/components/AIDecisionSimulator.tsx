import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BusinessRecord } from "../types";
import { 
  X, 
  Sparkles, 
  AlertOctagon, 
  DollarSign, 
  Activity, 
  ShieldAlert, 
  Gavel, 
  Cpu, 
  CheckCircle,
  Clock,
  Briefcase,
  FileCheck
} from "lucide-react";

interface AIDecisionSimulatorProps {
  record: BusinessRecord | null;
  isOpen: boolean;
  onClose: () => void;
  playSound: (type: "hover" | "success" | "bubble" | "warning") => void;
}

export default function AIDecisionSimulator({
  record,
  isOpen,
  onClose,
  playSound
}: AIDecisionSimulatorProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setActiveStep(0);
      playSound("bubble");
      const timers = [
        setTimeout(() => { setActiveStep(1); playSound("hover"); }, 500),
        setTimeout(() => { setActiveStep(2); playSound("hover"); }, 1100),
        setTimeout(() => { setActiveStep(3); playSound("hover"); }, 1700),
        setTimeout(() => { setActiveStep(4); playSound("warning"); }, 2300),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [isOpen, record]);

  if (!isOpen || !record) return null;

  // Dynamic values depending on record value
  const baseValue = record.financialValue;
  const penaltyAmount = Math.round(baseValue * 0.22);
  const complianceImpactPercent = Math.min(25, Math.round((baseValue / 50000) + 5));
  const resolutionTimeDays = Math.max(5, Math.round(baseValue / 150000) + 4);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          className="bg-[#080811] border border-white/10 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl relative flex flex-col md:flex-row h-[90vh] md:h-[650px]"
        >
          {/* Close button */}
          <button 
            onClick={() => { playSound("success"); onClose(); }}
            className="absolute top-4 right-4 text-slate-400 hover:text-white z-20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* LEFT COLUMN: CRITICAL THREAT FLOW (Interactive visual map) */}
          <div className="w-full md:w-1/2 bg-[#0c0c18] p-6 border-r border-white/5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="pb-3 border-b border-white/5">
                <span className="text-[9px] font-mono text-rose-400 tracking-widest uppercase flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI RISK PROPAGATION MAP
                </span>
                <h3 className="font-display font-black text-xl text-white mt-1">Impact Scenario Flow</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{record.title}</p>
              </div>

              {/* STAGGERED PATHWAYS */}
              <div className="relative pl-6 space-y-6 pt-2">
                {/* Connector line */}
                <div className="absolute left-2.5 top-5 bottom-5 w-0.5 bg-gradient-to-b from-amber-500/20 via-rose-500/30 to-rose-500/10" />

                {/* NODE 1 */}
                <div className="relative">
                  <div className={`absolute -left-5 h-4.5 w-4.5 rounded-full flex items-center justify-center border transition-all ${
                    activeStep >= 0 ? "bg-amber-500 border-amber-400 text-black scale-110" : "bg-white/5 border-white/10"
                  }`}>
                    <AlertOctagon className="h-2.5 w-2.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">CRITICAL EVENT TRIGGER</span>
                    <span className="text-xs font-bold text-white block mt-0.5">{record.category} Lapsed</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Statutory renewal date passes without valid re-authorization or audit lodgement.
                    </p>
                  </div>
                </div>

                {/* NODE 2 */}
                <div className={`relative transition-all duration-500 ${activeStep >= 1 ? "opacity-100 translate-x-0" : "opacity-30"}`}>
                  <div className={`absolute -left-5 h-4.5 w-4.5 rounded-full flex items-center justify-center border transition-all ${
                    activeStep >= 1 ? "bg-rose-500 border-rose-400 text-white scale-110" : "bg-white/5 border-white/10"
                  }`}>
                    <DollarSign className="h-2.5 w-2.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-rose-400 font-mono uppercase block">ESTIMATED EXPOSURE</span>
                    <span className="text-xs font-bold text-white block mt-0.5">₹{(penaltyAmount * 83 / 100000).toFixed(1)} Lakhs Penalty</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Lapse fee assessment based on historical regulatory citations for {record.department}.
                    </p>
                  </div>
                </div>

                {/* NODE 3 */}
                <div className={`relative transition-all duration-500 ${activeStep >= 2 ? "opacity-100 translate-x-0" : "opacity-30"}`}>
                  <div className={`absolute -left-5 h-4.5 w-4.5 rounded-full flex items-center justify-center border transition-all ${
                    activeStep >= 2 ? "bg-red-600 border-red-500 text-white scale-110 animate-pulse" : "bg-white/5 border-white/10"
                  }`}>
                    <Activity className="h-2.5 w-2.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-red-400 font-mono uppercase block">OPERATIONAL IMPACT</span>
                    <span className="text-xs font-bold text-white block mt-0.5">High Severity Downtime Possible</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      {record.aiAnalysis?.operationalImpact || "Critical workflow disruption across standard pipelines."}
                    </p>
                  </div>
                </div>

                {/* NODE 4 */}
                <div className={`relative transition-all duration-500 ${activeStep >= 3 ? "opacity-100 translate-x-0" : "opacity-30"}`}>
                  <div className={`absolute -left-5 h-4.5 w-4.5 rounded-full flex items-center justify-center border transition-all ${
                    activeStep >= 3 ? "bg-rose-500/20 border-rose-500 text-rose-400 scale-110" : "bg-white/5 border-white/10"
                  }`}>
                    <ShieldAlert className="h-2.5 w-2.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-rose-400 font-mono uppercase block">COMPLIANCE INDEX RATING</span>
                    <span className="text-xs font-bold text-rose-300 block mt-0.5">-{complianceImpactPercent}% Global Decline</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Downgrades overall corporate health score and triggers risk filters in enterprise system.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className={`pt-4 border-t border-white/5 transition-opacity ${activeStep >= 4 ? "opacity-100" : "opacity-30"}`}>
              <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
                <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                <div className="text-[10px]">
                  <span className="font-bold text-emerald-300 block">AI RECCOMENDATION</span>
                  <p className="text-slate-300 mt-0.5">Renew asset immediately to mitigate propagation risk.</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: DETAILED COGNITIVE ANALYSIS (Dashboard Cards) */}
          <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="pb-3 border-b border-white/5">
                <span className="text-[9px] font-mono text-indigo-400 tracking-widest uppercase">COGNITIVE IMPACT ANALYTICS</span>
                <h4 className="font-display font-bold text-white text-base mt-0.5">Enterprise Health Impact Matrix</h4>
              </div>

              {/* 3x3 styled Grid */}
              <div className="grid grid-cols-2 gap-3.5">
                
                {/* 1. Legal Risk */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Gavel className="h-3.5 w-3.5 text-rose-400" />
                    <span className="text-[9px] font-mono uppercase tracking-wider">Legal Risk</span>
                  </div>
                  <span className="text-xs font-bold text-white line-clamp-2 leading-snug">
                    {record.aiAnalysis?.complianceRisk || "Potential breach of contract covenants and statutory requirements."}
                  </span>
                </div>

                {/* 2. Business Impact */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Briefcase className="h-3.5 w-3.5 text-sky-400" />
                    <span className="text-[9px] font-mono uppercase tracking-wider">Business Impact</span>
                  </div>
                  <span className="text-xs font-bold text-white line-clamp-2 leading-snug">
                    {record.aiAnalysis?.businessImpact || "Operational halts and customer SLA penalty triggers."}
                  </span>
                </div>

                {/* 3. Operational Downtime */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    <span className="text-[9px] font-mono uppercase tracking-wider">Est. Downtime</span>
                  </div>
                  <span className="text-xs font-bold text-white block">
                    {record.status === "Expired" ? "Critical / Suspended" : "24h - 48h Latency Cycle"}
                  </span>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5">Est. Resolution: {resolutionTimeDays} Days</p>
                </div>

                {/* 4. Financial Exposure */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <DollarSign className="h-3.5 w-3.5 text-rose-400" />
                    <span className="text-[9px] font-mono uppercase tracking-wider">Financial Exposure</span>
                  </div>
                  <span className="text-xs font-bold text-white block">
                    ₹{(record.financialValue * 83 / 1000000).toFixed(2)} Million
                  </span>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5">Including potential SLA claims</p>
                </div>

                {/* 5. Audit Consequence */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all col-span-2">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <FileCheck className="h-3.5 w-3.5 text-indigo-400" />
                    <span className="text-[9px] font-mono uppercase tracking-wider">Audit &amp; Insurance Impact</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Will trigger an automatic flag in the internal ledger audit trails, potentially invalidating active commercial liability insurance coverage policies for related operational wings.
                  </p>
                </div>

              </div>
            </div>

            {/* RESOLUTION BUTTONS */}
            <div className="pt-4 border-t border-white/5 flex gap-3.5">
              <button 
                onClick={() => { playSound("success"); onClose(); }}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white font-mono tracking-wider cursor-pointer font-bold"
              >
                Close Simulation
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
