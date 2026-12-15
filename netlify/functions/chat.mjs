import { GoogleGenAI } from "@google/genai";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await req.json();
    const { mode, prompt, width = "768", height = "768", model = "flux" } = body;

    if (!prompt || !prompt.trim()) {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // --- MODE 1: IMAGE GENERATION ---
    if (mode === "image") {
      const pKey = process.env.POLLINATIONS_API_KEY;
      const seed = Math.floor(Math.random() * 1000000);
      const imgHost = "gen.pollinations.ai";
      const imgUrl =
        "https://" +
        imgHost +
        "/image/" +
        encodeURIComponent(prompt.trim()) +
        "?width=" + width +
        "&height=" + height +
        "&model=" + model +
        "&seed=" + seed +
        "&nologo=true";

      const headers = {};
      if (pKey) {
        headers["Authorization"] = "Bearer " + pKey;
      }

      const imgRes = await fetch(imgUrl, { headers });
      if (!imgRes.ok) {
        throw new Error("Image server returned " + imgRes.status);
      }

      const arrayBuffer = await imgRes.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      const mimeType = imgRes.headers.get("content-type") || "image/png";

      return new Response(
        JSON.stringify({ image: `data:${mimeType};base64,${base64}` }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // --- MODE 2: GEMINI TEXT CHAT (@google/genai SDK) ---
    if (!process.env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY is missing in Netlify Environment Variables" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Automatically reads GEMINI_API_KEY from process.env
    const ai = new GoogleGenAI();

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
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
