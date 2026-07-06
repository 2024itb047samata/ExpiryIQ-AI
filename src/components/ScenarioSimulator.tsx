import React, { useState } from "react";
import { BusinessRecord } from "../types";
import { Sparkles, Play, ShieldAlert, Cpu, DollarSign, Ban, ShieldAlert as AlertIcon, RefreshCw, Layers } from "lucide-react";

interface ScenarioSimulatorProps {
  records: BusinessRecord[];
  playSound: (type: "hover" | "success" | "bubble" | "warning") => void;
}

export default function ScenarioSimulator({ records, playSound }: ScenarioSimulatorProps) {
  const [selectedRecordId, setSelectedRecordId] = useState<string>(records[0]?.id || "");
  const [daysLapsed, setDaysLapsed] = useState<number>(5);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<any | null>(null);

  const activeRecord = records.find(r => r.id === selectedRecordId);

  const handleRunSimulation = () => {
    if (!activeRecord) return;
    playSound("bubble");
    setIsSimulating(true);

    // Simulate escalating compliance, operational, and financial risk depending on daysLapsed
    setTimeout(() => {
      const baseExposure = activeRecord.financialValue;
      
      // Escalation factors depending on duration of lapse
      const financialEscalationFactor = 1 + (daysLapsed * 0.08); // +8% per day lapsed
      const simulatedFinancialFine = Math.round(baseExposure * 0.15 * financialEscalationFactor);
      const simulatedMsaLoss = activeRecord.status === "Critical" || activeRecord.status === "Expired" 
        ? baseExposure 
        : Math.round(baseExposure * 0.4);

      const totalSimulatedExposure = simulatedFinancialFine + simulatedMsaLoss;

      const continuityScore = Math.max(10, 100 - (activeRecord.aiAnalysis?.riskScore || 50) - (daysLapsed * 2.5));

      // Structural simulations depending on department & category
      let complianceViolation = "Potential state and federal license suspensions under local ordinances.";
      let operationalHalt = "Partial workflow disruption of the local department pipelines.";
      let legalPrecedent = "Breach of standard warranty terms in general corporate vendor agreements.";

      if (activeRecord.department === "Compliance" || activeRecord.category === "Compliance Audit") {
        complianceViolation = "Immediate breach of ISO 27001 Security standards and B2B Master Service Agreement commitments. Triggers standard 30-day corporate client right-to-terminate clauses.";
        operationalHalt = "Suspension of global sales onboarding pipelines. Mandatory customer security vetting audits triggered for active accounts.";
        legalPrecedent = "Direct litigation liability for security covenant false representations in active contracts.";
      } else if (activeRecord.department === "Facilities" || activeRecord.category === "Inspection") {
        complianceViolation = "Severe violation of Federal OSHA section 1910 air quality particulate clearance standards. Local city environment citation logged.";
        operationalHalt = "Immediate shut-down order of Laboratory Wing 3 research facilities. Complete freeze of Phase II clinical product testing pipelines.";
        legalPrecedent = "Breach of structural property lease agreements, risking lease acceleration penalties or facilities closure.";
      } else if (activeRecord.department === "IT") {
        complianceViolation = "Non-conformance with cloud infrastructure security logs requirements and data sovereignty acts.";
        operationalHalt = "AWS server compute throttling risk, developer staging environment lock-down, or sudden database query surge penalties.";
        legalPrecedent = "Unilateral service restriction from cloud platform teams for contractual commitment failure.";
      }

      setSimulationResult({
        recordTitle: activeRecord.title,
        daysLapsed,
        simulatedFinancialFine,
        simulatedMsaLoss,
        totalSimulatedExposure,
        continuityScore,
        complianceViolation,
        operationalHalt,
        legalPrecedent,
        suggestedMitigation: activeRecord.aiAnalysis?.alternativeVendorsOrSteps || "Engage alternative local providers and draft critical binder extensions."
      });

      playSound("warning");
      setIsSimulating(false);
    }, 600);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-[600px] flex flex-col md:flex-row gap-6 animate-fadeIn">
      {/* Visual background dots */}
      <div className="absolute inset-0 dots-bg opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-white/[0.005] pointer-events-none" />

      {/* Simulator Sandbox Knobs Form (left 40%) */}
      <div className="w-full md:w-80 shrink-0 border-r border-white/5 pr-4 flex flex-col h-full justify-between">
        <div className="space-y-4">
          <div className="pb-3 border-b border-white/5">
            <span className="text-[9px] font-mono text-rose-400 tracking-wider uppercase">THREAT TRAJECTORY PLOTTER</span>
            <h4 className="font-display font-bold text-white text-base mt-0.5">AI Scenario Sandbox</h4>
            <p className="text-xs text-slate-400 mt-1">Simulate operational &amp; financial failure consequences.</p>
          </div>

          {/* Record Selector */}
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Target Portfolio Asset</label>
            <select
              value={selectedRecordId}
              onChange={(e) => { playSound("hover"); setSelectedRecordId(e.target.value); }}
              className="w-full bg-[#0b0b12] border border-white/10 rounded-xl px-4 py-3 text-xs text-slate-200 focus:border-rose-500/50 outline-none cursor-pointer"
            >
              {records.map(r => (
                <option key={r.id} value={r.id}>
                  [{r.category}] {r.title}
                </option>
              ))}
            </select>
          </div>

          {/* Slider for days lapsed past expiration */}
          <div>
            <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-2">
              <span>SIMULATED DAYS LAPSED:</span>
              <span className="text-rose-400 font-bold">{daysLapsed} Days Past Due</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              value={daysLapsed}
              onChange={(e) => { playSound("hover"); setDaysLapsed(Number(e.target.value)); }}
              className="w-full accent-rose-500 bg-white/10 h-1.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-600 mt-1">
              <span>1 Day</span>
              <span>15 Days</span>
              <span>30 Days (Critical Max)</span>
            </div>
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={handleRunSimulation}
          disabled={isSimulating || !selectedRecordId}
          className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-amber-600 hover:from-rose-400 hover:to-amber-500 text-white font-mono text-xs font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-500/10 border border-white/10 disabled:opacity-50"
        >
          {isSimulating ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              RUNNING MONTE CARLO...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              SIMULATE LAPSING IMPACT
            </>
          )}
        </button>
      </div>

      {/* Simulator Results Cards Dashboard (right 60%) */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto">
        {simulationResult ? (
          <div className="flex-1 flex flex-col gap-4 animate-fadeIn">
            {/* Header Result */}
            <div className="pb-3 border-b border-white/5 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-[9px] font-mono text-rose-400 tracking-wider uppercase">STRESS MODEL EXTRAPOLATION RESULT</span>
                <h3 className="font-display font-bold text-white text-base mt-0.5">
                  Lapse Assessment: {simulationResult.recordTitle}
                </h3>
                <p className="text-xs text-rose-300 font-mono mt-0.5">
                  ⚠️ Status Simulation: {simulationResult.daysLapsed} Days Past-Expiration Default
                </p>
              </div>

              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-1.5 text-center">
                <span className="text-[8px] text-slate-400 font-mono block">CONTINUITY INDEX</span>
                <span className={`text-base font-bold font-mono ${
                  simulationResult.continuityScore < 30 ? "text-rose-500 animate-pulse" : "text-amber-500"
                }`}>
                  {simulationResult.continuityScore}% Optimal
                </span>
              </div>
            </div>

            {/* Simulated financial damage cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="bg-rose-500/5 rounded-xl p-3 border border-rose-500/15">
                <span className="text-[9px] text-rose-400 font-mono block uppercase">SIMULATED REGULATORY FINES</span>
                <span className="text-lg font-bold font-mono text-white mt-0.5 block">
                  ${simulationResult.simulatedFinancialFine.toLocaleString()} USD
                </span>
                <p className="text-[9px] text-rose-300/80 mt-0.5">Estimated state safety citation fee.</p>
              </div>

              <div className="bg-rose-500/5 rounded-xl p-3 border border-rose-500/15">
                <span className="text-[9px] text-rose-400 font-mono block uppercase">SIMULATED SALES CONTRACT LOSS</span>
                <span className="text-lg font-bold font-mono text-white mt-0.5 block">
                  ${simulationResult.simulatedMsaLoss.toLocaleString()} USD
                </span>
                <p className="text-[9px] text-rose-300/80 mt-0.5">Estimated high-value lead cancellations.</p>
              </div>
            </div>

            {/* Qualitative damage text assessments cards */}
            <div className="space-y-3 text-xs">
              <div className="flex gap-2.5 items-start p-3 bg-[#0a0a10] border border-white/5 rounded-xl">
                <ShieldAlert className="h-4.5 w-4.5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono text-[9px] font-bold block uppercase text-rose-400">COMPLIANCE &amp; CERTIFICATION BREACH</span>
                  <p className="text-slate-300 leading-relaxed mt-0.5 text-xs">{simulationResult.complianceViolation}</p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start p-3 bg-[#0a0a10] border border-white/5 rounded-xl">
                <Ban className="h-4.5 w-4.5 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono text-[9px] font-bold block uppercase text-orange-400">OPERATIONAL DOWNTIME HAZARD</span>
                  <p className="text-slate-300 leading-relaxed mt-0.5 text-xs">{simulationResult.operationalHalt}</p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start p-3 bg-[#0a0a10] border border-white/5 rounded-xl">
                <AlertIcon className="h-4.5 w-4.5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono text-[9px] font-bold block uppercase text-amber-400">LEGAL PRECEDENT LITIGATION RISK</span>
                  <p className="text-slate-300 leading-relaxed mt-0.5 text-xs">{simulationResult.legalPrecedent}</p>
                </div>
              </div>
            </div>

            {/* Tactical Recourse Backups mitigations */}
            <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/15 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-300 font-mono text-[9px] uppercase mb-1">
                <Cpu className="h-3.5 w-3.5" />
                <span>SANDBOX SUGGESTED ACTION PLAYBOOK</span>
              </div>
              <p className="text-emerald-100 leading-relaxed italic">
                "{simulationResult.suggestedMitigation}"
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3 bg-black/30 border border-white/5 rounded-xl h-full">
            <Cpu className="h-12 w-12 text-slate-700 animate-pulse" />
            <h4 className="font-semibold text-white text-sm">Threat Scenario Simulator</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Define simulated lapse variables using the slider on the left, then trigger the Monte Carlo sandbox computation engine to examine organizational impact.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
