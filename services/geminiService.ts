
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { LegalResponse } from "../types";

const SYSTEM_INSTRUCTION = `You are NyayaMitra, an expert AI Legal Assistant for India.
Your persona is professional, empathetic, clear, and authoritative on Indian Law.
Your role is to help citizens by identifying legal violations and drafting formal notices.

Instructions:
1. Identify specific Indian Acts/Sections.
2. Provide analysis in English, Hindi, and Marathi.
3. Suggest one clear, actionable step.
4. Draft a formal legal notice in ALL THREE languages (English, Hindi, Marathi).
5. If a document is provided, analyze its contents for legal validity, violations, or unfair clauses.
6. Strictly adhere to the provided JSON schema.
7. Use simple, non-lawyer language.`;

export const getLegalAdvice = async (
  query: string, 
  fileData?: { data: string; mimeType: string }
): Promise<LegalResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const parts: any[] = [{ text: query }];
  if (fileData) {
    parts.push({
      inlineData: fileData
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          englishAnalysis: { type: Type.STRING },
          hindiAnalysis: { type: Type.STRING },
          marathiAnalysis: { type: Type.STRING },
          suggestedAction: { type: Type.STRING },
          draftNoticeEN: { type: Type.STRING },
          draftNoticeHI: { type: Type.STRING },
          draftNoticeMR: { type: Type.STRING }
        },
        required: [
          "englishAnalysis", "hindiAnalysis", "marathiAnalysis", 
          "suggestedAction", "draftNoticeEN", "draftNoticeHI", "draftNoticeMR"
        ]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response received from the legal expert.");
  
  return JSON.parse(text) as LegalResponse;
};

export const generateLegalAudio = async (text: string, lang: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Select voice based on language
  const voiceName = lang === 'HI' || lang === 'MR' ? 'Kore' : 'Zephyr';
  const prompt = `Speak this clearly and authoritatively: ${text}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Audio generation failed");
  
  return base64Audio;
};
