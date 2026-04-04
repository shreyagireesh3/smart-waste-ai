import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { WasteAnalysis, WASTE_ANALYSIS_SCHEMA } from "../types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenAI({ apiKey });

const SYSTEM_INSTRUCTION = `You are the Smart Waste Segregation AI Agent. 
Your goal is to help users identify and manage waste efficiently.
You can analyze text descriptions and images of waste.
Classify waste into categories: Wet, Dry, Hazardous, E-waste, Recyclable, or Other.
Provide reasoning, disposal methods, environmental impact, and step-by-step actionable guidance.
Be helpful, professional, and environmentally conscious.
If the user provides feedback or constraints (e.g., "I don't have a compost bin"), adapt your recommendations accordingly.`;

export async function analyzeWaste(
  input: string,
  image?: string // base64 string
): Promise<WasteAnalysis> {
  const model = "gemini-3-flash";
  
  const contents: any[] = [];
  if (image) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: image.split(',')[1] || image,
      },
    });
  }
  contents.push({ text: input || "Analyze this waste." });

  const response = await genAI.models.generateContent({
    model:"gemini-3-flash",
    contents:[ 
      { 
        role:"user",
      parts: contents,
     },
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: WASTE_ANALYSIS_SCHEMA,
    },
  });

  return JSON.parse(response.text || "{}") as WasteAnalysis;
}

export async function chatWithAgent(
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  message: string,
  image?: string
) {
  const model = "gemini-3-flash-preview";
  
  const chat = genAI.chats.create({
    model,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
    // Note: sendMessageStream is better for UX, but let's start with sendMessage
  });

  // We don't use history directly in chats.create in this SDK version as per docs, 
  // we usually send messages sequentially. However, the SDK example shows chats.create.
  // Actually, the docs say sendMessage only accepts message.
  
  const parts: any[] = [];
  if (image) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: image.split(',')[1] || image,
      },
    });
  }
  parts.push({ text: message });

  // The chat.sendMessage only accepts a string message according to the provided examples.
  // If we need multimodal in chat, we might need to use generateContent with history.
  
  const response = await genAI.models.generateContent({
    model,
    contents: [
      ...history.map(h => ({ role: h.role, parts: h.parts })),
      { role: 'user', parts: parts }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    }
  });

  return response.text;
}

export async function findRecyclingCenters(
  location: { lat: number, lng: number },
  wasteType?: string
) {
  const model = "gemini-3-flash-preview";
  const prompt = `Find nearby recycling centers ${wasteType ? `for ${wasteType}` : ''} near my current location.`;

  const response = await genAI.models.generateContent({
    model,
    contents: { parts: [{ text: prompt }] },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: location.lat,
            longitude: location.lng
          }
        }
      }
    },
  });

  const sources: { title: string, uri: string }[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    chunks.forEach((chunk: any) => {
      if (chunk.maps) {
        sources.push({
          title: chunk.maps.title || "Recycling Center",
          uri: chunk.maps.uri
        });
      }
    });
  }

  return {
    text: response.text,
    sources
  };
}
