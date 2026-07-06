export interface AiAnalysisResult {
  riskScore: number;
  riskRating: string; // "Low" | "Medium" | "High" | "Critical"
  businessImpact: string;
  estimatedFinancialExposure: number;
  complianceRisk: string;
  operationalImpact: string;
  aiRecommendations: string[];
  suggestedActionDate: string;
  suggestedGracePeriod: number;
  alternativeVendorsOrSteps: string;
}

export interface BusinessRecord {
  id: string;
  title: string;
  category: "Contract" | "Insurance" | "License" | "Inspection" | "Compliance Audit" | "Tax Filing" | "Permit" | "Other";
  department: "Legal" | "HR" | "Operations" | "Finance" | "IT" | "Compliance" | "Facilities" | "Procurement";
  expiryDate: string; // YYYY-MM-DD
  financialValue: number; // exposure or value in USD
  description: string;
  status: "Active" | "Warning" | "Critical" | "Renewed" | "Expired";
  aiAnalysis?: AiAnalysisResult;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
