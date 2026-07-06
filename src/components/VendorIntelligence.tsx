import React, { useState } from "react";
import { BusinessRecord } from "../types";
import { Sparkles, ShieldCheck, HelpCircle, Activity, Award, Briefcase, ChevronRight, TrendingUp, AlertTriangle, Users } from "lucide-react";

interface VendorIntelligenceProps {
  records: BusinessRecord[];
  onSelectRecord: (record: BusinessRecord) => void;
  playSound: (type: "hover" | "success" | "bubble") => void;
}

interface Vendor {
  id: string;
  name: string;
  category: "Infrastructure" | "Safety" | "Facilities" | "Consulting" | "Other";
  dependencyScore: number; // 1-100 (high = business critical dependency)
  relationshipHealth: number; // 1-100 (high = excellent)
  logoChar: string;
  description: string;
}

const VENDORS: Vendor[] = [
  { id: "v-aws", name: "Amazon Web Services", category: "Infrastructure", dependencyScore: 92, relationshipHealth: 88, logoChar: "A", description: "Primary enterprise cloud computing hosting." },
  { id: "v-osha", name: "OSHA Environmental Bureau", category: "Safety", dependencyScore: 95, relationshipHealth: 40, logoChar: "O", description: "Workplace hazard inspection and certification bureau." },
  { id: "v-mercer", name: "Mercer Property Brokerage", category: "Facilities", dependencyScore: 78, relationshipHealth: 95, logoChar: "M", description: "HQ building facilities master lease administrator." },
  { id: "v-aig", name: "AIG Corporate Insurance", category: "Facilities", dependencyScore: 82, relationshipHealth: 90, logoChar: "I", description: "Underwriters for facilities commercial liability." },
  { id: "v-deloitte", name: "Deloitte Risk Advisory", category: "Consulting", dependencyScore: 68, relationshipHealth: 85, logoChar: "D", description: "Annual compliance re-audits and SOC security governance." }
];

export default function VendorIntelligence({ records, onSelectRecord, playSound }: VendorIntelligenceProps) {
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(VENDORS[0]);

  // Connect vendor to specific records in our dashboard
  const getVendorRecords = (vendorName: string) => {
    return records.filter(r => 
      r.title.toLowerCase().includes(vendorName.toLowerCase().split(" ")[0]) ||
      r.description.toLowerCase().includes(vendorName.toLowerCase().split(" ")[0])
    );
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-[600px] flex flex-col md:flex-row gap-6 animate-fadeIn">
      {/* Background elements */}
      <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-white/[0.005] pointer-events-none" />

      {/* Vendor Directory List View (left 40%) */}
      <div className="w-full md:w-80 shrink-0 border-r border-white/5 pr-4 flex flex-col h-full overflow-y-auto">
        <div className="pb-3 border-b border-white/5 mb-4">
          <span className="text-[9px] font-mono text-indigo-400 tracking-wider uppercase">SUPPLIER RISK DIRECTORY</span>
          <h4 className="font-display font-bold text-white text-base mt-0.5">Strategic Vendors</h4>
          <p className="text-xs text-slate-400 mt-1">Review organizational third-party dependencies.</p>
        </div>

        <div className="space-y-2 flex-1 overflow-y-auto">
          {VENDORS.map(v => {
            const vRecords = getVendorRecords(v.name);
            const hasCritical = vRecords.some(r => r.status === "Critical" || r.status === "Expired");
            const isSelected = selectedVendor?.id === v.id;
            
            return (
              <div
                key={v.id}
                onClick={() => { playSound("hover"); setSelectedVendor(v); }}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected 
                    ? "bg-indigo-500/10 border-indigo-500/30 text-white" 
                    : "bg-[#08080f] border-white/5 hover:border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    isSelected ? "bg-indigo-600 text-white" : "bg-white/5 text-slate-300"
                  }`}>
                    {v.logoChar}
                  </div>
                  <div>
                    <span className="font-semibold text-xs block truncate max-w-[140px]">{v.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{v.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {hasCritical && (
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" title="Critical Active Lapses Detected" />
                  )}
                  <ChevronRight className="h-4 w-4 text-slate-600" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vendor Analytics View (right 60%) */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto">
        {selectedVendor ? (
          (() => {
            const vRecords = getVendorRecords(selectedVendor.name);
            
            return (
              <div className="flex-1 flex flex-col gap-4 animate-fadeIn">
                <div className="pb-3 border-b border-white/5 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <span className="text-[9px] font-mono text-indigo-400 tracking-wider uppercase">VENDOR SIGNATURE METRICS</span>
                    <h3 className="font-display font-bold text-white text-lg mt-0.5">{selectedVendor.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{selectedVendor.description}</p>
                  </div>
                  
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold self-start sm:self-auto ${
                    selectedVendor.relationshipHealth > 80 
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    Health: {selectedVendor.relationshipHealth}%
                  </span>
                </div>

                {/* Score stats grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">dependency rating</span>
                    <span className="text-xl font-bold font-mono text-white mt-1 block">
                      {selectedVendor.dependencyScore}/100
                    </span>
                    <p className="text-[9px] text-indigo-300 font-mono mt-0.5">
                      {selectedVendor.dependencyScore > 85 ? "Mission Critical" : "Support Tier"}
                    </p>
                  </div>

                  <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">active agreements</span>
                    <span className="text-xl font-bold font-mono text-white mt-1 block">
                      {vRecords.length} Documents
                    </span>
                    <p className="text-[9px] text-slate-500 font-mono mt-0.5">Mapped from portfolio</p>
                  </div>

                  <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">financial exposure</span>
                    <span className="text-xl font-bold font-mono text-rose-400 mt-1 block">
                      ${vRecords.reduce((sum, r) => sum + r.financialValue, 0).toLocaleString()}
                    </span>
                    <p className="text-[9px] text-rose-300/80 font-mono mt-0.5">Cumulative Liability</p>
                  </div>
                </div>

                {/* Connected active documents register */}
                <div className="flex-1 flex flex-col min-h-[180px]">
                  <span className="text-[9px] text-slate-400 font-mono block uppercase mb-2">Attached Contract covenants</span>
                  <div className="space-y-2 flex-1 overflow-y-auto max-h-[160px] pr-1">
                    {vRecords.length === 0 ? (
                      <div className="p-8 text-center bg-[#08080e] border border-white/5 rounded-xl">
                        <AlertTriangle className="h-6 w-6 text-amber-500 mx-auto mb-2" />
                        <p className="text-xs text-white font-semibold">No active documents detected for this vendor</p>
                        <p className="text-[11px] text-slate-400 mt-1">Add a new record containing the name "{selectedVendor.name}" to link them automatically.</p>
                      </div>
                    ) : (
                      vRecords.map(rec => (
                        <div
                          key={rec.id}
                          onClick={() => { playSound("bubble"); onSelectRecord(rec); }}
                          className="bg-[#0b0b13] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between"
                        >
                          <div>
                            <span className="font-semibold text-xs text-white block">{rec.title}</span>
                            <span className="text-[10px] text-slate-500 font-mono">Expires: {rec.expiryDate} | Dept: {rec.department}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono font-bold text-slate-300">${rec.financialValue.toLocaleString()}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono ${
                              rec.status === "Critical" || rec.status === "Expired" 
                                ? "bg-rose-500/15 text-rose-400" 
                                : "bg-emerald-500/15 text-emerald-400"
                            }`}>
                              {rec.status}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Compliance strategic playbook for the specific vendor */}
                <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 text-xs">
                  <div className="flex items-center gap-1.5 text-indigo-300 font-mono text-[9px] uppercase mb-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>AI VENDOR MITIGATION STRATEGY</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed italic">
                    {selectedVendor.id === "v-aws" && "Formulate structural hosting discounts by negotiating a 3-year enterprise Savings Plan. Redundancy fallback: maintain pricing portfolios with Azure GCP teams."}
                    {selectedVendor.id === "v-osha" && "Establish automatic daily laboratory air filtration particle logs to submit ahead of county health audits, reducing inspections hazard triggers."}
                    {selectedVendor.id === "v-mercer" && "HQ Lease structures contains critical property eviction clauses. Early lease renewal negotiation trigger set to 120 days pre-expiration."}
                    {selectedVendor.id === "v-aig" && "HQ facilities damage covenants contains multi-million liability. Competing premium quotes to be requested from Allianz/Chubb brokers by August."}
                    {selectedVendor.id === "v-deloitte" && "Expedite annual SOC 2 Type II audit checklist evidence continuous gathering program using modern automated auditing toolkits."}
                  </p>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-3">
            <Users className="h-10 w-10 text-indigo-500 animate-pulse" />
            <h4 className="font-semibold text-white text-sm">Vendor Performance Dashboard</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Select a strategic supplier from the directory list on the left to examine partnership scores, active contracts, liability weights, and compliance alternative playbooks.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
