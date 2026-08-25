import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import Razorpay from "razorpay";

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));

// Local credentials remain server-only. Deployment platforms provide these
// variables directly; local development loads server/.env.
dotenv.config({ path: path.resolve(serverDirectory, ".env") });

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

// ==============================
// GEMINI
// ==============================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY is missing");
}

const ai = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

function getGeminiErrorResponse(error) {
  const providerMessage = String(error?.message || "");

  if (
    providerMessage.includes("API_KEY_INVALID") ||
    providerMessage.includes("API key not valid")
  ) {
    return {
      status: 502,
      error:
        "Gemini authentication failed. Configure a valid GEMINI_API_KEY in the backend environment and restart the server.",
    };
  }

  return {
    status: 502,
    error: "Gemini could not complete this request. Please try again.",
  };
}

// ==============================
// RAZORPAY
// ==============================

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

if (!RAZORPAY_KEY_ID) {
  console.warn("⚠️ RAZORPAY_KEY_ID is missing");
}

if (!RAZORPAY_KEY_SECRET) {
  console.warn("⚠️ RAZORPAY_KEY_SECRET is missing");
}

const razorpay =
  RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
      })
    : null;

// ==============================
// HEALTH CHECK
// ==============================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "✅ CodeBizAI Backend Running",
  });
});

// ==============================
// AI CHAT
// ==============================

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is not configured",
      });
    }

    let response;

    try {
      response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: message,
      });
    } catch (primaryError) {
      console.log(
        "⚠️ Primary Gemini model failed. Trying fallback..."
      );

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
    const geminiError = getGeminiErrorResponse(error);
    console.error("Gemini request failed:", geminiError.error);

    return res.status(geminiError.status).json({
      success: false,
      error: geminiError.error,
    });
  }
});

// ==============================
// RAZORPAY CREATE ORDER
// ==============================

app.post("/api/payment/create-order", async (req, res) => {
  try {
    const { plan } = req.body;

    const plans = {
      basic: {
        name: "Basic",
        amount: 29,
      },

      pro: {
        name: "Pro",
        amount: 199,
      },

      business: {
        name: "Business",
        amount: 499,
      },
    };

    const selectedPlan = plans[plan];

    if (!selectedPlan) {
      return res.status(400).json({
        success: false,
        error: "Invalid plan selected",
      });
    }

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        error: "Razorpay keys are not configured",
      });
    }

    const order = await razorpay.orders.create({
      amount: selectedPlan.amount * 100,
      currency: "INR",
      receipt: `codebizai_${plan}_${Date.now()}`,
      notes: {
        plan,
        planName: selectedPlan.name,
      },
    });

    return res.json({
      success: true,
      order,
      keyId: RAZORPAY_KEY_ID,
      plan: selectedPlan,
    });
  } catch (error) {
    console.error("❌ Razorpay Order Error:", error);

    return res.status(500).json({
      success: false,
      error:
        error?.message ||
        "Unable to create Razorpay order",
    });
  }
});

// ==============================
// RAZORPAY VERIFY PAYMENT
// ==============================

app.post("/api/payment/verify", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        error: "Payment verification details are required",
      });
    }

    if (!RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        error: "Razorpay secret is not configured",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(
        `${razorpay_order_id}|${razorpay_payment_id}`
      )
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        verified: false,
        error: "Invalid payment signature",
      });
    }

    return res.json({
      success: true,
      verified: true,
      message: "✅ Payment verified successfully",
    });
  } catch (error) {
    console.error(
      "❌ Payment Verification Error:",
      error
    );

    return res.status(500).json({
      success: false,
      error:
        error?.message ||
        "Payment verification failed",
    });
  }
});
// ==============================
// AI VIDEO GENERATOR
// ==============================

app.post("/api/video/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        error: "Video prompt is required",
      });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is not configured",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `
You are CodeBizAI's AI Video Director.

Create a professional video-generation specification from the user's prompt.

Return:
1. Video title
2. Duration
3. Aspect ratio
4. Visual style
5. Scene-by-scene description
6. Camera movement
7. Lighting
8. Background music suggestion
9. Voiceover/script
10. Final video-generation prompt

User video request:
${prompt}
      `,
    });

    return res.json({
      success: true,
      message: response.text,
    });
  } catch (error) {
    const geminiError = getGeminiErrorResponse(error);
    console.error("Video generation failed:", geminiError.error);

    return res.status(geminiError.status).json({
      success: false,
      error: geminiError.error,
    });
  }
});

// ==============================
// START SERVER
// ==============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `🚀 CodeBizAI server running on port ${PORT}`
  );
});
