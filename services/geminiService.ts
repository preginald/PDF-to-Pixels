import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePageContent = async (base64Image: string): Promise<string> => {
  try {
    // Strip the data:image/png;base64, prefix if present
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this document page. Provide a concise 1-sentence summary of what it contains (e.g., 'An invoice for web services totaling $500' or 'A diagram showing photosynthesis')."
          }
        ]
      }
    });

    return response.text || "No description available.";
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return "Failed to analyze page content.";
  }
};