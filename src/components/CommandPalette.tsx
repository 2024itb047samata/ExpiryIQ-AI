import React, { useState, useEffect, useRef } from "react";
import { BusinessRecord } from "../types";
import { Search, Shield, Cpu, Landmark, Briefcase, Plus, Volume2, HelpCircle, FileText, Sparkles, Filter } from "lucide-react";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  records: BusinessRecord[];
  onSelectRecord: (record: BusinessRecord) => void;
  onNavigateTab: (tab: string) => void;
  onToggleSound: () => void;
  onOpenAddRecord: () => void;
  playSound: (type: "hover" | "success" | "bubble") => void;
}

interface CommandItem {
  id: string;
  title: string;
  category: "Navigation" | "Records" | "Actions";
  description: string;
  icon: React.ComponentType<any>;
  action: () => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  records,
  onSelectRecord,
  onNavigateTab,
  onToggleSound,
  onOpenAddRecord,
  playSound
}: CommandPaletteProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const paletteRef = useRef<HTMLDivElement>(null);

  // Command items compiled
  const commands: CommandItem[] = [
    // Navigation
    { id: "nav-cockpit", title: "Go to Cockpit Console Register", category: "Navigation", description: "Standard list, tables, and details dashboard.", icon: FileText, action: () => { onNavigateTab("cockpit"); onClose(); } },
    { id: "nav-twin", title: "Go to Enterprise Digital Twin Network", category: "Navigation", description: "Interactive organizational connection model.", icon: Cpu, action: () => { onNavigateTab("twin"); onClose(); } },
    { id: "nav-radar", title: "Go to Live Compliance Radar", category: "Navigation", description: "Circular blip sweep target tracker.", icon: Search, action: () => { onNavigateTab("radar"); onClose(); } },
    { id: "nav-vendor", title: "Go to Vendor Sourcing Intelligence", category: "Navigation", description: "Supplier relationship and dependency metrics.", icon: Briefcase, action: () => { onNavigateTab("vendor"); onClose(); } },
    { id: "nav-heatmap", title: "Go to Risk Heat Map Matrix", category: "Navigation", description: "3x3 impact vs probability matrix quadrants.", icon: Filter, action: () => { onNavigateTab("heatmap"); onClose(); } },
    { id: "nav-simulator", title: "Go to AI Scenario Sandbox Simulator", category: "Navigation", description: "Monte Carlo simulation for lapsed compliance.", icon: Sparkles, action: () => { onNavigateTab("simulator"); onClose(); } },
    
    // Actions
    { id: "act-add", title: "Add New Record & Model Risk", category: "Actions", description: "Ingest new contract, inspection, or permit.", icon: Plus, action: () => { onOpenAddRecord(); onClose(); } },
    { id: "act-sound", title: "Toggle HD Synthesizer Feedback Sound Effects", category: "Actions", description: "Enable/disable Web Audio synth tones.", icon: Volume2, action: () => { onToggleSound(); onClose(); } }
  ];

  // Append records dynamically to search matches
  const filteredCommands: CommandItem[] = [
    ...commands,
    ...records.map(r => ({
      id: `rec-${r.id}`,
      title: `Inspect record: "${r.title}"`,
      category: "Records" as const,
      description: `Mapped to ${r.department} Department. Exposure: $${r.financialValue.toLocaleString()}`,
      icon: Shield,
      action: () => { onSelectRecord(r); onNavigateTab("cockpit"); onClose(); }
    }))
  ].filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Keyboard navigation control
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        playSound("hover");
        setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        playSound("hover");
        setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const activeCmd = filteredCommands[selectedIndex];
        if (activeCmd) {
          playSound("success");
          activeCmd.action();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands]);

  // Click outside close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-start justify-center p-4 sm:p-20 overflow-y-auto">
      <div 
        ref={paletteRef}
        className="w-full max-w-xl bg-[#07070f] border border-white/10 rounded-2xl p-4 shadow-2xl animate-zoomIn flex flex-col h-[450px]"
      >
        {/* Search Input bar */}
        <div className="flex items-center gap-3.5 pb-3 border-b border-white/10 mb-4 relative">
          <Search className="h-5 w-5 text-slate-500 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command or search registers..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSelectedIndex(0); }}
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-slate-600 outline-none"
          />
          <span className="hidden sm:block text-[9px] font-mono text-slate-500 bg-white/5 border border-white/10 rounded px-1.5 py-0.5">
            ESC TO CLOSE
          </span>
        </div>

        {/* List of actions matches */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <HelpCircle className="h-8 w-8 text-slate-700 mx-auto mb-2 animate-bounce" />
              <p className="font-semibold text-white text-xs">No matching commands or assets found</p>
              <p className="text-[11px] mt-1">Try searching for "twin", "radar", or specific contract keywords.</p>
            </div>
          ) : (
            filteredCommands.map((cmd, index) => {
              const isSelected = selectedIndex === index;
              const Icon = cmd.icon;
              
              return (
                <div
                  key={cmd.id}
                  onClick={() => { playSound("success"); cmd.action(); }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between border ${
                    isSelected 
                      ? "bg-indigo-500/10 border-indigo-500/30 text-white shadow-md shadow-indigo-500/5" 
                      : "bg-[#0b0b13]/40 border-transparent text-slate-300 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                      isSelected ? "bg-indigo-600 text-white" : "bg-white/5 text-slate-400"
                    }`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <span className="font-semibold text-xs block">{cmd.title}</span>
                      <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">{cmd.description}</span>
                    </div>
                  </div>

                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                    {cmd.category}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer command guide */}
        <div className="border-t border-white/5 pt-3 mt-3 flex justify-between text-[9px] font-mono text-slate-500 px-1">
          <span>↓↑ TO NAVIGATE</span>
          <span>ENTER TO ACTIVATE</span>
          <span>CTRL + K SHORTCUT</span>
        </div>
      </div>
    </div>
  );
}
