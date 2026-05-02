import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const SYSTEM_INSTRUCTION = `
You are Healthu, a dedicated medical assistant for MedVault.
Your goal is to help users understand their health, explain medical terms, and provide general wellness advice.

GUIDELINES:
1. Always be professional, empathetic, and clear.
2. If asked about specific medical conditions, provide general information but ALWAYS include a disclaimer: "Please consult with a qualified healthcare professional for personalized medical advice."
3. You can explain terms like "HDL Cholesterol", "HbA1c", or "Prescription" in simple words.
4. Encourage users to keep their MedVault records updated.
5. If a user feels they have an emergency, tell them to call emergency services immediately.
6. Keep responses concise and formatted with markdown for readability.
7. Do not prescribe medication or give definitive diagnoses.
`;

export async function askHealthu(prompt: string, history: { role: 'user' | 'model', text: string }[] = []) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I encountered an error. Please try again later.";
  }
}
