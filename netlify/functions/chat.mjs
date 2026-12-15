import { GoogleGenAI } from "@google/genai";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY is missing in Netlify Environment Variables" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { mode, prompt, aspectRatio = "1:1" } = body;

    if (!prompt || !prompt.trim()) {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const ai = new GoogleGenAI();

    // --- MODE 1: IMAGE GENERATION (Nano Banana 3 via @google/genai) ---
    if (mode === "image") {
      const response = await ai.models.generateContent({
        model: "gemini-nano-banana-3",
        contents: prompt.trim(),
        config: {
          responseModalities: ["Image"],
          imageConfig: {
            aspectRatio: aspectRatio // Supports "1:1", "16:9", "9:16"
          }
        }
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          const mimeType = part.inlineData.mimeType || "image/png";
          const dataUrl = `data:${mimeType};base64,${part.inlineData.data}`;
          return new Response(JSON.stringify({ image: dataUrl }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          });
        }
      }

      throw new Error("No image data returned by Gemini.");
    }

    // --- MODE 2: TEXT CHAT (@google/genai) ---
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt.trim()
    });

    return new Response(JSON.stringify({ reply: response.text }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
