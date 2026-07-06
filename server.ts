import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization for the Gemini client
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("Warning: GEMINI_API_KEY is not defined in the environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. AI Analysis Endpoint
app.post("/api/analyze-record", async (req, res) => {
  try {
    const { title, category, expiryDate, department, financialValue, description } = req.body;

    if (!title || !category || !expiryDate || !department) {
      return res.status(400).json({ error: "Missing required fields: title, category, expiryDate, department" });
    }

    const ai = getAi();
    
    const prompt = `
      You are an expert Enterprise Compliance Risk Auditor and Software Intelligence engine.
      Analyze this corporate business record and determine its lifecycle risks and recommendations.

      Record Details:
      - Title: "${title}"
      - Category: "${category}" (e.g. Contract, Insurance, License, Inspection, Compliance Audit, Tax Filing, Permit)
      - Expiration Date: "${expiryDate}"
      - Department: "${department}" (e.g. Legal, HR, Operations, Finance, IT, Compliance, Facilities, Procurement)
      - Financial Exposure / Value: $${financialValue || "Unknown"}
      - Context / Description: "${description || "None provided"}"

      Please calculate the risk score (1 to 100), assign a risk rating, and provide precise business impact, financial exposure warnings, compliance risk warnings, operational impact details, grace periods, alternative actions, and customized recommendations.
    `;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        riskScore: {
          type: Type.INTEGER,
          description: "A calculated risk score between 1 (minimal) and 100 (critical catastrophe) based on proximity to expiration and financial/operational criticality.",
        },
        riskRating: {
          type: Type.STRING,
          description: "Risk rating: Low, Medium, High, or Critical.",
        },
        businessImpact: {
          type: Type.STRING,
          description: "A concise summary of the business-level impact if this record lapses.",
        },
        estimatedFinancialExposure: {
          type: Type.NUMBER,
          description: "An estimated dollar amount of potential legal fines, renewal penalties, or lost revenue if this record expires.",
        },
        complianceRisk: {
          type: Type.STRING,
          description: "Specific compliance risks, regulations violated (e.g. OSHA, GDPR, SEC), or legal consequences.",
        },
        operationalImpact: {
          type: Type.STRING,
          description: "Details on how daily operations are affected (e.g. production shutdown, supply chain delay).",
        },
        aiRecommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "A list of 3-4 actionable enterprise-level step-by-step recommendations.",
        },
        suggestedActionDate: {
          type: Type.STRING,
          description: "Suggested deadline for action (YYYY-MM-DD), ensuring ample time for processing.",
        },
        suggestedGracePeriod: {
          type: Type.INTEGER,
          description: "Recommended grace period in days for completing the renewal/audit.",
        },
        alternativeVendorsOrSteps: {
          type: Type.STRING,
          description: "Strategic alternatives (e.g. backup vendors or immediate remediation steps) in case of failure to renew.",
        }
      },
      required: [
        "riskScore",
        "riskRating",
        "businessImpact",
        "estimatedFinancialExposure",
        "complianceRisk",
        "operationalImpact",
        "aiRecommendations",
        "suggestedActionDate",
        "suggestedGracePeriod",
        "alternativeVendorsOrSteps"
      ]
    };

    const aiResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are an elite, highly conservative enterprise auditor working for a Fortune 500 risk management team.",
      }
    });

    const resultText = aiResponse.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const resultJson = JSON.parse(resultText.trim());
    res.json(resultJson);
  } catch (err: any) {
    console.error("AI Analysis Error:", err);
    res.status(500).json({ error: "Failed to perform AI analysis. " + err.message });
  }
});

// 2. Chat Advisory Endpoint
app.post("/api/chat-advisor", async (req, res) => {
  try {
    const { messages, records } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getAi();
    
    // Construct corporate system instruction context based on the current records
    const recordsSummary = records && Array.isArray(records) && records.length > 0
      ? records.map((r: any) => `- [${r.category}] "${r.title}" (Dept: ${r.department}, Expires: ${r.expiryDate}, Financial Exposure: $${r.financialValue || 0}, AI Risk Score: ${r.riskScore || 'Pending'})`).join("\n")
      : "No active records loaded in the dashboard yet.";

    const systemInstruction = `
      You are ExpiryIQ Advisor, an elite enterprise-grade AI risk mitigation specialist and compliance strategist.
      Your voice is professional, authoritative, warm, and highly analytical. Avoid casual conversational fluff; speak with the precision of a top-tier Palantir or McKinsey risk consultant.

      The user is managing their enterprise business record lifecycle portfolio. Below are their current records:
      ${recordsSummary}

      When asked questions, you should refer directly to these records where applicable, offering insights into risk levels, critical timelines, financial exposures, and priority checklists.
      Offer creative strategic options like backup vendors, compliance safeguards, or negotiation playbooks.
      Format your response with clean Markdown (subtle lists, bold key metrics, neat layout).
    `;

    // Convert messages history to content format for generateContent
    // Since we're using a single generateContent call with history context, let's assemble it:
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const aiResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const reply = aiResponse.text || "I was unable to formulate a response at this time.";
    res.json({ reply });
  } catch (err: any) {
    console.error("AI Advisor Chat Error:", err);
    res.status(500).json({ error: "Failed to chat with AI Advisor. " + err.message });
  }
});

// 3. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Vite server integrations
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ExpiryIQ Server] running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
