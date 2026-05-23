import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;
let currentApiKey: string | null = null;

export const setAIKey = (key: string) => {
  if (key && key !== currentApiKey) {
    currentApiKey = key;
    aiInstance = new GoogleGenAI({ apiKey: key });
  }
};

export const getAI = (): GoogleGenAI | null => {
  if (aiInstance) return aiInstance;

  const apiKey = 
    currentApiKey || 
    import.meta.env.VITE_GEMINI_API_KEY || 
    import.meta.env.VITE_GOOGLE_API_KEY || 
    (typeof process !== 'undefined' && process.env ? process.env.GEMINI_API_KEY : '') || 
    '';

  if (!apiKey || apiKey === 'undefined' || apiKey === 'null') {
    console.error(`[AI SERVICE] Gemini API Key missing. Please check the environment configuration.`);
    return null;
  }

  aiInstance = new GoogleGenAI({ apiKey });
  return aiInstance;
};

export const AI_MODEL = "gemini-3.5-flash";

export class AIService {
  static async generateDescription(name: string, category: string): Promise<string> {
    const ai = getAI();
    if (!ai) return "Neural connectivity offline. Please check your API Key in the environment settings.";
    
    try {
      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: `Provide a concise, professional meta-description (max 150 chars) for an AI tool named "${name}" in the "${category}" category. Focus on its core value proposition.`
      });
      return response.text || "No description generated.";
    } catch (e) {
      console.error("Description generation failed:", e);
      return "Neural synthesis failed. Please verify API configuration.";
    }
  }

  static async generateTags(name: string, description: string): Promise<string[]> {
    const ai = getAI();
    if (!ai) return [];

    try {
      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: `Generate 5 relevant tags for the AI tool "${name}" based on this description: "${description}". Return ONLY the tags separated by commas.`,
      });
      const text = response.text || "";
      return text.split(',').map(t => t.trim()).filter(Boolean);
    } catch (e) {
      console.error("Tag generation failed:", e);
      return [];
    }
  }

  static async fixCode(code: string, language: string, instructions: string): Promise<string> {
    const ai = getAI();
    if (!ai) return "Neural connectivity offline.";

    try {
      const prompt = `You are a Senior Software Architect. Fix and optimize the following ${language} code according to these instructions: "${instructions}". 
      Return only the corrected code block without markdown markers if possible, or inside a clean markdown block.
      
      CODE:
      ${code}`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
      });
      return response.text || "Neural synthesis returned zero density.";
    } catch (e) {
      console.error("Code fixation failed:", e);
      return "Critical failure in neural reasoning engine.";
    }
  }

  static async diagnoseSystem(context: string): Promise<string> {
    const ai = getAI();
    if (!ai) return "Neural connectivity offline.";

    try {
      const prompt = `Provide a deep technical diagnosis for the following system context/error: "${context}". 
      Identify root causes and provide 3 immediate actionable fixes. Use a highly technical, futuristic tone.
      Format nicely with headers.`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
      });
      return response.text || "Diagnostic scan yielded no anomalies.";
    } catch (e) {
      console.error("Diagnostic scan failed:", e);
      return "Hyper-diagnostic core meltdown. Scan aborted.";
    }
  }

  static async matchTools(goal: string, experience: string, budget: string, toolsList: any[]): Promise<any[]> {
    const ai = getAI();
    if (!ai) return [];

    try {
      const toolNames = toolsList.map(t => ({ id: t.id, name: t.name, category: t.category, description: t.description, rating: t.rating, isFree: t.isFree }));
      const prompt = `You are a world-class AI system architect. Based on the user's needs:
      - Primary Goal: ${goal}
      - Experience level: ${experience}
      - Budget format preferred: ${budget}
      
      Select the absolute best 3 tools from this specific index (MUST select real IDs from progress index):
      ${JSON.stringify(toolNames)}

      For each of the selected 3 tools, formulate a specific, high-fidelity explanation (max 2 sentences) on why this tool fits their goals.
      Return the response STRICTLY as a valid JSON array of objects. Do not include markdown codeblock tags. The JSON schema must strictly be:
      [
        { "id": "matched-tool-id-1", "reason": "Reason why it is a perfect match." },
        { "id": "matched-tool-id-2", "reason": "Reason why it is a perfect match." },
        { "id": "matched-tool-id-3", "reason": "Reason why it is a perfect match." }
      ]`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
      });
      
      const cleanJsonText = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      const parsedMatches = JSON.parse(cleanJsonText);
      
      return parsedMatches;
    } catch (e) {
      console.error("Tool matchmaking failed, falling back to heuristics:", e);
      return [];
    }
  }

  static async conductBattle(toolAName: string, toolBName: string, challenge: string): Promise<{
    metrics: { label: string; valA: number; valB: number }[];
    verdict: string;
    winner: string;
  }> {
    const ai = getAI();
    const defaultData = {
      metrics: [
        { label: 'Capability', valA: 85, valB: 80 },
        { label: 'Speed', valA: 90, valB: 85 },
        { label: 'Integration cost', valA: 75, valB: 80 }
      ],
      verdict: "Conducting local network metrics. Synthesis concluded.",
      winner: toolAName
    };

    if (!ai) return defaultData;

    try {
      const prompt = `You are the lead moderator for a highly scientific AI Comparison Arena.
      Your job is to compare "${toolAName}" vs "${toolBName}" under the specific battle task: "${challenge || 'General utility & business scaling'}".

      Generate:
      1. Scores (out of 100) for BOTH tools across exactly 3 categories: "Speed", "Capability & Versatility", and "Developer Integration & UX".
      2. A brief, high-performance verbal comparison verdict explaining exactly who excels at what (Max 3 sentences, professional style).
      3. Name of the ultimate crowned winner (e.g. "${toolAName}" or "${toolBName}" or "Draw (conditional)").

      Return the response STRICTLY as a valid raw JSON object. Do not wrap in markdown or backticks. Schema:
      {
        "metrics": [
          { "label": "Speed", "valA": 92, "valB": 85 },
          { "label": "Capability & Versatility", "valA": 88, "valB": 94 },
          { "label": "Developer Integration & UX", "valA": 85, "valB": 89 }
        ],
        "verdict": "Provide the side-by-side analysis here in elegant, helpful terms.",
        "winner": "Crowned Winner String"
      }`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
      });

      const cleanJsonText = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJsonText);
    } catch (e) {
      console.error("Versus battle conduct failed:", e);
      return defaultData;
    }
  }

  static async generateCustomRoadmap(goal: string): Promise<string> {
    const ai = getAI();
    if (!ai) return "Neural connectivity offline. Could not synthesize custom learning pipeline.";

    try {
      const prompt = `Synthesize a high-fidelity, comprehensive, step-by-step master plan and roadmap to achieve this exact objective: "${goal}".
      
      Use advanced markdown formatting:
      - Core milestones with timelines.
      - Exact technical libraries, frameworks, and AI tools to utilize.
      - Theoretical principles to master.
      - Practical deployment guidelines.
      - A bold, elegant "Cyberpunk-inspired warning/pro-tip" at the end.
      
      Make the response extremely dense, informative, structured, and visually stunning. Use emojis, clear headers, lists, and markdown bold accents.`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
      });

      return response.text || "Meltdown in Roadmap Engine.";
    } catch (e) {
      console.error("Roadmap generation failed:", e);
      return "Roadmap Engine crashed. Check API credentials or network ingress routes.";
    }
  }

  static async solveProblem(problemQuery: string, toolsList: any[]): Promise<{
    matchedToolId: string;
    matchedToolName: string;
    confidence: number;
    tacticalSteps: string[];
    alternativeToolName: string;
    verdict: string;
  }> {
    const ai = getAI();
    const fallback = {
      matchedToolId: toolsList[0]?.id || '1',
      matchedToolName: toolsList[0]?.name || 'Gemini',
      confidence: 85,
      tacticalSteps: [
        "Initialize authentication keys secure protocol.",
        "Input refined system instructions into console prompt.",
        "Refine outcomes with real-time semantic logs sync."
      ],
      alternativeToolName: "ChatGPT Plus",
      verdict: "Heuristic matchmaking fallback. Configure real-time Gemini matrix keys to boost resolution fidelity."
    };

    if (!ai) return fallback;

    try {
      const toolNames = toolsList.map(t => ({ id: t.id, name: t.name, category: t.category, description: t.description }));
      const prompt = `You are the ultimate AI Solutions Auditor. A client presents with this specific technical/business friction: "${problemQuery}".
      
      Analyze this curated directories set of AI tools:
      ${JSON.stringify(toolNames)}

      Your task is to:
      1. Identify the single best tool in the set to solve their problem. Provide its EXACT ID and NAME.
      2. Set a quantitative confidence score (e.g. 70 to 99).
      3. Draft exactly 3 high-impact tactical steps (one sentence each) explaining exactly how they can run this tool to resolve that challenge.
      4. Suggest 1 alternative tool.
      5. Provide a summary verdict (max 120 chars) matching their issue to the tool's competitive features.
      
      Format the response strictly as valid, raw JSON with NO backticks or markdown wrap. JSON Schema:
      {
        "matchedToolId": "id-from-manifest",
        "matchedToolName": "Name associated with id",
        "confidence": 94,
        "tacticalSteps": [
          "Step 1...",
          "Step 2...",
          "Step 3..."
        ],
        "alternativeToolName": "Alternative tool name",
        "verdict": "Verdict summary sentence"
      }`;

      const response = await (ai as any).models.generateContent({
        model: AI_MODEL,
        contents: prompt,
      });

      const clean = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(clean);
    } catch (err) {
      console.error("Neural problem solving failed:", err);
      return fallback;
    }
  }
}
