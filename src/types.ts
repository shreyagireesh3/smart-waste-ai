import { GoogleGenAI, Type } from "@google/genai";

export interface WasteAnalysis {
  category: 'Wet' | 'Dry' | 'Hazardous' | 'E-waste' | 'Recyclable' | 'Other';
  confidence: number;
  reasoning: string;
  disposalMethod: string;
  environmentalImpact: string;
  actionSteps: string[];
}

export const WASTE_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: "The category of waste (Wet, Dry, Hazardous, E-waste, Recyclable, Other)",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score from 0 to 1",
    },
    reasoning: {
      type: Type.STRING,
      description: "Detailed reasoning for the classification",
    },
    disposalMethod: {
      type: Type.STRING,
      description: "Appropriate disposal method",
    },
    environmentalImpact: {
      type: Type.STRING,
      description: "Environmental impact of this waste",
    },
    actionSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step actionable guidance",
    },
  },
  required: ["category", "confidence", "reasoning", "disposalMethod", "environmentalImpact", "actionSteps"],
};

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // base64
  analysis?: WasteAnalysis;
  sources?: GroundingSource[];
}
