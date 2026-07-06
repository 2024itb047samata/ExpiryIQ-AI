import React, { useState, useEffect } from "react";
import { BusinessRecord } from "../types";
import { Activity, Shield, Sparkles, AlertTriangle, RefreshCw, Radio } from "lucide-react";

interface ComplianceRadarProps {
  records: BusinessRecord[];
  onSelectRecord: (record: BusinessRecord) => void;
  playSound: (type: "hover" | "success" | "bubble") => void;
}

interface RadarPoint {
  id: string;
  record: BusinessRecord;
  angle: number; // in degrees
  radius: number; // in percentage from center
  color: string;
  size: number;
}

export default function ComplianceRadar({ records, onSelectRecord, playSound }: ComplianceRadarProps) {
  const [hoveredPoint, setHoveredPoint] = useState<RadarPoint | null>(null);
  const [points, setPoints] = useState<RadarPoint[]>([]);
  const [sweepAngle, setSweepAngle] = useState(0);

  // Distribute records as polar coordinate points on radar
  useEffect(() => {
    const calculated: RadarPoint[] = records.map((record, index) => {
      // Calculate angle dispersed by record index
      const angle = (index * (360 / (records.length || 1))) + 35; 
      
      // Proximity to expiration determines radius (closer to center = critical / expiring soon)
      const diffDays = Math.max(-10, Math.ceil((new Date(record.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)));
      
      let radius = 75; // safe default
      if (diffDays <= 0) {
        radius = 18; // expired / center
      } else if (diffDays <= 14) {
        radius = 35; // critical
      } else if (diffDays <= 45) {
        radius = 55; // warning
      } else {
        radius = 80; // safe outer bounds
      }

      // Slightly perturb radius and angle for premium organic layout scatter
      const perturbedRadius = radius + (Math.sin(index * 1.5) * 5);
      const perturbedAngle = (angle + (Math.cos(index * 2) * 8)) % 360;

      let color = "rgba(16, 185, 129, 0.8)"; // green (Active / Renewed)
      let size = 8;
      if (record.status === "Expired") {
        color = "rgba(244, 63, 94, 0.9)"; // red
        size = 11;
      } else if (record.status === "Critical") {
        color = "rgba(244, 63, 94, 0.85)"; // orange-red
        size = 10;
      } else if (record.status === "Warning") {
        color = "rgba(245, 158, 11, 0.85)"; // yellow-orange
        size = 9;
      } else if (record.status === "Renewed") {
        color = "rgba(52, 211, 153, 0.9)"; // bright green
        size = 8;
      }

      return {
        id: record.id,
        record,
        angle: perturbedAngle,
        radius: perturbedRadius,
        color,
        size
      };
    });
    setPoints(calculated);
  }, [records]);

  // Rotate the radar sweeping ray continuously
  useEffect(() => {
    let animId: number;
    const tick = () => {
      setSweepAngle(prev => (prev + 0.6) % 360);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-[600px] flex flex-col md:flex-row gap-6 animate-fadeIn">
      {/* Background grids */}
      <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-white/[0.005] pointer-events-none" />

      {/* Military Radar display circle (left 65%) */}
      <div className="flex-1 relative bg-slate-950/50 border border-white/5 rounded-xl overflow-hidden h-full flex items-center justify-center">
        {/* Radar Circular Grid Overlay lines */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {/* Inner ring (0 - 15 days, expired core) */}
          <div className="absolute h-[25%] w-[25%] rounded-full border border-rose-500/20 bg-rose-500/[0.01]" />
          {/* Middle ring (15 - 45 days, critical) */}
          <div className="absolute h-[50%] w-[50%] rounded-full border border-amber-500/10" />
          {/* Outer ring (45 - 90 days, warning) */}
          <div className="absolute h-[75%] w-[75%] rounded-full border border-sky-500/10" />
          {/* Outer bounds ring (safe assets) */}
          <div className="absolute h-[92%] w-[92%] rounded-full border border-emerald-500/5" />
          
          {/* Crosshairs axis lines */}
          <div className="absolute h-[92%] w-[1px] bg-white/[0.04]" />
          <div className="absolute w-[92%] h-[1px] bg-white/[0.04]" />
        </div>

        {/* Central glowing hub */}
        <div className="absolute h-4 w-4 rounded-full bg-sky-500/20 border border-sky-400 flex items-center justify-center pointer-events-none">
          <Radio className="h-2 w-2 text-sky-400 animate-ping" />
        </div>

        {/* Radar sweeping ray line */}
        <div 
          className="absolute origin-center w-[46%] h-[46%] pointer-events-none flex justify-end items-center"
          style={{
            transform: `rotate(${sweepAngle - 90}deg)`,
            background: "conic-gradient(from 90deg at 50% 50%, rgba(14, 165, 233, 0.15) 0deg, rgba(14, 165, 233, 0) 90deg)"
          }}
        >
          {/* Leading line */}
          <div className="w-full h-[1.5px] bg-sky-400/40" />
        </div>

        {/* Render targets plotted */}
        {points.map(point => {
          // Convert polar coordinates to Cartesian percentage offsets
          // offset from center of container (50%, 50%)
          const angleRad = (point.angle * Math.PI) / 180;
          const left = 50 + (point.radius / 2) * Math.cos(angleRad);
          const top = 50 + (point.radius / 2) * Math.sin(angleRad);

          // Check if sweeping ray is currently close to the point to simulate "blip echo fade"
          // Calculate angle diff between sweep and point
          const angleDiff = Math.abs((sweepAngle - point.angle + 360) % 360);
          const isGlowing = angleDiff < 30; // Sweep is passing over point
          const isHovered = hoveredPoint?.id === point.id;

          return (
            <div
              key={point.id}
              style={{ left: `${left}%`, top: `${top}%` }}
              onMouseEnter={() => { playSound("hover"); setHoveredPoint(point); }}
              onMouseLeave={() => setHoveredPoint(null)}
              onClick={() => { playSound("bubble"); onSelectRecord(point.record); }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group"
            >
              {/* Point core dot */}
              <div 
                className="rounded-full transition-all duration-300 relative"
                style={{ 
                  backgroundColor: point.color, 
                  width: `${point.size}px`, 
                  height: `${point.size}px`,
                  boxShadow: isGlowing || isHovered 
                    ? `0 0 16px ${point.color}, 0 0 4px ${point.color}` 
                    : `0 0 4px ${point.color}`
                }}
              >
                {/* Blip echo wave animation when radar sweeps past */}
                {isGlowing && (
                  <div 
                    className="absolute inset-0 rounded-full animate-ping opacity-60 pointer-events-none"
                    style={{ backgroundColor: point.color }}
                  />
                )}
              </div>

              {/* Point numeric marker tag */}
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-slate-950 border border-white/10 rounded px-1 text-[8px] font-mono text-slate-300 whitespace-nowrap z-40">
                Risk: {point.record.aiAnalysis?.riskScore || 0}%
              </div>
            </div>
          );
        })}

        {/* Bottom indicator controls */}
        <div className="absolute bottom-3 left-3 bg-black/60 border border-white/5 backdrop-blur-md rounded-lg py-1 px-2.5 font-mono text-[9px] text-slate-400 flex items-center gap-2">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" /> Expired/Core</span>
          <span className="text-slate-500">|</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Critical Warning</span>
          <span className="text-slate-500">|</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Compliant</span>
        </div>
      </div>

      {/* Point details side card widget (right 35%) */}
      <div className="w-full md:w-72 shrink-0 flex flex-col h-full overflow-y-auto">
        {hoveredPoint ? (
          <div className="flex-1 flex flex-col gap-4 animate-fadeIn">
            <div className="pb-3 border-b border-white/5">
              <span className="text-[9px] font-mono text-rose-400 tracking-wider uppercase">BLIP DETECTED • RADAR SIGNATURE</span>
              <h4 className="font-display font-bold text-white text-base mt-0.5">{hoveredPoint.record.title}</h4>
              <p className="text-[11px] text-slate-400 mt-1">Category: <span className="text-white font-semibold">{hoveredPoint.record.category}</span></p>
            </div>

            {/* Metrics */}
            <div className="space-y-3.5 text-xs">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-slate-400 font-mono block">THREAT SCALE</span>
                  <span className="text-lg font-bold font-mono text-white mt-0.5 block">{hoveredPoint.record.aiAnalysis?.riskScore || 0}%</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                  hoveredPoint.record.status === "Expired" || hoveredPoint.record.status === "Critical"
                    ? "bg-rose-500/20 text-rose-400"
                    : "bg-emerald-500/20 text-emerald-400"
                }`}>
                  {hoveredPoint.record.status}
                </span>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-400 font-mono block">FINANCIAL EXPOSURE WARNING</span>
                <span className="text-lg font-bold font-mono text-rose-400 mt-0.5 block">${hoveredPoint.record.financialValue.toLocaleString()}</span>
                <span className="text-[9px] text-slate-500 font-mono">CRITICAL LIABILITY EXPOSURE</span>
              </div>

              <div>
                <span className="text-[9px] text-indigo-300 font-mono uppercase block mb-1">IMMEDIATE LAPSING IMPACT</span>
                <p className="text-slate-300 leading-relaxed bg-white/[0.01] border border-white/5 p-2.5 rounded-lg">
                  {hoveredPoint.record.aiAnalysis?.businessImpact || "Run risk stress model to view deep legal/operational impact parameters."}
                </p>
              </div>

              {hoveredPoint.record.aiAnalysis?.aiRecommendations && (
                <div>
                  <span className="text-[9px] text-emerald-300 font-mono uppercase block mb-1">AI COMPLIANCE ESCALATION STEP</span>
                  <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-emerald-200">
                    {hoveredPoint.record.aiAnalysis.aiRecommendations[0]}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-auto pt-3 border-t border-white/5">
              <button
                onClick={() => { playSound("success"); onSelectRecord(hoveredPoint.record); }}
                className="w-full py-2 bg-sky-600 hover:bg-sky-500 rounded-lg text-white font-mono text-xs font-bold uppercase transition-all flex items-center justify-center gap-1.5"
              >
                Inspect Portfolio Record
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-3">
            <Radio className="h-10 w-10 text-sky-500 animate-pulse" />
            <h4 className="font-semibold text-white text-sm">Target Tracking System</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              ExpiryIQ compliance radar operates a real-time rotational sweep tracking active, warning, critical, and expired registers.
            </p>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider bg-white/5 px-2 py-1 rounded border border-white/5">
              Hover radar blip coordinates
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
