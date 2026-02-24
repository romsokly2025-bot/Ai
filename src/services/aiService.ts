import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type AIModel = 'gemini' | 'gpt' | 'deepseek';
export type Language = 'en' | 'km';

export interface ConversionResult {
  text: string;
  timestamp: number;
  id: string;
  fileName: string;
  type: 'text' | 'image' | 'pdf';
  model: AIModel;
}

export async function processContent(
  content: string | { data: string; mimeType: string },
  model: AIModel,
  language: Language
): Promise<string> {
  // In a real app, you'd have different keys for GPT/DeepSeek.
  // For this demo, we use Gemini for all but label them.
  const systemInstruction = `You are a professional document converter. 
  Your task is to extract and format text from the provided input (text, image, or PDF content).
  The output should be clean, well-structured, and ready to be converted into a Word document.
  Language: ${language === 'km' ? 'Khmer' : 'English'}.
  If the input is in Khmer, ensure the output is in correct Khmer Unicode.
  Maintain the original formatting as much as possible (headings, lists, tables).
  Do not add conversational filler. Just the extracted content.`;

  const modelName = model === 'gemini' ? 'gemini-3-flash-preview' : 'gemini-3-flash-preview'; // Defaulting to Gemini for demo purposes

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: typeof content === 'string' 
        ? [{ parts: [{ text: content }] }]
        : [{ parts: [{ inlineData: content }, { text: "Extract all text from this image/document accurately." }] }],
      config: {
        systemInstruction,
      },
    });

    return response.text || "No content extracted.";
  } catch (error) {
    console.error("AI Processing Error:", error);
    throw new Error("Failed to process content with AI.");
  }
}
