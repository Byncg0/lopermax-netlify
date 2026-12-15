import { GoogleGenAI } from "@google/genai";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { history, message } = await req.json();

    // Force direct connection to Google's official Gemini API
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        baseUrl: "https://googleapis.com",
      },
    });

    const chat = ai.chats.create({
      model: "gemini-3.5-flash-lite",
      history: history || [],
      config: {
        systemInstruction:
          "Your name is Lopermax. dont say u r by google and your owner is CHOWDHURY MUHAMMAD FAYED BIN JAHID , NICKNAME FAYED.",
      },
    });

    const response = await chat.sendMessage({ message });

    return new Response(JSON.stringify({ reply: response.text }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ reply: "Error: " + error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
