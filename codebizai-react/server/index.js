import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ GEMINI_API_KEY is missing");
}

const ai = new GoogleGenAI({
  apiKey,
});

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "✅ CodeBizAI Backend Running",
  });
});

// AI Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is not configured",
      });
    }

    let response;

    // Primary model
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: message,
      });
    } catch (primaryError) {
      console.log(
        "⚠️ Gemini 3.6 unavailable. Trying fallback model..."
      );

      // Fallback model
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
      });
    }

    const reply = response.text;

    if (!reply) {
      return res.status(500).json({
        success: false,
        error: "Gemini returned an empty response",
      });
    }

    return res.json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error("❌ Gemini Error:", error);

    return res.status(500).json({
      success: false,
      error: error?.message || "Gemini API error",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 CodeBizAI server running on port ${PORT}`);
});