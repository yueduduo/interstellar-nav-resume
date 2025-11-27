import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';

let chatSession: Chat | null = null;

export const initChat = () => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("Gemini API Key is missing.");
      return null;
    }

    const ai = new GoogleGenAI({ apiKey });
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
    return chatSession;
  } catch (error) {
    console.error("Failed to initialize Gemini Chat", error);
    return null;
  }
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  if (!chatSession) {
    const session = initChat();
    if (!session) return "⚠️ Systems Offline: API Key missing or connection failed.";
  }

  try {
    const response = await chatSession!.sendMessage({ message });
    return response.text || "I received an empty transmission.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "⚠️ Transmission Error: Unable to reach the core mainframe.";
  }
};
