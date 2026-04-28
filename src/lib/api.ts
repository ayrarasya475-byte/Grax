import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "./system-prompt";

export type ModelType = "gemini" | "grok" | "deepseek";

export interface GenerationParams {
  model: ModelType;
  prompt: string;
  category: string;
  keys: {
    gemini: string;
    grok: string;
    deepseek: string;
  };
}

export async function generatePrompt({ model, prompt, category, keys }: GenerationParams): Promise<string> {
  const fullPrompt = `Category: ${category}\nUser Request: ${prompt}\n\nGenerate the advanced prompt now.`;

  try {
    if (model === "gemini") {
      const apiKey = keys.gemini || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini API key is missing.");
      
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: fullPrompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.9,
        }
      });
      return response.text || "No response generated.";
    }

    if (model === "grok") {
      if (!keys.grok) throw new Error("Grok API key is required.");
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${keys.grok}`
        },
        body: JSON.stringify({
          model: "grok-2-latest",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: fullPrompt }
          ],
          temperature: 0.9
        })
      });
      if (!res.ok) throw new Error(`Grok API responded with status ${res.status}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "No response generated.";
    }

    if (model === "deepseek") {
      if (!keys.deepseek) throw new Error("DeepSeek API key is required.");
      const res = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${keys.deepseek}`
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: fullPrompt }
          ],
          temperature: 0.9
        })
      });
      if (!res.ok) throw new Error(`DeepSeek API responded with status ${res.status}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || "No response generated.";
    }

    throw new Error("Unsupported model");
  } catch (err: any) {
    throw new Error(`Failed to generate: ${err.message}`);
  }
}
