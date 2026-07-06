import React, { useState } from "react";
import { BusinessRecord } from "../types";
import { Sparkles, AlertTriangle, Shield, CheckCircle, Flame } from "lucide-react";

interface RiskHeatMapProps {
  records: BusinessRecord[];
  onSelectRecord: (record: BusinessRecord) => void;
  playSound: (type: "hover" | "success" | "bubble") => void;
}

export default function RiskHeatMap({ records, onSelectRecord, playSound }: RiskHeatMapProps) {
  const [hoveredRecord, setHoveredRecord] = useState<BusinessRecord | null>(null);

  // Map each record to Impact & Probability levels (Low, Medium, High)
  const getRiskCoordinates = (r: BusinessRecord) => {
    let impact: "Low" | "Medium" | "High" = "Low";
    let probability: "Low" | "Medium" | "High" = "Low";

    // Financial value determines Impact
    if (r.financialValue > 1000000) {
      impact = "High";
    } else if (r.financialValue > 400000) {
      impact = "Medium";
    } else {
      impact = "Low";
    }

    // Proximity to expiration or status determines Probability of failure/lapse
    const diffDays = Math.ceil((new Date(r.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    
    if (r.status === "Expired" || r.status === "Critical" || diffDays <= 14) {
      probability = "High";
    } else if (r.status === "Warning" || diffDays <= 45) {
      probability = "Medium";
    } else {
      probability = "Low";
    }

    return { impact, probability };
  };

  const getCellRecords = (impact: "Low" | "Medium" | "High", probability: "Low" | "Medium" | "High") => {
    return records.filter(r => {
      const coords = getRiskCoordinates(r);
      return coords.impact === impact && coords.probability === probability;
    });
  };

  const cells: { impact: "Low" | "Medium" | "High"; probability: "Low" | "Medium" | "High"; bgColor: string; label: string }[] = [
    { impact: "High", probability: "Low", bgColor: "bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/10", label: "Active Threat" },
    { impact: "High", probability: "Medium", bgColor: "bg-orange-500/10 hover:bg-orange-500/15 border-orange-500/20", label: "Severe Exposure" },
    { impact: "High", probability: "High", bgColor: "bg-rose-500/20 hover:bg-rose-500/25 border-rose-500/30 animate-pulse-slow", label: "Immediate Catastrophe" },
    
    { impact: "Medium", probability: "Low", bgColor: "bg-sky-500/5 hover:bg-sky-500/10 border-sky-500/10", label: "Monitored Covenants" },
    { impact: "Medium", probability: "Medium", bgColor: "bg-amber-500/10 hover:bg-amber-500/15 border-amber-500/20", label: "Imminent Exposure" },
    { impact: "Medium", probability: "High", bgColor: "bg-orange-500/20 hover:bg-orange-500/25 border-orange-500/30", label: "High Risk Lapses" },
    
    { impact: "Low", probability: "Low", bgColor: "bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/10", label: "Optimal Security" },
    { impact: "Low", probability: "Medium", bgColor: "bg-sky-500/5 hover:bg-sky-500/10 border-sky-500/10", label: "Minor Warning" },
    { impact: "Low", probability: "High", bgColor: "bg-amber-500/10 hover:bg-amber-500/15 border-amber-500/20", label: "Overdue Audits" }
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-[600px] flex flex-col md:flex-row gap-6 animate-fadeIn">
      <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-white/[0.005] pointer-events-none" />

      {/* Heat Map grid board (left 65%) */}
      <div className="flex-1 flex flex-col h-full min-h-[350px]">
        <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-4 font-mono text-xs text-slate-400">
          <span>RISK ASSESSMENT INTERFACE • 3x3 MATRIX</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping" /> HIGH INTENSITY DANGER</span>
        </div>

        {/* Heat Map Main Grid body */}
        <div className="flex-1 grid grid-cols-3 grid-rows-3 gap-3 relative p-2 bg-black/40 border border-white/5 rounded-xl">
          
          {/* Loop grid cells matching Matrix levels */}
          {cells.map((cell, idx) => {
            const cellRecords = getCellRecords(cell.impact, cell.probability);
            return (
              <div
                key={idx}
                className={`rounded-xl border p-3 flex flex-col justify-between transition-all relative group/cell ${cell.bgColor}`}
              >
                {/* Labels of threat level */}
                <div className="flex items-center justify-between">
                  <span className="text-[8px] font-mono font-bold tracking-wider uppercase text-slate-500">
                    I: {cell.impact} / P: {cell.probability}
                  </span>
                  <span className="text-[8px] font-mono text-slate-400 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                    {cell.label}
                  </span>
                </div>

                {/* Dot list plotted in each cell */}
                <div className="flex-1 flex flex-wrap items-center justify-center gap-2 mt-2">
                  {cellRecords.map(rec => {
                    const isHovered = hoveredRecord?.id === rec.id;
                    let dotColor = "bg-sky-500 shadow-sky-500/30";
                    if (rec.status === "Expired" || rec.status === "Critical") {
                      dotColor = "bg-rose-500 shadow-rose-500/50";
                    } else if (rec.status === "Warning") {
                      dotColor = "bg-amber-500 shadow-amber-500/40";
                    } else {
                      dotColor = "bg-emerald-500 shadow-emerald-500/30";
                    }

                    return (
                      <div
                        key={rec.id}
                        onMouseEnter={() => { playSound("hover"); setHoveredRecord(rec); }}
                        onMouseLeave={() => setHoveredRecord(null)}
                        onClick={() => { playSound("bubble"); onSelectRecord(rec); }}
                        className={`h-4.5 w-4.5 rounded-full ${dotColor} border-2 border-[#090910] cursor-pointer transition-transform hover:scale-130 flex items-center justify-center font-mono text-[8px] text-white font-bold relative`}
                      >
                        {/* Dot visual ping effect if hovered */}
                        {isHovered && (
                          <span className="absolute -inset-1.5 rounded-full bg-white/10 animate-ping pointer-events-none" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Cell statistic */}
                <div className="text-right text-[10px] font-mono text-slate-400">
                  {cellRecords.length > 0 ? `${cellRecords.length} Registers` : "0 Mapped"}
                </div>
              </div>
            );
          })}
        </div>

        {/* Axis Titles labels */}
        <div className="flex justify-between font-mono text-[9px] text-slate-500 mt-2 px-1">
          <span>PROBABILITY OF FAILURE → LOW</span>
          <span>MEDIUM</span>
          <span>HIGH</span>
        </div>
      </div>

      {/* Heat Map details side widget card (right 35%) */}
      <div className="w-full md:w-72 shrink-0 flex flex-col h-full overflow-y-auto">
        {hoveredRecord ? (
          <div className="flex-1 flex flex-col gap-4 animate-fadeIn">
            <div className="pb-3 border-b border-white/5">
              <span className="text-[9px] font-mono text-indigo-400 tracking-wider uppercase">COGNITIVE HEAT MAP MATRIX DETAIL</span>
              <h4 className="font-display font-bold text-white text-base mt-0.5">{hoveredRecord.title}</h4>
              <p className="text-xs text-slate-400 mt-1">Department: <span className="text-slate-300 font-semibold">{hoveredRecord.department}</span></p>
            </div>

            {/* Matrix risk positions */}
            <div className="space-y-4 text-xs">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5 grid grid-cols-2 gap-2 text-center">
                <div>
                  <span className="text-[8px] text-slate-500 font-mono block">IMPACT PROFILE</span>
                  <span className="text-sm font-bold text-white font-mono mt-0.5 block">
                    {getRiskCoordinates(hoveredRecord).impact === "High" ? "🚨 HIGH" : getRiskCoordinates(hoveredRecord).impact === "Medium" ? "⚠️ MEDIUM" : "✅ LOW"}
                  </span>
                </div>
                <div>
                  <span className="text-[8px] text-slate-500 font-mono block">PROBABILITY MATRIX</span>
                  <span className="text-sm font-bold text-white font-mono mt-0.5 block">
                    {getRiskCoordinates(hoveredRecord).probability === "High" ? "🚨 HIGH" : getRiskCoordinates(hoveredRecord).probability === "Medium" ? "⚠️ MEDIUM" : "✅ LOW"}
                  </span>
                </div>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-400 font-mono block">CUMULATIVE RISK SCORE</span>
                <span className={`text-xl font-bold font-mono mt-1 block ${
                  hoveredRecord.aiAnalysis?.riskScore && hoveredRecord.aiAnalysis.riskScore > 80 ? "text-rose-400" : "text-sky-400"
                }`}>
                  {hoveredRecord.aiAnalysis?.riskScore || 0}% Risk Rating
                </span>
                <p className="text-[9px] text-slate-500 font-mono mt-0.5">Threshold level: {hoveredRecord.aiAnalysis?.riskRating || "Standard"}</p>
              </div>

              <div>
                <span className="text-[9px] text-indigo-300 font-mono uppercase block mb-1">IMMEDIATE LAPSING CONSEQUENCE</span>
                <p className="text-slate-300 leading-relaxed bg-white/[0.01] border border-white/5 p-2.5 rounded-lg">
                  {hoveredRecord.aiAnalysis?.businessImpact || "Run risk predictive model to generate detailed assessment parameters."}
                </p>
              </div>

              {hoveredRecord.aiAnalysis?.suggestedActionDate && (
                <div className="border-t border-white/5 pt-3 grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500">
                  <div>
                    <span>Action Deadline:</span>
                    <div className="text-white font-semibold mt-0.5">{hoveredRecord.aiAnalysis.suggestedActionDate}</div>
                  </div>
                  <div>
                    <span>Liability exposure:</span>
                    <div className="text-white font-semibold mt-0.5">${hoveredRecord.financialValue.toLocaleString()}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-auto pt-3 border-t border-white/5">
              <button
                onClick={() => { playSound("success"); onSelectRecord(hoveredRecord); }}
                className="w-full py-2 bg-sky-600 hover:bg-sky-500 rounded-lg text-white font-mono text-xs font-bold uppercase transition-all"
              >
                Inspect Selected Asset
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-3">
            <Flame className="h-10 w-10 text-orange-500 animate-pulse" />
            <h4 className="font-semibold text-white text-sm">Risk Matrix Quadrant</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hover over plotted document blips inside the 3x3 Heat Map matrix to inspect cumulative impact coordinates and probability metrics.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
