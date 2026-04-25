import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateRitualBlessing(personOrSituation: string, journalingContext: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Draft a gentle, empowering cord-cutting blessing for someone releasing a bond with: "${personOrSituation}". 
      Here is context from their journaling: "${journalingContext}".
      
      The blessing should focus on:
      1. Releasing the negative energy.
      2. Reclaiming personal power.
      3. Wishing the other well (if appropriate) or simply releasing them with peace.
      4. Protecting the user's space with light.
      
      Keep it poetic but grounded. Keep it under 100 words. Respond with ONLY the blessing text.`,
      config: {
        temperature: 0.7,
      }
    });

    return response.text || "I now sever and release any and all energetic cords that do not serve my highest good. I release you and I release me from these binds.";
  } catch (error) {
    console.error("AI Error:", error);
    return "I now sever and release any and all energetic cords that do not serve my highest good. I release you and I release me from these binds.";
  }
}
