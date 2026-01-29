
import { GoogleGenerativeAI } from "@google/generative-ai";

export const generateAboutContent = async (): Promise<string> => {
  try {
    const ai = new GoogleGenerativeAI({ apiKey: process.env.API_KEY || "" });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Write a professional and inspiring 'About Us' summary for Mountzion College of Engineering and Technology (MZCET), Pudukkottai. Mention its commitment to discipline, academic excellence in engineering, state-of-the-art labs, and strong placement track record. Keep it under 100 words.",
    });
    return response.text || "Institutional briefing currently unavailable.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Mountzion College of Engineering and Technology (MZCET), Pudukkottai is a premier institution dedicated to providing quality technical education and fostering innovation among students.";
  }
};

export const askComplexIntelligence = async (prompt: string, context: any): Promise<string> => {
  try {
    const ai = new GoogleGenerativeAI({ apiKey: process.env.API_KEY || "" });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Context: ${JSON.stringify(context)}\n\nQuery: ${prompt}`,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      },
    });
    return response.text || "I was unable to process this institutional request.";
  } catch (error) {
    console.error("Intelligence Error:", error);
    return "The intelligence system is currently offline.";
  }
};
