
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";

// Ensure process.env.API_KEY is available
const API_KEY = process.env.API_KEY;

export const createAiClient = () => {
  if (!API_KEY) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey: API_KEY });
};

/**
 * Maps Grounding to find counsellors nearby
 */
export async function searchCounselorsNearby(lat: number, lng: number) {
  const ai = createAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Find high-rated mental health counselors and psychology clinics near this location. Provide their names, specialties, and addresses.",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    },
  });

  const text = response.text;
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  
  return { text, chunks };
}

/**
 * Moderation and Chat helper
 */
export async function moderateMessage(message: string): Promise<{ safe: boolean; reason?: string }> {
  const ai = createAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this community chat message for self-harm, hate speech, or toxicity. Return a JSON response. Message: "${message}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          safe: { type: Type.BOOLEAN },
          reason: { type: Type.STRING }
        },
        required: ["safe"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { safe: true };
  }
}

/**
 * Live API Voice Counselling
 */
export function encodeAudio(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
