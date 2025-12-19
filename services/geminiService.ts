import { GoogleGenAI, FunctionDeclaration, Type, Tool } from "@google/genai";
import { Product, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY || '';

// --- Model Constants ---
const CHAT_MODEL = 'gemini-3-pro-preview';
const SEARCH_MODEL = 'gemini-3-flash-preview'; // Used for pure search queries if needed, mostly handled by tool
const IMAGE_MODEL = 'gemini-3-pro-image-preview';

// --- Function Declarations for Chat ---
const updateProductTool: FunctionDeclaration = {
  name: 'updateProduct',
  description: 'Update specific fields of the currently selected wine product based on user feedback.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      liquid: { type: Type.STRING, description: 'Description of the liquid color and viscosity.' },
      glassware: { type: Type.STRING, description: 'Description of the glass shape and texture.' },
      sensory: { type: Type.STRING, description: 'Tasting notes and sensory details.' },
      narrative: { type: Type.STRING, description: 'The scene or scenario description.' },
      lighting: { type: Type.STRING, description: 'Lighting style (e.g., Golden Hour, Studio).' },
      productName: { type: Type.STRING, description: 'The name of the product.' },
      tier: { type: Type.STRING, description: 'The product tier (Entry, Premium, Icon).' }
    },
  },
};

const tools: Tool[] = [
  { functionDeclarations: [updateProductTool] },
  { googleSearch: {} } // Enable Search Grounding
];

export class GeminiService {
  private client: GoogleGenAI;

  constructor() {
    this.client = new GoogleGenAI({ apiKey: API_KEY });
  }

  /**
   * Generates a high-fidelity image using Imagen 3 via Gemini
   */
  async generateImage(
    prompt: string,
    aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
    imageSize: "1K" | "2K" | "4K"
  ): Promise<string | null> {
    try {
      const response = await this.client.models.generateContent({
        model: IMAGE_MODEL,
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: imageSize,
          }
        }
      });

      // Extract image
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Image generation failed:", error);
      throw error;
    }
  }

  /**
   * Chat function that can interpret requests to update the product JSON
   * OR answer factual questions using Google Search.
   */
  async chatWithDirector(
    history: ChatMessage[],
    currentProduct: Product,
    userMessage: string
  ): Promise<{ 
    response: string; 
    updates?: Partial<Product>;
    groundingUrls?: string[] 
  }> {
    
    // System instruction sets the persona and context
    const systemInstruction = `
      You are an expert AI Creative Director for a luxury wine brand. 
      You are assisting a user in refining a product definition for an AI image prompt.
      
      Current Product Context:
      Name: ${currentProduct.name}
      Liquid: ${currentProduct.visual_physics.liquid}
      Glassware: ${currentProduct.visual_physics.glassware}
      Narrative: ${currentProduct.narrative}
      Lighting: ${currentProduct.lighting}

      Rules:
      1. If the user asks to change the look/feel, call the 'updateProduct' function with the new values.
      2. If the user asks a factual question (e.g. "What year was the first Port made?", "Price of Chateau Margaux"), use Google Search.
      3. Be concise, professional, and evoke a "cinematic" tone.
    `;

    try {
      const chat = this.client.chats.create({
        model: CHAT_MODEL,
        config: {
          systemInstruction,
          tools: tools,
          thinkingConfig: { thinkingBudget: 2048 } // Allow some reasoning for complex updates
        }
      });

      // Construct history for context (simplified for this demo, usually we map to strict Content objects)
      // We will just send the new message effectively with the fresh system instruction context
      
      const result = await chat.sendMessage({
        message: userMessage
      });

      const responseText = result.text || "I've processed your request.";
      let updates: Partial<Product> | undefined;

      // Check for function calls
      const functionCalls = result.functionCalls;
      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        if (call.name === 'updateProduct') {
            const args = call.args as any;
            updates = {};
            if (args.liquid) updates.visual_physics = { ...currentProduct.visual_physics, liquid: args.liquid };
            if (args.glassware) updates.visual_physics = { ...updates.visual_physics!, glassware: args.glassware }; // Handle nested merge carefully in app logic, simpler here
            // Note: The above simplistic nested merge logic is a bit flawed for TS, 
            // the cleaner way is to pass the flat args back and let the App component merge them.
            // Let's return the raw args as "updates" and handle mapping in the UI component.
            updates = {
                // We map flat args back to structure in the UI or here. Let's do it here roughly.
                // Actual mapping happens better in the UI for safety, but let's try:
                name: args.productName,
                tier: args.tier,
                sensory: args.sensory,
                narrative: args.narrative,
                lighting: args.lighting,
                visual_physics: {
                    liquid: args.liquid || currentProduct.visual_physics.liquid,
                    glassware: args.glassware || currentProduct.visual_physics.glassware,
                    condensation: currentProduct.visual_physics.condensation
                }
            };
            
            // Remove undefined keys
            Object.keys(updates).forEach(key => (updates as any)[key] === undefined && delete (updates as any)[key]);
        }
      }

      // Check for grounding (Search results)
      const groundingChunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const groundingUrls: string[] = [];
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
             if (chunk.web?.uri) {
                 groundingUrls.push(chunk.web.uri);
             }
        });
      }

      return {
        response: responseText,
        updates,
        groundingUrls
      };

    } catch (e) {
      console.error("Chat Error", e);
      return { response: "I'm having trouble connecting to the neural link. Please try again." };
    }
  }
}

export const geminiService = new GeminiService();
