import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  Calendar, 
  AlertTriangle, 
  DollarSign, 
  Activity, 
  FileText, 
  Search, 
  Plus, 
  Sparkles, 
  Send, 
  ChevronRight, 
  RefreshCw, 
  CheckCircle, 
  Layers, 
  Cpu, 
  TrendingUp, 
  HelpCircle, 
  Bell, 
  Briefcase, 
  Clock, 
  X, 
  Check, 
  Volume2, 
  VolumeX, 
  Info,
  Filter,
  Flame,
  Fingerprint,
  Zap
} from "lucide-react";
import { INITIAL_RECORDS } from "./initialData";
import { BusinessRecord, ChatMessage, AiAnalysisResult } from "./types";

// Import custom high-fidelity components
import StartupExperience from "./components/StartupExperience";
import ExecutiveHeader from "./components/ExecutiveHeader";
import ChatPayloads from "./components/ChatPayloads";

// New high-fidelity views
import DigitalTwin from "./components/DigitalTwin";
import ComplianceRadar from "./components/ComplianceRadar";
import VendorIntelligence from "./components/VendorIntelligence";
import RiskHeatMap from "./components/RiskHeatMap";
import ScenarioSimulator from "./components/ScenarioSimulator";
import CommandPalette from "./components/CommandPalette";
import BoardroomMode from "./components/BoardroomMode";

export default function App() {
  // Application State
  const [records, setRecords] = useState<BusinessRecord[]>(INITIAL_RECORDS);
  const [selectedRecord, setSelectedRecord] = useState<BusinessRecord | null>(INITIAL_RECORDS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  
  // Interactive New Record Modal State
  const [isNewRecordModalOpen, setIsNewRecordModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<BusinessRecord["category"]>("Contract");
  const [newDepartment, setNewDepartment] = useState<BusinessRecord["department"]>("Legal");
  const [newExpiryDate, setNewExpiryDate] = useState("");
  const [newFinancialValue, setNewFinancialValue] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // New visual command center tabs
  const [activeTab, setActiveTab] = useState<"cockpit" | "twin" | "radar" | "vendor" | "heatmap" | "simulator">("cockpit");
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isBoardroomMode, setIsBoardroomMode] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Startup Boot Sequence State
  const [isInitializing, setIsInitializing] = useState(true);

  // AI Chat Strategic Advisor State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "init-msg",
      role: "assistant",
      content: "Welcome to ExpiryIQ AI Strategic Advisor. I have mapped your business record portfolios. How can I assist you with enterprise risk exposure or strategic alternative planning today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(false);

  // Custom interactive payloads inside Chat history
  const [chatPayloads, setChatPayloads] = useState<Record<string, { type: string; data: any }>>({});

  // Notifications State
  const [notifications, setNotifications] = useState<{ id: string; text: string; type: "critical" | "warning" | "success" }[]>([
    { id: "notif-1", text: "OSHA Bio-Lab air filtration compliance has lapsed. Lab Wing 3 halted.", type: "critical" },
    { id: "notif-2", text: "SOC 2 Type II audit report expiration in 14 days.", type: "warning" }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Hover states for records and buttons
  const [hoveredRecordId, setHoveredRecordId] = useState<string | null>(null);
  const [activeChartDot, setActiveChartDot] = useState<number | null>(null);

  // Refs for tracking mouse/tilt animations
  const containerRef = useRef<HTMLDivElement>(null);

  // Synth sound design (Web Audio API)
  const playSound = (type: "hover" | "success" | "warning" | "bubble") => {
    if (!isSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "hover") {
        osc.frequency.setValueAtTime(1000, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      } else if (type === "success") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === "warning") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === "bubble") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch (e) {
      // Ignored if browser blocks audio
    }
  };

  // Cursor dynamic tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        containerRef.current.style.setProperty("--mouse-x", `${x}px`);
        containerRef.current.style.setProperty("--mouse-y", `${y}px`);
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Keyboard shortcut listener for Command Palette (Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        playSound("success");
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Compute stats
  const totalRecords = records.length;
  const criticalCount = records.filter(r => r.status === "Critical" || r.status === "Expired").length;
  const warningCount = records.filter(r => r.status === "Warning").length;
  const totalFinancialExposure = records.reduce((sum, r) => {
    if (r.status === "Expired" || r.status === "Critical") {
      return sum + r.financialValue;
    } else if (r.status === "Warning") {
      return sum + (r.financialValue * 0.5); // Risk weight 50%
    }
    return sum + (r.financialValue * 0.1); // Risk weight 10%
  }, 0);

  const averageRiskScore = Math.round(
    records.reduce((sum, r) => sum + (r.aiAnalysis?.riskScore || 0), 0) / (totalRecords || 1)
  );

  // Filters logic
  const filteredRecords = records.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "All" || r.category === categoryFilter;
    const matchesDept = departmentFilter === "All" || r.department === departmentFilter;
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    return matchesSearch && matchesCategory && matchesDept && matchesStatus;
  });

  // Execute immediate AI Risk modeling for existing records
  const handleAuditing = async (record: BusinessRecord) => {
    playSound("bubble");
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze-record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: record.title,
          category: record.category,
          expiryDate: record.expiryDate,
          department: record.department,
          financialValue: record.financialValue,
          description: record.description
        })
      });
      if (!response.ok) throw new Error("API analysis failed");
      const analysis: AiAnalysisResult = await response.json();

      // Determine updated status based on AI risk rating or expiration date
      let finalStatus: BusinessRecord["status"] = "Active";
      if (analysis.riskScore > 80) {
        finalStatus = "Critical";
      } else if (analysis.riskScore > 50) {
        finalStatus = "Warning";
      }

      const updated = records.map(r => r.id === record.id ? { ...r, aiAnalysis: analysis, status: finalStatus } : r);
      setRecords(updated);
      const match = updated.find(r => r.id === record.id);
      if (match) setSelectedRecord(match);
      
      setNotifications(prev => [
        { id: String(Date.now()), text: `AI Predictive model completed for "${record.title}". Calculated risk score: ${analysis.riskScore}%`, type: "success" },
        ...prev
      ]);
      playSound("success");
    } catch (err) {
      console.error(err);
      playSound("warning");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Create & Predict risk for a new Business Record
  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newExpiryDate || !newFinancialValue) return;
    setIsAnalyzing(true);
    playSound("bubble");

    try {
      // Call modern server-side API to generate real-time predictive risk metrics
      const response = await fetch("/api/analyze-record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          expiryDate: newExpiryDate,
          department: newDepartment,
          financialValue: Number(newFinancialValue),
          description: newDescription
        })
      });

      let aiAnalysis: AiAnalysisResult;
      let computedStatus: BusinessRecord["status"] = "Active";

      if (response.ok) {
        aiAnalysis = await response.json();
        if (aiAnalysis.riskScore > 80) computedStatus = "Critical";
        else if (aiAnalysis.riskScore > 50) computedStatus = "Warning";
      } else {
        // Fallback fallback prediction if API offline
        const daysToExpiry = Math.ceil((new Date(newExpiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        const estimatedExposure = Number(newFinancialValue) * 0.45;
        let score = 30;
        if (daysToExpiry < 10) { score = 92; computedStatus = "Critical"; }
        else if (daysToExpiry < 30) { score = 75; computedStatus = "Warning"; }
        else if (daysToExpiry < 90) { score = 48; }

        aiAnalysis = {
          riskScore: score,
          riskRating: score > 80 ? "Critical" : score > 50 ? "High" : "Low",
          businessImpact: `Automatic baseline prediction. Significant exposure to department ${newDepartment} operations.`,
          estimatedFinancialExposure: estimatedExposure,
          complianceRisk: "Under evaluation. Regulatory compliance audits advised.",
          operationalImpact: "Primary process continuity interruption warning.",
          aiRecommendations: [
            "Schedule administrative alignment review.",
            "Verify secondary provider redundancy options.",
            "Confirm corporate budget authorization parameters."
          ],
          suggestedActionDate: new Date(new Date(newExpiryDate).getTime() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          suggestedGracePeriod: 15,
          alternativeVendorsOrSteps: "Establish emergency broker validation options."
        };
      }

      const newRecord: BusinessRecord = {
        id: `rec-${Date.now()}`,
        title: newTitle,
        category: newCategory,
        department: newDepartment,
        expiryDate: newExpiryDate,
        financialValue: Number(newFinancialValue),
        description: newDescription,
        status: computedStatus,
        aiAnalysis: aiAnalysis
      };

      const updatedRecords = [newRecord, ...records];
      setRecords(updatedRecords);
      setSelectedRecord(newRecord);
      setIsNewRecordModalOpen(false);

      // Clean form
      setNewTitle("");
      setNewExpiryDate("");
      setNewFinancialValue("");
      setNewDescription("");

      setNotifications(prev => [
        { id: String(Date.now()), text: `New record "${newRecord.title}" successfully ingested with Predictive AI rating!`, type: "success" },
        ...prev
      ]);
      playSound("success");
    } catch (err) {
      console.error(err);
      playSound("warning");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Perform quick automated renewal
  const handleRenewRecord = (id: string) => {
    playSound("success");
    const updated = records.map(r => {
      if (r.id === id) {
        // Extend by 1 year
        const currentYear = new Date(r.expiryDate).getFullYear();
        const nextYearDate = r.expiryDate.replace(String(currentYear), String(currentYear + 1));
        return {
          ...r,
          status: "Renewed" as const,
          expiryDate: nextYearDate,
          aiAnalysis: r.aiAnalysis ? {
            ...r.aiAnalysis,
            riskScore: 10,
            riskRating: "Low",
            businessImpact: "Record renewed successfully. Zero imminent compliance or legal threat detected."
          } : undefined
        };
      }
      return r;
    });
    setRecords(updated);
    const updatedSelected = updated.find(r => r.id === id);
    if (updatedSelected) setSelectedRecord(updatedSelected);

    setNotifications(prev => [
      { id: String(Date.now()), text: `Record successfully extended to ${updatedSelected?.expiryDate}. Status: Renewed`, type: "success" },
      ...prev
    ]);
  };

  // Handle Export CSV
  const handleExportCSV = () => {
    playSound("success");
    const headers = ["ID", "Title", "Category", "Department", "Expiry Date", "Financial Value (USD)", "Status", "Risk Score"];
    const rows = records.map(r => [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      r.category,
      r.department,
      r.expiryDate,
      r.financialValue,
      r.status,
      r.aiAnalysis?.riskScore || "N/A"
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `expiry_iq_executive_compliance_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Local Intent parser for AI Strategic Advisor
  const getSpecialAiResponse = (input: string) => {
    const query = input.toLowerCase();
    
    if (query.includes("critical") || query.includes("highest risk")) {
      return {
        type: "critical_records",
        text: `Based on ExpiryIQ real-time analysis, there are currently **${criticalCount} critical liabilities** requiring immediate executive attention. Here is the threat prioritization table and direct mitigation actions:`,
        data: records
      };
    }
    
    if (query.includes("next month") || query.includes("expires next") || query.includes("timeline")) {
      return {
        type: "upcoming_renewals",
        text: "Our cognitive forecasting model has parsed all active portfolios. Here is the timeline matrix of upcoming renewals, risk index ratings, and targeted grace periods:",
        data: records
      };
    }
    
    if (query.includes("department") || query.includes("dept") || query.includes("highest operational risk")) {
      return {
        type: "department_risk",
        text: "Analyzing cumulative operational and financial risk indices across all enterprise business departments. **Facilities and Compliance** represent the largest immediate regulatory exposure portfolios:",
        data: records
      };
    }

    if (query.includes("prioritize") || query.includes("today") || query.includes("checklist") || query.includes("action plan")) {
      return {
        type: "management_checklist",
        text: "I have formulated an executive immediate-action plan based on risk scoring, regulatory penalty proximity, and operational impact criteria:",
        data: records
      };
    }
    
    if (query.includes("summarize") || query.includes("vendor") || query.includes("contract")) {
      return {
        type: "vendor_summary",
        text: "Parsing enterprise contractual covenants. We have detected structural pricing changes and operational liabilities if primary agreements are allowed to fall back to pay-as-you-go tiers:",
        data: records
      };
    }

    if (query.includes("executive") || query.includes("briefing") || query.includes("report")) {
      return {
        type: "executive_report",
        text: "Generating a real-time Corporate Compliance & Operational Threat Assessment Report for the Board of Directors:",
        data: records
      };
    }

    return null;
  };

  // AI Strategic Advisor Chat Submit
  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userPrompt = chatInput;
    const userMsgId = `chat-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: userPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsChatTyping(true);
    playSound("bubble");

    // Detect and execute AI Copilot Application Control Commands
    const query = userPrompt.toLowerCase();
    let copilotFeedback = "";

    if (query.includes("filter to operations") || query.includes("show operations") || query.includes("operations department")) {
      setDepartmentFilter("Operations");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Operations department.";
    } else if (query.includes("show legal") || query.includes("legal department") || query.includes("filter to legal")) {
      setDepartmentFilter("Legal");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Legal department.";
    } else if (query.includes("show finance") || query.includes("finance department") || query.includes("filter to finance")) {
      setDepartmentFilter("Finance");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Finance department.";
    } else if (query.includes("show compliance") || query.includes("compliance department") || query.includes("filter to compliance")) {
      setDepartmentFilter("Compliance");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Compliance department.";
    } else if (query.includes("show contracts") || query.includes("filter to contracts") || query.includes("contracts")) {
      setCategoryFilter("Contract");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Contracts category.";
    } else if (query.includes("show licenses") || query.includes("filter to licenses") || query.includes("licenses")) {
      setCategoryFilter("License");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Licenses category.";
    } else if (query.includes("show critical") || query.includes("filter to critical") || query.includes("critical records")) {
      setStatusFilter("Critical");
      copilotFeedback = "🔄 [Copilot Control Active]: Filtered portfolio view to Critical compliance status.";
    } else if (query.includes("reset filter") || query.includes("clear filter") || query.includes("show all")) {
      setDepartmentFilter("All");
      setCategoryFilter("All");
      setStatusFilter("All");
      setSearchQuery("");
      copilotFeedback = "🔄 [Copilot Control Active]: Reset all portfolio search and filter criteria.";
    } else if (query.includes("open cockpit") || query.includes("show cockpit") || query.includes("cockpit console")) {
      setActiveTab("cockpit");
      copilotFeedback = "🔄 [Copilot Control Active]: Navigated console view to Cockpit Console.";
    } else if (query.includes("open digital twin") || query.includes("show digital twin") || query.includes("twin mesh")) {
      setActiveTab("twin");
      copilotFeedback = "🔄 [Copilot Control Active]: Navigated console view to Digital Twin Mesh.";
    } else if (query.includes("open compliance radar") || query.includes("show compliance radar") || query.includes("radar")) {
      setActiveTab("radar");
      copilotFeedback = "🔄 [Copilot Control Active]: Navigated console view to Compliance Radar.";
    } else if (query.includes("open vendor scorecard") || query.includes("show vendor scorecard") || query.includes("vendor scorecard") || query.includes("vendor")) {
      setActiveTab("vendor");
      copilotFeedback = "🔄 [Copilot Control Active]: Navigated console view to Vendor Risk Scorecard.";
    } else if (query.includes("open sandbox") || query.includes("show sandbox") || query.includes("scenario sandbox")) {
      setActiveTab("sandbox");
      copilotFeedback = "🔄 [Copilot Control Active]: Navigated console view to AI Scenario Sandbox.";
    } else if (query.includes("generate report") || query.includes("open board report") || query.includes("board report")) {
      setShowReportModal(true);
      copilotFeedback = "🔄 [Copilot Control Active]: Generated and opened Board-Ready Compliance Report.";
    } else if (query.includes("export csv") || query.includes("trigger export") || query.includes("download csv")) {
      // Trigger export
      setTimeout(() => {
        handleExportCSV();
      }, 500);
      copilotFeedback = "🔄 [Copilot Control Active]: Triggered global CSV portfolio register download.";
    }

    // Detect if user is requesting a custom interactive widget
    const customIntent = getSpecialAiResponse(userPrompt);

    try {
      const response = await fetch("/api/chat-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          records: records
        })
      });

      if (!response.ok) throw new Error("Advisor API failed");
      const data = await response.json();
      
      const assistantMsgId = `chat-${Date.now()}-ai`;
      const finalReply = copilotFeedback 
        ? `${copilotFeedback}\n\n${data.reply}` 
        : data.reply;

      setChatMessages(prev => [...prev, {
        id: assistantMsgId,
        role: "assistant",
        content: finalReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      if (customIntent) {
        setChatPayloads(prev => ({
          ...prev,
          [assistantMsgId]: { type: customIntent.type, data: customIntent.data }
        }));
      }

      playSound("success");
    } catch (err) {
      console.error(err);
      const assistantMsgId = `chat-${Date.now()}-err`;
      
      // Fallback text matching custom intent, or default high-end error answer
      let fallbackText = customIntent 
        ? customIntent.text 
        : "I encountered a high-volume network security latency issue. However, analyzing your records offline indicates that we should prioritize renewing the **OSHA Bio-Lab air filtration compliance** immediately, followed by the **SOC 2 Type II Security Audit** within 10 days to avert a cumulative financial exposure of over **$2.95M USD**.";

      if (copilotFeedback) {
        fallbackText = `${copilotFeedback}\n\n${fallbackText}`;
      }

      setChatMessages(prev => [...prev, {
        id: assistantMsgId,
        role: "assistant",
        content: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      if (customIntent) {
        setChatPayloads(prev => ({
          ...prev,
          [assistantMsgId]: { type: customIntent.type, data: customIntent.data }
        }));
      } else {
        // Default to showing critical task checklist on error if no specific intent
        setChatPayloads(prev => ({
          ...prev,
          [assistantMsgId]: { type: "management_checklist", data: records }
        }));
      }

      playSound("warning");
    } finally {
      setIsChatTyping(false);
    }
  };

  // Quick pre-populated Advisor Prompts
  const handleQuickPrompt = (text: string) => {
    setChatInput(text);
    setTimeout(() => {
      const btn = document.getElementById("chat-submit-btn");
      if (btn) btn.click();
    }, 100);
  };

  // Scroll to dashboard
  const scrollToDashboard = () => {
    const el = document.getElementById("executive-cockpit");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Area chart data simulation matching records
  const chartData = [
    { label: "Today", value: records.filter(r => r.status === "Expired").reduce((sum, r) => sum + r.financialValue, 0) },
    { label: "7 Days", value: records.filter(r => {
      const diff = Math.ceil((new Date(r.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
      return diff <= 7 && r.status !== "Renewed";
    }).reduce((sum, r) => sum + r.financialValue, 0) },
    { label: "14 Days", value: records.filter(r => {
      const diff = Math.ceil((new Date(r.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
      return diff <= 14 && r.status !== "Renewed";
    }).reduce((sum, r) => sum + r.financialValue, 0) },
    { label: "30 Days", value: records.filter(r => {
      const diff = Math.ceil((new Date(r.expiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
      return diff <= 30 && r.status !== "Renewed";
    }).reduce((sum, r) => sum + r.financialValue, 0) },
    { label: "60 Days", value: records.filter(r => r.status !== "Renewed").reduce((sum, r) => sum + r.financialValue, 0) }
  ];

  if (isInitializing) {
    return <StartupExperience onComplete={() => setIsInitializing(false)} playSound={playSound} />;
  }

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-[#05050a] text-slate-100 font-sans selection:bg-sky-500 selection:text-white relative overflow-hidden"
    >
      {/* Immersive radial glows and dots mesh */}
      <div className="absolute inset-0 radial-glow pointer-events-none z-0 opacity-80" />
      <div className="absolute inset-0 dots-bg opacity-15 pointer-events-none z-0" />
      
      {/* Floating orbital ambient lights */}
      <div className="absolute -top-[300px] -left-[200px] w-[700px] h-[700px] bg-gradient-to-br from-sky-500/10 via-indigo-500/5 to-transparent rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-[400px] -right-[350px] w-[800px] h-[800px] bg-gradient-to-bl from-cyan-500/10 via-purple-500/5 to-transparent rounded-full blur-[120px] pointer-events-none" />

      {/* Futuristic laser scanning light sweep line */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-sky-400/40 to-transparent animate-streak pointer-events-none" />

      {/* PREMIUM ENTERPRISE HEADER */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/25 ring-1 ring-white/20">
            <Shield className="h-5 w-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-xl tracking-tight text-white">ExpiryIQ</span>
              <span className="bg-gradient-to-r from-sky-400 to-indigo-400 text-transparent bg-clip-text font-mono text-[10px] uppercase tracking-widest font-bold border border-sky-500/20 px-1.5 py-0.5 rounded">AI Platform</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">SECURE BUSINESS RECORD INTELLIGENCE</p>
          </div>
        </div>

        {/* Global Controls & Status */}
        <div className="flex items-center gap-4">
          {/* Command Search Bar Shortcut */}
          <button 
            onClick={() => { playSound("success"); setIsCommandPaletteOpen(true); }}
            className="p-2 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 font-mono text-xs"
            title="Open Interactive Command Palette (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden lg:inline bg-white/10 text-slate-400 px-1 rounded text-[9px]">⌘K</kbd>
          </button>

          {/* Boardroom Presentation Toggle */}
          <button 
            onClick={() => { playSound("success"); setIsBoardroomMode(!isBoardroomMode); }}
            className={`p-2 rounded-lg border transition-all flex items-center gap-1.5 font-mono text-xs cursor-pointer ${
              isBoardroomMode 
                ? "bg-rose-500/15 border-rose-500/30 text-rose-400" 
                : "border-white/10 hover:border-white/20 text-slate-300"
            }`}
            title="Toggle Executive Boardroom Mode"
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isBoardroomMode ? "Exit Boardroom" : "Boardroom Mode"}</span>
          </button>

          {/* Sound Synthesizer toggle */}
          <button 
            onClick={() => {
              setIsSoundEnabled(!isSoundEnabled);
              setTimeout(() => playSound("success"), 50);
            }}
            className={`p-2 rounded-lg border transition-all flex items-center gap-1.5 font-mono text-xs cursor-pointer ${
              isSoundEnabled 
                ? "bg-sky-500/15 border-sky-500/30 text-sky-400" 
                : "border-white/10 hover:border-white/20 text-slate-400"
            }`}
            title="Toggle HD Synthesizer Feedback Sound Effects"
          >
            {isSoundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isSoundEnabled ? "HD Synth ON" : "HD Synth OFF"}</span>
          </button>

          {/* Real-Time Security Logs Terminal Status */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/40 border border-emerald-500/20 text-emerald-400 font-mono text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI SECURE AGENT ONLINE</span>
          </div>

          {/* Alerts Bell Dropdown */}
          <div className="relative">
            <button 
              onClick={() => { playSound("hover"); setShowNotifications(!showNotifications); }}
              className="p-2.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 text-slate-200 hover:text-white transition-all relative cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Notification Dropdown Container */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 glass-panel border border-white/10 rounded-xl p-4 shadow-2xl z-50 animate-fadeIn text-sm">
                <div className="flex items-center justify-between pb-2 border-b border-white/5 mb-2">
                  <span className="font-semibold text-white font-display">System Alerts</span>
                  <button 
                    onClick={() => setNotifications([])} 
                    className="text-xs text-sky-400 hover:text-sky-300"
                  >
                    Clear All
                  </button>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No active system alerts.</p>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        className={`p-2.5 rounded-lg border text-xs flex gap-2 ${
                          notif.type === "critical" 
                            ? "bg-rose-500/10 border-rose-500/20 text-rose-300" 
                            : notif.type === "warning" 
                            ? "bg-amber-500/10 border-amber-500/20 text-amber-300" 
                            : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        <div className="mt-0.5 font-bold">•</div>
                        <div>{notif.text}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* PREMIUM EXECUTIVE COMMAND CENTER HEADER & KPI CARDS */}
      <main id="executive-cockpit" className="max-w-7xl mx-auto px-6 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 relative">
        <div className="lg:col-span-12">
          <ExecutiveHeader 
            records={records}
            onStartTracking={scrollToDashboard}
            playSound={playSound}
            isBoardroomMode={isBoardroomMode}
            setIsBoardroomMode={setIsBoardroomMode}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            setIsNewRecordModalOpen={setIsNewRecordModalOpen}
            showReportModal={showReportModal}
            setShowReportModal={setShowReportModal}
            handleExportCSV={handleExportCSV}
          />
        </div>

        {/* VISUAL COMMAND CENTER NAVIGATION TABS Selector Bar */}
        <div className="lg:col-span-12 bg-white/[0.02] border border-white/5 p-1 rounded-xl flex flex-wrap gap-1 w-full relative z-10">
          <button
            onClick={() => { playSound("success"); setActiveTab("cockpit"); }}
            onMouseEnter={() => playSound("hover")}
            className={`flex-1 min-w-[120px] px-3 py-2.5 rounded-lg text-xs font-semibold font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "cockpit"
                ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-500/30 text-sky-400 font-bold"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            📊 Cockpit Console
          </button>
          <button
            onClick={() => { playSound("success"); setActiveTab("twin"); }}
            onMouseEnter={() => playSound("hover")}
            className={`flex-1 min-w-[120px] px-3 py-2.5 rounded-lg text-xs font-semibold font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "twin"
                ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-500/30 text-sky-400 font-bold"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            🌐 Digital Twin Mesh
          </button>
          <button
            onClick={() => { playSound("success"); setActiveTab("radar"); }}
            onMouseEnter={() => playSound("hover")}
            className={`flex-1 min-w-[120px] px-3 py-2.5 rounded-lg text-xs font-semibold font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "radar"
                ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-500/30 text-sky-400 font-bold"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            📡 Compliance Radar
          </button>
          <button
            onClick={() => { playSound("success"); setActiveTab("vendor"); }}
            onMouseEnter={() => playSound("hover")}
            className={`flex-1 min-w-[120px] px-3 py-2.5 rounded-lg text-xs font-semibold font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "vendor"
                ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-500/30 text-sky-400 font-bold"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            🤝 Vendor Sourcing
          </button>
          <button
            onClick={() => { playSound("success"); setActiveTab("heatmap"); }}
            onMouseEnter={() => playSound("hover")}
            className={`flex-1 min-w-[120px] px-3 py-2.5 rounded-lg text-xs font-semibold font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "heatmap"
                ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-500/30 text-sky-400 font-bold"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            🧮 Risk Heat Map
          </button>
          <button
            onClick={() => { playSound("success"); setActiveTab("simulator"); }}
            onMouseEnter={() => playSound("hover")}
            className={`flex-1 min-w-[120px] px-3 py-2.5 rounded-lg text-xs font-semibold font-mono tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "simulator"
                ? "bg-gradient-to-r from-sky-500/15 to-indigo-500/15 border border-sky-500/30 text-sky-400 font-bold"
                : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            🔮 AI Scenario Sandbox
          </button>
        </div>

        {activeTab === "cockpit" ? (
          <>
            {/* LEFT COLUMN: BLOOMBERG-STYLE RECORD EXPLORER (lg:col-span-8) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
            
            {/* Holographic operational scanning line */}
            <div className="absolute inset-0 bg-white/[0.01] pointer-events-none" />
            <div className="absolute left-0 right-0 h-0.5 scanning-bar pointer-events-none opacity-30" />

            {/* Table Header Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/5">
              <div>
                <h3 className="font-display font-bold text-lg text-white">Enterprise Lifecycle Register</h3>
                <p className="text-xs text-slate-400">Manage, model, and extend operational certification and security covenants.</p>
              </div>

              {/* Add New Record Trigger Button */}
              <button 
                onClick={() => { playSound("success"); setIsNewRecordModalOpen(true); }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold font-mono tracking-wider shadow-lg shadow-sky-500/15 transition-all hover:scale-[1.02] cursor-pointer border border-white/10"
              >
                <Plus className="h-4 w-4" /> ADD RECORD &amp; MODEL RISK
              </button>
            </div>

            {/* Dynamic Interactive Filters */}
            <div className="flex flex-wrap items-center gap-3.5 my-5 p-3 rounded-xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono mr-1">
                <Filter className="h-3.5 w-3.5" />
                <span>Filters:</span>
              </div>

              {/* Category selector */}
              <select 
                value={categoryFilter} 
                onChange={(e) => { playSound("hover"); setCategoryFilter(e.target.value); }}
                className="bg-[#0b0b12] border border-white/10 rounded-lg text-xs text-slate-300 px-3 py-1.5 focus:border-sky-500/50 outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Contract">Contract</option>
                <option value="Insurance">Insurance</option>
                <option value="License">License</option>
                <option value="Inspection">Inspection</option>
                <option value="Compliance Audit">Compliance Audit</option>
                <option value="Tax Filing">Tax Filing</option>
                <option value="Permit">Permit</option>
              </select>

              {/* Department Selector */}
              <select 
                value={departmentFilter} 
                onChange={(e) => { playSound("hover"); setDepartmentFilter(e.target.value); }}
                className="bg-[#0b0b12] border border-white/10 rounded-lg text-xs text-slate-300 px-3 py-1.5 focus:border-sky-500/50 outline-none cursor-pointer"
              >
                <option value="All">All Departments</option>
                <option value="Legal">Legal</option>
                <option value="HR">HR</option>
                <option value="Operations">Operations</option>
                <option value="Finance">Finance</option>
                <option value="IT">IT</option>
                <option value="Compliance">Compliance</option>
                <option value="Facilities">Facilities</option>
                <option value="Procurement">Procurement</option>
              </select>

              {/* Status Selector */}
              <select 
                value={statusFilter} 
                onChange={(e) => { playSound("hover"); setStatusFilter(e.target.value); }}
                className="bg-[#0b0b12] border border-white/10 rounded-lg text-xs text-slate-300 px-3 py-1.5 focus:border-sky-500/50 outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
                <option value="Expired">Expired</option>
                <option value="Renewed">Renewed</option>
              </select>

              {/* Search Box */}
              <div className="ml-auto w-full md:w-48 relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search portfolio..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0b0b12] border border-white/10 rounded-lg text-xs text-slate-300 pl-8 pr-3 py-1.5 placeholder:text-slate-600 focus:border-sky-500/50 outline-none"
                />
              </div>
            </div>

            {/* List & Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4 font-normal">Business Record Title</th>
                    <th className="py-3 px-4 font-normal">Category</th>
                    <th className="py-3 px-4 font-normal">Department</th>
                    <th className="py-3 px-4 font-normal">Expiration</th>
                    <th className="py-3 px-4 font-normal text-right">Exposure / Value</th>
                    <th className="py-3 px-4 font-normal text-right">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <HelpCircle className="h-8 w-8 text-slate-600 animate-bounce" />
                          <p className="font-semibold text-white">No enterprise records match active filters.</p>
                          <p className="text-xs">Adjust your search criteria or register a new corporate record.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map(record => {
                      const isSelected = selectedRecord?.id === record.id;
                      const isOverdue = new Date(record.expiryDate).getTime() < new Date().getTime() && record.status !== "Renewed";
                      
                      return (
                        <tr 
                          key={record.id}
                          onClick={() => { playSound("hover"); setSelectedRecord(record); }}
                          onMouseEnter={() => setHoveredRecordId(record.id)}
                          onMouseLeave={() => setHoveredRecordId(null)}
                          style={{
                            transform: hoveredRecordId === record.id ? "scale(1.006) translateZ(1px)" : "none",
                            transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
                          }}
                          className={`hover:bg-white/[0.02] transition-colors cursor-pointer ${
                            isSelected ? "bg-sky-500/5 border-l-2 border-sky-400" : ""
                          }`}
                        >
                          <td className="py-4 px-4">
                            <div className="font-semibold text-white text-sm">{record.title}</div>
                            <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">{record.description || "No context description uploaded."}</div>
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-300 font-mono">
                            {record.category}
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-400">
                            {record.department}
                          </td>
                          <td className="py-4 px-4 text-xs">
                            <div className={`font-mono font-medium ${isOverdue ? "text-rose-400" : "text-slate-300"}`}>
                              {record.expiryDate}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {isOverdue ? "Lapsed / Suspended" : "Standard Timeline"}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs text-right font-mono font-semibold text-white">
                            ${record.financialValue.toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-mono ${
                              record.status === "Critical" || record.status === "Expired"
                                ? "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                                : record.status === "Warning"
                                ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                                : record.status === "Renewed"
                                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                                : "bg-sky-500/10 text-sky-300 border border-sky-500/20"
                            }`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${
                                record.status === "Critical" || record.status === "Expired"
                                  ? "bg-rose-400 animate-ping"
                                  : record.status === "Warning"
                                  ? "bg-amber-400"
                                  : "bg-emerald-400"
                              }`} />
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>

          {/* DYNAMIC PIPELINE CHART GRAPH WIDGET (NEW SECTION) */}
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
              <div>
                <span className="text-[9px] text-indigo-400 font-mono tracking-widest uppercase">PREDICTIVE ANALYTICS</span>
                <h3 className="font-display font-bold text-base text-white mt-0.5">30-Day Expiry Liability Pipeline</h3>
              </div>
              <div className="flex gap-2 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-slate-400"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Financial Exposures</span>
              </div>
            </div>

            {/* Custom Interactive SVG Chart representating Pipeline Liabilities */}
            <div className="relative h-44 flex items-end justify-between font-mono text-[10px] text-slate-400 px-6 pt-2">
              <svg className="absolute inset-0 w-full h-full px-6" viewBox="0 0 400 120" preserveAspectRatio="none">
                {/* Background Grid Lines */}
                <line x1="0" y1="30" x2="400" y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="60" x2="400" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="90" x2="400" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                
                {/* SVG Area Fill Gradient */}
                <path 
                  d={`M 0 120 L 0 ${120 - (chartData[0].value/4000000)*100} L 100 ${120 - (chartData[1].value/4000000)*100} L 200 ${120 - (chartData[2].value/4000000)*100} L 300 ${120 - (chartData[3].value/4000000)*100} L 400 ${120 - (chartData[4].value/4000000)*100} L 400 120 Z`}
                  fill="url(#area-gradient)"
                  className="transition-all duration-1000"
                />

                {/* SVG Line path */}
                <path 
                  d={`M 0 ${120 - (chartData[0].value/4000000)*100} L 100 ${120 - (chartData[1].value/4000000)*100} L 200 ${120 - (chartData[2].value/4000000)*100} L 300 ${120 - (chartData[3].value/4000000)*100} L 400 ${120 - (chartData[4].value/4000000)*100}`}
                  fill="none"
                  stroke="rgba(99, 102, 241, 0.8)"
                  strokeWidth="2.5"
                  className="transition-all duration-1000"
                />

                <defs>
                  <linearGradient id="area-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(99, 102, 241, 0.3)" />
                    <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Dynamic Interactive Dot Coordinates */}
              {chartData.map((data, idx) => (
                <div 
                  key={idx}
                  onMouseEnter={() => { playSound("hover"); setActiveChartDot(idx); }}
                  onMouseLeave={() => setActiveChartDot(null)}
                  className="flex flex-col items-center z-10 cursor-pointer relative"
                  style={{ width: "20%" }}
                >
                  <div className="absolute bottom-16 flex flex-col items-center">
                    {/* Floating Info Popup card */}
                    {activeChartDot === idx && (
                      <div className="bg-slate-950/95 border border-white/10 p-1.5 rounded-lg text-[9px] font-bold text-white shadow-xl whitespace-nowrap mb-1 animate-zoomIn">
                        Exposure: ${(data.value / 1000).toFixed(0)}K
                      </div>
                    )}
                    <span className={`h-3 w-3 rounded-full border-2 border-indigo-400 bg-slate-950 transition-all ${
                      activeChartDot === idx ? "scale-125 bg-indigo-500 shadow-lg shadow-indigo-500/50" : ""
                    }`} />
                  </div>
                  <span className="mt-2 text-slate-500">{data.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI CHAT STRATEGIC ADVISOR (INTEGRATED LOWER MODULE) */}
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col h-[520px]">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Cpu className="h-32 w-32 text-indigo-400" />
            </div>

            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">ExpiryIQ Strategic Advisory</h3>
                  <p className="text-xs text-slate-400 font-mono">PORTFOLIO EXPOSURE STRESS TEST CHAT</p>
                </div>
              </div>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider">SECURE END-TO-END PROXY</span>
            </div>

            {/* Advisory Chat history */}
            <div className="flex-1 overflow-y-auto space-y-4 p-4 min-h-[220px] max-h-[300px]">
              {chatMessages.map(msg => (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ring-1 ${
                    msg.role === "user" 
                      ? "bg-sky-500 text-white ring-sky-300/20" 
                      : "bg-indigo-600 text-white ring-indigo-300/20"
                  }`}>
                    {msg.role === "user" ? "ME" : "IQ"}
                  </div>
                  <div className={`p-3.5 rounded-2xl text-sm relative ${
                    msg.role === "user" 
                      ? "bg-sky-500/10 border border-sky-500/20 text-sky-100 rounded-tr-none" 
                      : "bg-[#0b0b13] border border-white/10 text-slate-200 rounded-tl-none"
                  }`}>
                    <p className="leading-relaxed whitespace-pre-wrap font-sans text-xs sm:text-sm">{msg.content}</p>
                    
                    {/* Render custom embedded interactive payloads */}
                    {chatPayloads[msg.id] && (
                      <ChatPayloads 
                        payload={chatPayloads[msg.id]} 
                        onRenewRecord={handleRenewRecord} 
                        playSound={playSound}
                      />
                    )}

                    <span className="block text-[9px] text-slate-500 mt-1.5 font-mono text-right">{msg.timestamp}</span>
                  </div>
                </div>
              ))}

              {isChatTyping && (
                <div className="flex gap-3 max-w-[80%] mr-auto items-center">
                  <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs animate-bounce">
                    IQ
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#0b0b13] border border-white/5 text-slate-400 text-xs flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                    Analyzing portfolio compliance guidelines and exposures...
                  </div>
                </div>
              )}
            </div>

            {/* Pre-populated strategic question suggestions */}
            <div className="p-3 bg-[#030307]/80 border border-white/5 rounded-xl mb-3">
              <span className="text-[10px] text-indigo-400 font-mono tracking-wider block mb-2 uppercase">STRATEGIC PREDICTIVE COMMAND CENTER:</span>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => handleQuickPrompt("Show all critical records and priority exposures")}
                  className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 px-2.5 py-1 rounded-lg transition-all text-left cursor-pointer"
                >
                  "Stress test active critical risks"
                </button>
                <button 
                  onClick={() => handleQuickPrompt("What expires next month in our business register?")}
                  className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 px-2.5 py-1 rounded-lg transition-all text-left cursor-pointer"
                >
                  "August / Next Month Renewals"
                </button>
                <button 
                  onClick={() => handleQuickPrompt("Which department has the highest operational risk?")}
                  className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 px-2.5 py-1 rounded-lg transition-all text-left cursor-pointer"
                >
                  "Calculate departmental threat weights"
                </button>
                <button 
                  onClick={() => handleQuickPrompt("What should management prioritize today? Action plan checklist")}
                  className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 px-2.5 py-1 rounded-lg transition-all text-left cursor-pointer"
                >
                  "Formulate immediate strategic checklist"
                </button>
              </div>
            </div>

            {/* Input bar */}
            <form onSubmit={handleSendChatMessage} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Ask ExpiryIQ Advisor about legal risk mitigation or backup vendors..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-500/50 outline-none"
              />
              <button 
                type="submit"
                id="chat-submit-btn"
                disabled={isChatTyping}
                className="px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center transition-all shadow-md hover:scale-[1.02] cursor-pointer shrink-0 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: DETAIL AI AUDIT PANEL & RECOMMENDATIONS (lg:col-span-4) */}
        <div className="lg:col-span-4">
          <div className="glass-panel rounded-2xl p-6 sticky top-24 relative overflow-hidden flex flex-col gap-5 min-h-[500px]">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Shield className="h-40 w-40 text-sky-400" />
            </div>

            {selectedRecord ? (
              <>
                {/* Panel Title & Selected Asset */}
                <div className="flex items-start justify-between pb-4 border-b border-white/5">
                  <div>
                    <span className="text-[10px] text-sky-400 font-mono tracking-widest uppercase">REAL-TIME RISK AUDIT</span>
                    <h3 className="font-display font-bold text-base text-white mt-0.5">{selectedRecord.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-1">Managed by <span className="text-slate-300 font-semibold">{selectedRecord.department}</span> Department</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                    selectedRecord.status === "Critical" || selectedRecord.status === "Expired"
                      ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                      : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  }`}>
                    {selectedRecord.category}
                  </span>
                </div>

                {/* AI Auditing / Risk Engine Controls */}
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-sky-500/10 to-indigo-500/10 border border-sky-400/20 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-sky-400" />
                    <div>
                      <span className="text-xs font-mono font-bold text-sky-300 block">AI Stress Modeler</span>
                      <p className="text-[10px] text-slate-400">Calculate liabilities in real-time</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleAuditing(selectedRecord)}
                    disabled={isAnalyzing}
                    className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-mono text-[11px] font-bold tracking-wider transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 border border-white/10"
                  >
                    <RefreshCw className={`h-3 w-3 ${isAnalyzing ? "animate-spin" : ""}`} />
                    {isAnalyzing ? "MODELING" : "RUN MODEL"}
                  </button>
                </div>

                {/* Selected Record Information & AI Result */}
                {selectedRecord.aiAnalysis ? (
                  <div className="space-y-4 text-xs">
                    
                    {/* Gauge Chart & Liability Value */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                        <span className="text-[9px] text-slate-400 font-mono uppercase block">AI RISK INDEX</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className={`text-2xl font-bold ${
                            selectedRecord.aiAnalysis.riskScore > 80 
                              ? "text-rose-400 animate-pulse" 
                              : selectedRecord.aiAnalysis.riskScore > 50 
                              ? "text-amber-400" 
                              : "text-emerald-400"
                          }`}>
                            {selectedRecord.aiAnalysis.riskScore}%
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">THRESHOLD</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">Rating: {selectedRecord.aiAnalysis.riskRating}</div>
                      </div>

                      <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                        <span className="text-[9px] text-slate-400 font-mono uppercase block">LEGAL EXPOSURE</span>
                        <div className="flex items-baseline gap-1 mt-1 text-rose-400">
                          <span className="text-2xl font-bold">${(selectedRecord.aiAnalysis.estimatedFinancialExposure / 1000).toFixed(0)}K</span>
                          <span className="text-[9px] text-slate-500 font-mono font-normal">USD</span>
                        </div>
                        <p className="text-[10px] text-rose-300/80 mt-0.5">Lapse Penalty Warning</p>
                      </div>
                    </div>

                    {/* Business Impact Block */}
                    <div>
                      <span className="text-[9px] text-indigo-300 font-mono uppercase block mb-1">BUSINESS CRITICAL IMPACT</span>
                      <p className="text-slate-300 text-xs leading-relaxed bg-white/[0.02] p-2.5 rounded-lg border border-white/5">
                        {selectedRecord.aiAnalysis.businessImpact}
                      </p>
                    </div>

                    {/* Operational & Compliance Risk Warnings */}
                    <div className="space-y-2">
                      <div className="flex items-start gap-2 text-rose-300/90 bg-rose-500/5 p-2 rounded border border-rose-500/10">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] font-bold block uppercase text-rose-400">COMPLIANCE / LEGAL RISK</span>
                          <p className="text-[11px] leading-relaxed">{selectedRecord.aiAnalysis.complianceRisk}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-amber-300/90 bg-amber-500/5 p-2 rounded border border-amber-500/10">
                        <Activity className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] font-bold block uppercase text-amber-400">OPERATIONAL DOWNTIME ALERT</span>
                          <p className="text-[11px] leading-relaxed">{selectedRecord.aiAnalysis.operationalImpact}</p>
                        </div>
                      </div>
                    </div>

                    {/* Strategic Recommendations Checklist */}
                    <div>
                      <span className="text-[9px] text-emerald-300 font-mono uppercase block mb-2">AI COMPLIANCE RECOMMENDATIONS</span>
                      <div className="space-y-1.5">
                        {selectedRecord.aiAnalysis.aiRecommendations.map((rec, idx) => (
                          <div key={idx} className="flex gap-2.5 items-start p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                            <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-emerald-100">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tactical Alternative Playbook */}
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="flex items-center gap-1.5 text-indigo-300 font-mono text-[9px] uppercase mb-1">
                        <Cpu className="h-3.5 w-3.5" />
                        <span>TACTICAL RECOURSE ALTERNATIVE</span>
                      </div>
                      <p className="text-[11px] text-slate-300 italic">
                        "{selectedRecord.aiAnalysis.alternativeVendorsOrSteps}"
                      </p>
                    </div>

                    {/* Timeline deadlines */}
                    <div className="border-t border-white/5 pt-3 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                      <div>
                        <span>Grace Period Target:</span>
                        <div className="text-white font-bold mt-0.5">{selectedRecord.aiAnalysis.suggestedGracePeriod} Business Days</div>
                      </div>
                      <div>
                        <span>Action Due Date:</span>
                        <div className="text-white font-bold mt-0.5">{selectedRecord.aiAnalysis.suggestedActionDate}</div>
                      </div>
                    </div>

                    {/* Immediate Renewal Action Trigger */}
                    {selectedRecord.status !== "Renewed" ? (
                      <button 
                        onClick={() => handleRenewRecord(selectedRecord.id)}
                        className="w-full mt-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold text-xs transition-all tracking-wider font-mono flex items-center justify-center gap-2 cursor-pointer border border-white/10"
                      >
                        <CheckCircle className="h-4 w-4" /> AUTHORIZE EARLY RENEWAL EXTENSION
                      </button>
                    ) : (
                      <div className="w-full mt-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-center font-mono text-xs font-bold flex items-center justify-center gap-2">
                        <Check className="h-4 w-4" /> RECORD RENEWAL COMPLETED
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3">
                    <Sparkles className="h-10 w-10 text-sky-400 animate-pulse" />
                    <p className="font-semibold text-white">AI Analysis Not Triggered Yet</p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Click the "Run Model" button at the top to invoke high-fidelity risk indexing on this asset.
                    </p>
                    <button 
                      onClick={() => handleAuditing(selectedRecord)}
                      className="mt-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-mono text-xs cursor-pointer border border-white/15"
                    >
                      Initialize Risk Model
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3">
                <HelpCircle className="h-12 w-12 text-slate-600" />
                <p className="font-semibold text-white">No Record Selected</p>
                <p className="text-xs text-slate-400">Select a record from the enterprise register pipeline to examine risk modeling parameters.</p>
              </div>
            )}

          </div>
        </div>
          </>
        ) : activeTab === "twin" ? (
          <div className="lg:col-span-12">
            <DigitalTwin records={records} onSelectRecord={setSelectedRecord} playSound={playSound} />
          </div>
        ) : activeTab === "radar" ? (
          <div className="lg:col-span-12">
            <ComplianceRadar records={records} onSelectRecord={setSelectedRecord} playSound={playSound} />
          </div>
        ) : activeTab === "vendor" ? (
          <div className="lg:col-span-12">
            <VendorIntelligence records={records} onSelectRecord={setSelectedRecord} playSound={playSound} />
          </div>
        ) : activeTab === "heatmap" ? (
          <div className="lg:col-span-12">
            <RiskHeatMap records={records} onSelectRecord={setSelectedRecord} playSound={playSound} />
          </div>
        ) : (
          <div className="lg:col-span-12">
            <ScenarioSimulator records={records} playSound={playSound} />
          </div>
        )}

      </main>

      {/* NEW RECORD INTAKE MODAL */}
      {isNewRecordModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 relative overflow-hidden animate-zoomIn">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Cpu className="h-24 w-24 text-sky-400" />
            </div>

            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-sky-400" />
                <h3 className="font-display font-bold text-lg text-white">Ingest &amp; Model New Record</h3>
              </div>
              <button 
                onClick={() => { playSound("hover"); setIsNewRecordModalOpen(false); }}
                className="p-1 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRecord} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Record Title *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Master Facilities Lease Agreement or ISO 27001 Re-audit"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500/50 outline-none placeholder:text-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Category *</label>
                  <select 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-[#0b0b12] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-sky-500/50 outline-none cursor-pointer"
                  >
                    <option value="Contract">Contract</option>
                    <option value="Insurance">Insurance</option>
                    <option value="License">License</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Compliance Audit">Compliance Audit</option>
                    <option value="Tax Filing">Tax Filing</option>
                    <option value="Permit">Permit</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Department *</label>
                  <select 
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value as any)}
                    className="w-full bg-[#0b0b12] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-sky-500/50 outline-none cursor-pointer"
                  >
                    <option value="Legal">Legal</option>
                    <option value="HR">HR</option>
                    <option value="Operations">Operations</option>
                    <option value="Finance">Finance</option>
                    <option value="IT">IT</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Facilities">Facilities</option>
                    <option value="Procurement">Procurement</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Expiration Date *</label>
                  <input 
                    type="date" 
                    required
                    value={newExpiryDate}
                    onChange={(e) => setNewExpiryDate(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500/50 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Financial Exposure (USD) *</label>
                  <input 
                    type="number" 
                    required
                    placeholder="e.g. 500000"
                    value={newFinancialValue}
                    onChange={(e) => setNewFinancialValue(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500/50 outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1">Description / Strategic Context</label>
                <textarea 
                  rows={3}
                  placeholder="Provide supplementary business alignment data or alternative partner options for risk scoring..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500/50 outline-none placeholder:text-slate-600 resize-none animate-pulse-slow"
                />
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-3 justify-end">
                <button 
                  type="button"
                  onClick={() => setIsNewRecordModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isAnalyzing}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-xs font-bold font-mono tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      MODELING...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      INGEST &amp; RUN RISK AI
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FLOATING SYSTEM STATS FOOTER (Bloomberg Command Center Style) */}
      <footer className="glass-panel border-t border-white/5 py-4 px-6 fixed bottom-0 left-0 right-0 z-40 hidden md:flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Vite Server Port: <span className="text-white">3000</span>
          </span>
          <span>
            System Node Protocol: <span className="text-white">TLS/SSL Proxied</span>
          </span>
          <span>
            Secure Database: <span className="text-white">Ephemeral Enterprise Cache</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span>AI Stress Modeling Confidence: <span className="text-sky-400 font-bold">98.4%</span></span>
          <span className="text-slate-500">|</span>
          <span>UTC Time: <span className="text-slate-200">2026-07-04 22:41:41</span></span>
        </div>
      </footer>

      {/* Command Palette Overlay */}
      <CommandPalette 
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        records={records}
        onSelectRecord={setSelectedRecord}
        onNavigateTab={setActiveTab}
        onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)}
        onOpenAddRecord={() => setIsNewRecordModalOpen(true)}
        playSound={playSound}
      />

      {/* Fullscreen Boardroom Presentation Overlay */}
      {isBoardroomMode && (
        <BoardroomMode 
          records={records}
          onClose={() => setIsBoardroomMode(false)}
          playSound={playSound}
        />
      )}
    </div>
  );
}
