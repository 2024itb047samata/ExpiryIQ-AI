import React, { useState } from "react";
import { BusinessRecord } from "../types";
import { Shield, Users, Briefcase, Cpu, Landmark, Building2, Wrench, FileText, Sparkles, CheckCircle, AlertTriangle, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

interface DigitalTwinProps {
  records: BusinessRecord[];
  onSelectRecord: (record: BusinessRecord) => void;
  playSound: (type: "hover" | "success" | "bubble") => void;
}

interface DepartmentNode {
  id: string;
  name: "Legal" | "HR" | "Operations" | "Finance" | "IT" | "Compliance" | "Facilities" | "Procurement";
  label: string;
  icon: React.ComponentType<any>;
  x: number; // percentage
  y: number; // percentage
  connections: string[]; // target ids
  description: string;
}

const DEPARTMENTS: DepartmentNode[] = [
  { id: "dept-compliance", name: "Compliance", label: "Global Compliance", icon: Shield, x: 50, y: 15, connections: ["dept-legal", "dept-it"], description: "Audit trails, regulatory licenses, and SOC compliance frameworks." },
  { id: "dept-legal", name: "Legal", label: "Corporate Legal", icon: Landmark, x: 25, y: 35, connections: ["dept-procurement", "dept-finance"], description: "Master Service Agreements, NDA binders, and structural corporate filings." },
  { id: "dept-it", name: "IT", label: "Information Tech", icon: Cpu, x: 75, y: 35, connections: ["dept-operations", "dept-procurement"], description: "Cloud infrastructure commitments, software licenses, and IT audits." },
  { id: "dept-procurement", name: "Procurement", label: "Strategic Sourcing", icon: Briefcase, x: 50, y: 55, connections: ["dept-finance", "dept-operations"], description: "Primary vendor agreements, supply pipeline, and commercial liability covenants." },
  { id: "dept-finance", name: "Finance", label: "Finance & Treasury", icon: Landmark, x: 20, y: 75, connections: ["dept-facilities"], description: "Corporate tax filings, annual audits, and high-value liability insurance." },
  { id: "dept-operations", name: "Operations", label: "Core Operations", icon: Users, x: 80, y: 75, connections: ["dept-facilities"], description: "Operational execution, third-party logistics covenents, and SLA performance." },
  { id: "dept-facilities", name: "Facilities", label: "Facilities & Property", icon: Building2, x: 50, y: 90, connections: [], description: "Lease structures, building permits, and OSHA air filtration certifications." }
];

export default function DigitalTwin({ records, onSelectRecord, playSound }: DigitalTwinProps) {
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);

  // Compute metrics for a department
  const getDepartmentMetrics = (deptName: BusinessRecord["department"]) => {
    const deptRecords = records.filter(r => r.department === deptName);
    const totalCount = deptRecords.length;
    const expiredCount = deptRecords.filter(r => (r.status as string) === "Expired").length;
    const criticalCount = deptRecords.filter(r => r.status === "Critical").length;
    const warningCount = deptRecords.filter(r => r.status === "Warning").length;
    
    // Average risk score calculation
    const avgRisk = totalCount > 0 
      ? Math.round(deptRecords.reduce((sum, r) => sum + (r.aiAnalysis?.riskScore || 0), 0) / totalCount)
      : 0;

    const healthScore = Math.max(0, 100 - avgRisk);

    const healthRating = healthScore > 80 
      ? "Optimal" 
      : healthScore > 50 
      ? "Warning State" 
      : "Critical Danger";

    const totalExposure = deptRecords.reduce((sum, r) => sum + r.financialValue, 0);

    return {
      records: deptRecords,
      totalCount,
      expiredCount,
      criticalCount,
      warningCount,
      healthScore,
      healthRating,
      totalExposure
    };
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-[600px] flex flex-col md:flex-row gap-6 animate-fadeIn">
      {/* Background visual grid overlay */}
      <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-white/[0.005] pointer-events-none" />
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Sparkles className="h-44 w-44 text-sky-400" />
      </div>

      {/* Map visual canvas area (left 65%) */}
      <div className="flex-1 relative bg-slate-950/40 border border-white/5 rounded-xl overflow-hidden h-full min-h-[300px] flex items-center justify-center">
        {/* Animated scanning radar bar */}
        <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
        <div className="absolute top-0 bottom-0 w-[1.5px] bg-gradient-to-b from-transparent via-sky-500/30 to-transparent animate-scanHorizontal pointer-events-none" />

        {/* Dynamic connection lines using SVG */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {DEPARTMENTS.map(dept => {
            const sourceMetrics = getDepartmentMetrics(dept.name);
            const isSrcHovered = hoveredDept === dept.id || selectedDeptId === dept.id;
            
            return dept.connections.map(targetId => {
              const target = DEPARTMENTS.find(d => d.id === targetId);
              if (!target) return null;
              
              const isTrgHovered = hoveredDept === target.id || selectedDeptId === target.id;
              const isLineActive = isSrcHovered || isTrgHovered;
              
              // Base stroke styles depending on active states
              const strokeColor = isLineActive 
                ? (sourceMetrics.healthScore < 50 ? "rgba(244, 63, 94, 0.4)" : "rgba(14, 165, 233, 0.5)") 
                : "rgba(255, 255, 255, 0.05)";
              const strokeWidth = isLineActive ? 2 : 1;
              const dashArray = isLineActive ? "0" : "4,4";

              return (
                <g key={`${dept.id}-${targetId}`}>
                  <line
                    x1={`${dept.x}%`}
                    y1={`${dept.y}%`}
                    x2={`${target.x}%`}
                    y2={`${target.y}%`}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={dashArray}
                    className="transition-all duration-300"
                  />
                  {isLineActive && (
                    <circle r="3" fill="#38bdf8" className="animate-ping">
                      <animateMotion
                        path={`M ${dept.x}% ${dept.y}% L ${target.x}% ${target.y}%`}
                        dur="3s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                </g>
              );
            });
          })}
        </svg>

        {/* Render interactive department nodes */}
        {DEPARTMENTS.map(dept => {
          const metrics = getDepartmentMetrics(dept.name);
          const Icon = dept.icon;
          const isHovered = hoveredDept === dept.id;
          const isSelected = selectedDeptId === dept.id;
          
          let nodeBorder = "border-white/10";
          let glowColor = "rgba(255,255,255,0.02)";
          let statusTextClass = "text-sky-400";
          
          if (metrics.healthScore < 50 || metrics.expiredCount > 0) {
            nodeBorder = isHovered || isSelected ? "border-rose-500 shadow-lg shadow-rose-500/10" : "border-rose-500/30";
            glowColor = "rgba(244, 63, 94, 0.1)";
            statusTextClass = "text-rose-400";
          } else if (metrics.healthScore < 80) {
            nodeBorder = isHovered || isSelected ? "border-amber-500 shadow-lg shadow-amber-500/10" : "border-amber-500/30";
            glowColor = "rgba(245, 158, 11, 0.1)";
            statusTextClass = "text-amber-400";
          } else {
            nodeBorder = isHovered || isSelected ? "border-sky-500 shadow-lg shadow-sky-500/10" : "border-white/10";
            glowColor = "rgba(14, 165, 233, 0.08)";
            statusTextClass = "text-emerald-400";
          }

          return (
            <div
              key={dept.id}
              style={{ left: `${dept.x}%`, top: `${dept.y}%` }}
              onMouseEnter={() => { playSound("hover"); setHoveredDept(dept.id); }}
              onMouseLeave={() => setHoveredDept(null)}
              onClick={() => { playSound("success"); setSelectedDeptId(isSelected ? null : dept.id); }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-25 group"
            >
              {/* Pulse glow background */}
              <div 
                className="absolute -inset-4 rounded-full transition-all duration-300 opacity-60 pointer-events-none" 
                style={{ backgroundColor: isHovered || isSelected ? glowColor : "transparent" }}
              />

              {/* Central node bubble */}
              <div className={`h-12 w-12 rounded-2xl bg-[#08080f] border flex items-center justify-center transition-all ${nodeBorder}`}>
                <Icon className={`h-5 w-5 ${metrics.healthScore < 50 ? "text-rose-400" : metrics.healthScore < 80 ? "text-amber-400" : "text-sky-400"}`} />
                
                {/* Department Record Count Counter overlay */}
                {metrics.totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 rounded-md bg-[#0e0e18] border border-white/10 flex items-center justify-center font-mono text-[9px] font-bold text-slate-300">
                    {metrics.totalCount}
                  </span>
                )}
              </div>

              {/* Department Name Node Text label overlay */}
              <div className="absolute top-13 left-1/2 -translate-x-1/2 bg-[#05050b]/90 border border-white/5 rounded-md px-2 py-0.5 font-mono text-[9px] font-bold text-slate-300 whitespace-nowrap opacity-80 group-hover:opacity-100 transition-opacity">
                {dept.label}
              </div>
            </div>
          );
        })}

        {/* Bottom map overlay label */}
        <div className="absolute bottom-3 left-3 bg-black/50 border border-white/5 backdrop-blur-md rounded-lg py-1 px-2.5 font-mono text-[9px] text-slate-400 flex items-center gap-1.5 shadow-md">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
          <span>Interactive Organizational Twin Mesh</span>
        </div>
      </div>

      {/* Department detail panel widget (right 35%) */}
      <div className="w-full md:w-72 shrink-0 flex flex-col h-full overflow-y-auto">
        {selectedDeptId || hoveredDept ? (
          (() => {
            const activeId = selectedDeptId || hoveredDept;
            const dept = DEPARTMENTS.find(d => d.id === activeId)!;
            const metrics = getDepartmentMetrics(dept.name);
            
            return (
              <div className="flex-1 flex flex-col gap-4 animate-fadeIn">
                <div className="pb-3 border-b border-white/5">
                  <span className="text-[9px] font-mono text-indigo-400 tracking-wider uppercase">TWIN ASSESSMENT MAPPED</span>
                  <h4 className="font-display font-bold text-white text-base mt-0.5">{dept.label}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">{dept.description}</p>
                </div>

                {/* Health Gauges */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">HEALTH INDEX</span>
                    <span className={`text-lg font-bold font-mono block mt-0.5 ${
                      metrics.healthScore < 50 ? "text-rose-400" : metrics.healthScore < 80 ? "text-amber-400" : "text-emerald-400"
                    }`}>
                      {metrics.healthScore}%
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">STATUS: {metrics.healthScore < 50 ? "CRITICAL" : metrics.healthScore < 80 ? "WARNING" : "OPTIMAL"}</span>
                  </div>

                  <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">EXPOSURE WEIGHT</span>
                    <span className="text-lg font-bold font-mono text-white block mt-0.5">
                      ${(metrics.totalExposure / 1000).toFixed(0)}K
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">USD LIABILITY</span>
                  </div>
                </div>

                {/* Specific records listed */}
                <div className="flex-1 flex flex-col">
                  <span className="text-[9px] text-slate-400 font-mono block uppercase mb-2">Attached Register Assets ({metrics.totalCount})</span>
                  <div className="space-y-2 flex-1 overflow-y-auto max-h-[220px] pr-1">
                    {metrics.records.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No records mapped to this department.</p>
                    ) : (
                      metrics.records.map(record => (
                        <div
                          key={record.id}
                          onClick={() => { playSound("bubble"); onSelectRecord(record); }}
                          className="bg-[#0b0b13] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all p-2.5 rounded-lg cursor-pointer text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-white truncate max-w-[140px]">{record.title}</span>
                            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                              record.status === "Critical" || record.status === "Expired"
                                ? "bg-rose-500/10 text-rose-400"
                                : record.status === "Warning"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-emerald-500/10 text-emerald-400"
                            }`}>
                              {record.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                            <span>Expires: {record.expiryDate}</span>
                            <span className="text-slate-300">${(record.financialValue / 1000).toFixed(0)}K</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 italic text-center p-2 rounded bg-white/[0.02] border border-white/5 font-mono">
                  Select any attached document block above to run risk modeling simulations.
                </div>
              </div>
            );
          })()
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-3">
            <Users className="h-10 w-10 text-indigo-500 animate-pulse" />
            <h4 className="font-semibold text-white text-sm">Organizational Blueprint</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hover over departments in the organizational mesh network to review liability coverage, active certifications, and financial exposure.
            </p>
            <p className="text-[10px] text-indigo-400 font-mono uppercase tracking-wider bg-indigo-500/5 px-2 py-1 rounded border border-indigo-500/10">
              Click node to lock selection
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
