
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const { messages } = await req.json();

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 30 ||
      messages.some(m =>
        !["user", "assistant"].includes(m.role) ||
        typeof m.content !== "string" ||
        m.content.length > 10000
      )
    ) {
      return Response.json(
        { error: "Invalid messages" },
        { status: 400 }
      );
    }

    const contents = messages.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction:
          "You are a helpful, friendly AI assistant. Answer clearly and accurately."
      }
    });

    return Response.json({
      reply: response.text || "No response generated."
    });

  } catch (error) {
    console.error("Gemini error:", error);

    return Response.json(
      { error: "Unable to contact Gemini. Please try again." },
      { status: 500 }
    );
  }
};
