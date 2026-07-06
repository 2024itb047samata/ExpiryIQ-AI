import { BusinessRecord } from "./types";

export const INITIAL_RECORDS: BusinessRecord[] = [
  {
    id: "rec-soc2-audit",
    title: "SOC 2 Type II Security Compliance Audit",
    category: "Compliance Audit",
    department: "Compliance",
    expiryDate: "2026-07-18", // 14 days from 2026-07-04
    financialValue: 2500000,
    description: "Annual SOC 2 Type II auditor certification covering security, availability, and confidentiality trust principles.",
    status: "Critical",
    aiAnalysis: {
      riskScore: 88,
      riskRating: "Critical",
      businessImpact: "Critical block to enterprise sales pipeline. High-profile B2B clients require a current SOC 2 audit report to complete legal onboarding and MSA clearance.",
      estimatedFinancialExposure: 2500000,
      complianceRisk: "Violates cybersecurity compliance commitments in 14 active Enterprise Master Service Agreements (MSAs).",
      operationalImpact: "Triggers urgent security reviews from existing clients, slowing corporate sales cycles and overwhelming internal security response teams.",
      aiRecommendations: [
        "Initiate continuous automated evidence collection from active security compliance monitors.",
        "Expedite external audit engagement contract and lock down kickoff date within 48 hours.",
        "Request formal 30-day bridge letter templates from corporate counsel to share with prospective leads."
      ],
      suggestedActionDate: "2026-07-08",
      suggestedGracePeriod: 15,
      alternativeVendorsOrSteps: "Deploy automated virtual compliance monitoring agent platforms to offer real-time posture reporting under NDA."
    }
  },
  {
    id: "rec-aws-infrastructure",
    title: "AWS Enterprise Cloud Infrastructure Commitment",
    category: "Contract",
    department: "IT",
    expiryDate: "2026-08-18", // 45 days from 2026-07-04
    financialValue: 1200000,
    description: "Primary server compute, virtual networking, and relational database commitment program (Savings Plans).",
    status: "Warning",
    aiAnalysis: {
      riskScore: 65,
      riskRating: "High",
      businessImpact: "Contract default risks a massive surge in hosting costs. Reverting to basic pay-as-you-go pricing will surge server billing by 380%.",
      estimatedFinancialExposure: 1200000,
      complianceRisk: "Potential non-conformance with multi-region data sovereignty requirements if cloud accounts auto-migrate regions upon contract end.",
      operationalImpact: "Billing freeze risk, API performance throttling, or service restrictions on development/sandbox environments.",
      aiRecommendations: [
        "Engage dedicated AWS Enterprise Account Executive to review renewal term options.",
        "Run automated cluster optimization audits to downscale underutilized compute instances before locking commitment.",
        "Secure Finance approval for corporate budget authorization under the 3-year EDP discount tier."
      ],
      suggestedActionDate: "2026-07-25",
      suggestedGracePeriod: 30,
      alternativeVendorsOrSteps: "Formulate contingency pricing tier comparison with Microsoft Azure and Google Cloud platform teams."
    }
  },
  {
    id: "rec-osha-filtration",
    title: "OSHA Bio-Lab Air Quality & Particle Certification",
    category: "Inspection",
    department: "Facilities",
    expiryDate: "2026-06-29", // Overdue by 5 days
    financialValue: 450000,
    description: "Bi-annual particulate safety and environmental filtration compliance audit for chemical formulation labs.",
    status: "Expired",
    aiAnalysis: {
      riskScore: 95,
      riskRating: "Critical",
      businessImpact: "Imminent workplace hazard. Operating research assets with an expired safety certificate exposes the company to immediate federal penalties.",
      estimatedFinancialExposure: 450000,
      complianceRisk: "Direct breach of federal workplace safety regulations (OSHA Section 1910) leading to potential chemical laboratory shut-down mandates.",
      operationalImpact: "Total freeze on Phase II clinical research pipelines, halting physical product testing and delaying milestones by 4 to 6 months.",
      aiRecommendations: [
        "Halt all high-hazard chemical and biological assays in Lab Wing 3 immediately.",
        "Call registered local mechanical ventilation engineers to perform urgent particulate clearance testing.",
        "Lodge emergency inspector dispatch request with county health regulatory bureau."
      ],
      suggestedActionDate: "2026-06-20",
      suggestedGracePeriod: 5,
      alternativeVendorsOrSteps: "Temporarily route critical chemical assay formulations to certified third-party biological laboratories."
    }
  },
  {
    id: "rec-hq-property-ins",
    title: "HQ Facilities Master Liability & Commercial Insurance",
    category: "Insurance",
    department: "Facilities",
    expiryDate: "2026-10-02", // 90 days out
    financialValue: 850000,
    description: "Underwritten master facility protection covering structural damage, business disruption, and high-value hardware assets.",
    status: "Active",
    aiAnalysis: {
      riskScore: 32,
      riskRating: "Low",
      businessImpact: "Lapse would default on landlord lease agreements and corporate credit covenants, risking premature property eviction or credit acceleration.",
      estimatedFinancialExposure: 850000,
      complianceRisk: "Non-conformance with state property ordinances and corporate lending credit rules.",
      operationalImpact: "Cessation of on-site operations if lease covenants trigger structural locks or building occupancy restrictions.",
      aiRecommendations: [
        "Schedule commercial building asset re-evaluation to account for newly installed server arrays.",
        "Solicit competing quotes from top-tier carriers to optimize premium deductibles.",
        "Submit current building safety logs to secure premium credits."
      ],
      suggestedActionDate: "2026-09-10",
      suggestedGracePeriod: 45,
      alternativeVendorsOrSteps: "Utilize existing broker leverage to trigger automated 30-day binder extensions if renewal talks stall."
    }
  }
];
