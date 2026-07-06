import React, { useState } from "react";
import { BusinessRecord } from "../types";
import { Check, CheckCircle2, ShieldAlert, CalendarClock, TrendingDown, Cpu, Sparkles, Building2, HelpCircle } from "lucide-react";

interface ChatPayloadProps {
  payload: {
    type: string;
    data: any;
  };
  onRenewRecord: (id: string) => void;
  playSound: (type: "success" | "warning") => void;
}

export default function ChatPayloads({ payload, onRenewRecord, playSound }: ChatPayloadProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) => {
    setCheckedItems(prev => {
      const newVal = !prev[id];
      if (newVal) playSound("success");
      return { ...prev, [id]: newVal };
    });
  };

  const currentRecords = payload.data as BusinessRecord[];

  switch (payload.type) {
    case "critical_records": {
      const criticals = currentRecords.filter(r => r.status === "Critical" || r.status === "Expired");
      return (
        <div className="mt-3.5 p-3 rounded-xl bg-black/40 border border-rose-500/20 space-y-3 font-sans animate-fadeIn">
          <div className="flex items-center gap-1.5 text-rose-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <ShieldAlert className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
            <span>AI Risk-Prioritized Exposure Covenants ({criticals.length})</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[11px] text-slate-300">
              <thead>
                <tr className="border-b border-white/5 pb-1 text-slate-500 text-[9px] uppercase">
                  <th className="py-1">Record Asset</th>
                  <th className="py-1 text-center">Threat Rating</th>
                  <th className="py-1 text-right">Liability Exposure</th>
                  <th className="py-1 text-right">Mitigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {criticals.map((rec) => (
                  <tr key={rec.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 pr-2 font-sans font-semibold text-white max-w-28 truncate">{rec.title}</td>
                    <td className="py-2 text-center">
                      <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                        {rec.aiAnalysis?.riskScore || 90}%
                      </span>
                    </td>
                    <td className="py-2 text-right font-bold text-slate-200">${(rec.financialValue / 1000).toFixed(0)}K</td>
                    <td className="py-2 text-right">
                      {rec.status !== "Renewed" ? (
                        <button
                          onClick={() => onRenewRecord(rec.id)}
                          className="px-2 py-0.5 rounded bg-emerald-500 hover:bg-emerald-400 text-white text-[9px] font-bold uppercase transition-all hover:scale-[1.03]"
                        >
                          Renew Now
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-bold uppercase text-[9px]">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    case "upcoming_renewals": {
      const upcoming = currentRecords.filter(r => r.status !== "Renewed" && r.status !== "Expired");
      return (
        <div className="mt-3.5 p-3 rounded-xl bg-black/40 border border-sky-500/20 space-y-3 font-sans animate-fadeIn">
          <div className="flex items-center gap-1.5 text-sky-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <CalendarClock className="h-3.5 w-3.5 text-sky-400" />
            <span>Upcoming Renewal Pipeline Pipeline Matrix</span>
          </div>

          <div className="space-y-2.5">
            {upcoming.map((rec) => {
              const dateObj = new Date(rec.expiryDate);
              const daysLeft = Math.ceil((dateObj.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
              const percentLeft = Math.max(0, Math.min(100, (daysLeft / 120) * 100)); // normalized to 120 days max

              return (
                <div key={rec.id} className="text-[11px] space-y-1 bg-white/[0.02] p-2 rounded-lg border border-white/5">
                  <div className="flex justify-between items-baseline text-slate-300">
                    <span className="font-semibold text-white line-clamp-1 max-w-[150px]">{rec.title}</span>
                    <span className="font-mono text-[10px] font-bold text-sky-400">{daysLeft} days remaining</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        daysLeft < 15 ? "bg-rose-500" : daysLeft < 45 ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                      style={{ width: `${percentLeft}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case "department_risk": {
      const DEPARTMENTS = ["Operations", "Facilities", "Legal", "Compliance", "IT", "HR", "Finance", "Procurement"];
      const departmentRisks = DEPARTMENTS.map(dept => {
        const deptRecords = currentRecords.filter(r => r.department === dept);
        if (deptRecords.length === 0) return { name: dept, totalValue: 0, avgRisk: 10 };
        const avgRisk = Math.round(deptRecords.reduce((sum, r) => sum + (r.aiAnalysis?.riskScore || 20), 0) / deptRecords.length);
        const totalValue = deptRecords.reduce((sum, r) => sum + r.financialValue, 0);
        return { name: dept, totalValue, avgRisk };
      }).sort((a, b) => b.avgRisk - a.avgRisk);

      return (
        <div className="mt-3.5 p-3 rounded-xl bg-black/40 border border-indigo-500/20 space-y-3 font-sans animate-fadeIn">
          <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <TrendingDown className="h-3.5 w-3.5 text-indigo-400" />
            <span>Cumulative Departmental Operations Threat Index</span>
          </div>

          <div className="space-y-2">
            {departmentRisks.slice(0, 4).map((dept, idx) => (
              <div key={idx} className="text-[11px] space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span className="font-semibold">{dept.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">Weighted Risk: <b className="text-white">{dept.avgRisk}%</b></span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${
                      dept.avgRisk > 75 ? "bg-rose-500" : dept.avgRisk > 45 ? "bg-amber-400" : "bg-emerald-400"
                    }`}
                    style={{ width: `${dept.avgRisk}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "management_checklist": {
      const tasks = [
        { id: "task-1", label: "Establish Lab Wing 3 particulate mechanical ventilation clearance", dept: "Facilities", priority: "CRITICAL" },
        { id: "task-2", label: "Kickoff formal SOC 2 security continuous evidence collection", dept: "Compliance", priority: "CRITICAL" },
        { id: "task-3", label: "Authorize 3-year EDP discount commitment tier with AWS executive", dept: "IT", priority: "HIGH" },
        { id: "task-4", label: "Submit current HQ safety log data to commercial insurance broker", dept: "Facilities", priority: "LOW" }
      ];

      return (
        <div className="mt-3.5 p-3 rounded-xl bg-black/40 border border-emerald-500/20 space-y-3 font-sans animate-fadeIn">
          <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Executive Strategic Alternative To-Do Checklist</span>
          </div>

          <div className="space-y-2">
            {tasks.map((task) => {
              const isChecked = checkedItems[task.id];
              return (
                <div 
                  key={task.id}
                  onClick={() => toggleCheck(task.id)}
                  className={`flex gap-2.5 items-start p-2 rounded-lg border transition-all cursor-pointer ${
                    isChecked 
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-100 opacity-60" 
                      : "bg-white/5 border-white/5 text-slate-200 hover:border-white/10"
                  }`}
                >
                  <div className={`h-4.5 w-4.5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                    isChecked ? "bg-emerald-500 border-emerald-400" : "border-white/20"
                  }`}>
                    {isChecked && <Check className="h-3 w-3 text-white stroke-[3px]" />}
                  </div>
                  <div className="text-[11px] leading-relaxed">
                    <p className={isChecked ? "line-through text-slate-500" : "text-white font-semibold"}>{task.label}</p>
                    <div className="flex gap-2 mt-1 font-mono text-[9px] text-slate-400">
                      <span>Owner: <b>{task.dept}</b></span>
                      <span>•</span>
                      <span className={task.priority === "CRITICAL" ? "text-rose-400" : "text-sky-400"}>{task.priority}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case "vendor_summary": {
      return (
        <div className="mt-3.5 p-3 rounded-xl bg-black/40 border border-purple-500/20 space-y-3 font-sans animate-fadeIn">
          <div className="flex items-center gap-1.5 text-purple-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <Cpu className="h-3.5 w-3.5 text-purple-400" />
            <span>Enterprise Covenants &amp; Vendor Risk Analysis</span>
          </div>
          <div className="text-[11px] leading-relaxed text-slate-300 space-y-2">
            <p>Our audit matrices show that active contracts fall under **two primary categories**:</p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="bg-white/5 p-2 rounded border border-white/5">
                <div className="font-mono text-[9px] text-purple-400 uppercase">TECHNOLOGY</div>
                <div className="font-bold text-white mt-1">$1.20M USD Exposure</div>
                <p className="text-[10px] text-slate-400 mt-1">Hosting commits with AWS. Transition to PAYG model carries 3.8x tariff risk.</p>
              </div>
              <div className="bg-white/5 p-2 rounded border border-white/5">
                <div className="font-mono text-[9px] text-purple-400 uppercase">FACILITIES</div>
                <div className="font-bold text-white mt-1">$1.30M USD Liability</div>
                <p className="text-[10px] text-slate-400 mt-1">Includes property master insurance and Bio-Lab air ventilation clearance.</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case "executive_report": {
      return (
        <div className="mt-3.5 p-3 rounded-xl bg-black/40 border border-sky-500/20 space-y-3 font-sans animate-fadeIn">
          <div className="flex items-center gap-1.5 text-sky-400 font-mono text-[10px] font-bold uppercase tracking-wider">
            <Building2 className="h-3.5 w-3.5 text-sky-400" />
            <span>Corporate Compliance Threat Report</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
            <div className="bg-slate-950/80 p-2 rounded-lg border border-white/5">
              <span className="text-slate-400 block text-[9px]">COMPLIANCE SCORE</span>
              <span className="text-xl font-black text-emerald-400 mt-1 block">91% SUCCESS</span>
            </div>
            <div className="bg-slate-950/80 p-2 rounded-lg border border-white/5">
              <span className="text-slate-400 block text-[9px]">FINANCIAL LIABILITIES</span>
              <span className="text-xl font-black text-rose-400 mt-1 block">$2.95M WEIGHTED</span>
            </div>
            <div className="col-span-2 bg-slate-950/80 p-2 rounded-lg border border-white/5">
              <span className="text-slate-400 block text-[9px]">EXECUTIVE DEFENSE SUMMARY</span>
              <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                The operations core suggests immediately clearing Lab Wing 3 air particulates within 48 hours to reopen commercial product development pipelines, minimizing lost business momentum.
              </p>
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
