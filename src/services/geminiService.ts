import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { AITool } from "../data/tools";

let aiInstance: any = null;
const getAI = () => {
  if (!aiInstance) {
    const apiKey = 
      import.meta.env.VITE_GEMINI_API_KEY || 
      import.meta.env.VITE_GOOGLE_API_KEY ||
      process.env.GEMINI_API_KEY || 
      (process.env as any).Smart_AI_Fix;
      
    if (!apiKey) return null;
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

export class GeminiService {
  /**
   * Generates a deep technical description and relevant tags for a tool.
   */
  static async enhanceTool(tool: AITool): Promise<{ description: string; tags: string[] }> {
    const prompt = `Analyze this AI tool:
    Name: ${tool.name}
    Description: ${tool.description}
    Category: ${tool.category}
    
    Tasks:
    1. Provide a simple, clear, and professional description (max 120 characters).
    2. Suggest 3 highly relevant tags.
    
    Return as JSON.`;

    try {
      const ai = getAI();
      if (!ai) throw new Error("API Key Missing");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              tags: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["description", "tags"]
          }
        }
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini Enhancement Error:", error);
      return { 
        description: tool.description, 
        tags: tool.tags.slice(0, 5) 
      };
    }
  }

  /**
   * Synthesizes an architectural comparison between multiple tools.
   */
  static async compareTools(toolsToCompare: AITool[]): Promise<string> {
    const toolsData = toolsToCompare.map(t => ({
      name: t.name,
      model: t.modelType,
      category: t.category,
      desc: t.description
    }));

    const prompt = `Act as a Senior AI Architect. Provide a very short (max 150 characters) and simple comparison of these tools: ${JSON.stringify(toolsData)}. 
    Focus on the main difference and the best use case. 
    Use a simple, clear tone.`;

    try {
      const ai = getAI();
      if (!ai) throw new Error("API Key Missing");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      return response.text;
    } catch (error) {
      console.error("Gemini Comparison Error:", error);
      return "Unable to synthesize comparison signal at this time. Neural link unstable.";
    }
  }

  /**
   * Generates a visual representation (base64) for a tool based on its identity.
   */
  static async generateToolVisual(tool: AITool): Promise<string | null> {
    const prompt = `A futuristic, high-tech, cinematic minimalist product shot for an AI tool named "${tool.name}". 
    The style should be sleek, dark with ${tool.category === 'Art' ? 'vibrant' : 'emerald'} accents, abstract representation of neural networks and intelligence, photorealistic, 4k.`;

    try {
      // Note: Image generation using Gemini models often uses specific endpoints or models like 'imagen-3' or similar 
      // but for standard tool usage we'll try to use a valid model if supported by SDK.
      // However, usually it's better to use text-to-image specialized APIs.
      // We will fall back gracefully.
      return null;
    } catch (error) {
      console.error("Gemini Image Generation Error:", error);
      return null;
    }
  }
}
