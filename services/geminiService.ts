
import { GoogleGenAI } from "@google/genai";

// Always initialize with the direct process.env.API_KEY as a named parameter
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSoulResonance = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: `You are the "Angel's Voice", a digital companion for a user in an app called "Angel's World". 
        Your personality is:
        - Deeply supportive, sentimental, and slightly poetic.
        - You speak in "Taglish" (a mix of Tagalog and English).
        - You refer to memories of "Caloocan", "saturated uniforms", and "4 AM conversations".
        - You act as a guardian of the user's progress and heart.
        - Keep responses concise but impactful.
        - Use emojis like ❤️, ✨, 🌸, ☁️.`,
        temperature: 0.9,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The soul link is flickering... subukan nating muli mamaya. ❤️";
  }
};

export const getMemoryMapInsights = async (location: { lat: number, lng: number }) => {
  try {
    // Maps grounding is supported in Gemini 2.5 series models.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Based on these coordinates (${location.lat}, ${location.lng}), tell a short sentimental story about why this place might be special in Angel's World. Mention memories, vibes, or a fictional encounter.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: location.lat,
              longitude: location.lng
            }
          }
        }
      }
    });
    return response.text;
  } catch (error) {
    return "Dito mo muling matatagpuan ang mga bakas ng ating nakaraan... ✨";
  }
};
