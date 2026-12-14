import { GoogleGenAI } from "@google/genai";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { history, message } = await req.json();

    // Force direct connection to Google's Gemini API using your key
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        baseUrl: "https://generativelanguage.googleapis.com",
      },
    });

    const chat = ai.chats.create({
      model: "gemini-3.5-flash-lite",
      history: history || [],
      config: {
        systemInstruction:
          "Your name is Lopermax. Always introduce yourself as Lopermax and be a helpful, friendly AI assistant.",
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
