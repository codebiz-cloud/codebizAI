import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));

// Local credentials remain server-only. Deployment platforms provide these
// variables directly; local development loads server/.env.
// (Loaded before the other local modules read process.env.)
dotenv.config({ path: path.resolve(serverDirectory, ".env") });

const { GoogleGenAI } = await import("@google/genai");
const { default: Razorpay } = await import("razorpay");
const { firestore } = await import("./firebaseAdmin.js");
const { requireUser } = await import("./auth.js");
const { createFirestoreBilling, createMemoryBilling } = await import("./billing.js");
const { publicPlans, getActivePlan } = await import("./plans.js");
const { registerPaymentRoutes, registerPaymentWebhook } = await import("./payments.js");
const { loadCourseContent, registerCourseRoutes } = await import("./courses.js");
const { validateSnapSellInput, generateSalesKit } = await import("./snapSell.js");

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ==============================
// GEMINI
// ==============================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODELS = ["gemini-3.6-flash", "gemini-3.5-flash"];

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
// RAZORPAY + BILLING
// ==============================

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

if (!RAZORPAY_KEY_ID) console.warn("⚠️ RAZORPAY_KEY_ID is missing");
if (!RAZORPAY_KEY_SECRET) console.warn("⚠️ RAZORPAY_KEY_SECRET is missing");
if (!RAZORPAY_WEBHOOK_SECRET) console.warn("⚠️ RAZORPAY_WEBHOOK_SECRET is missing (webhook disabled)");

const razorpay =
  RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET
    ? new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
    : null;

const billing = firestore ? createFirestoreBilling(firestore) : createMemoryBilling();

// Webhook needs the raw body, so it is registered before express.json().
registerPaymentWebhook(app, {
  razorpay,
  billing,
  webhookSecret: RAZORPAY_WEBHOOK_SECRET,
});

// Larger limit so Snap & Sell can receive a product photo.
app.use(express.json({ limit: "10mb" }));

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
// PLANS
// ==============================

app.get("/api/plans", (req, res) => {
  res.json({
    success: true,
    plans: publicPlans(),
    paymentsEnabled: Boolean(razorpay && billing.paymentsEnabled),
  });
});

app.get("/api/me/plan", requireUser, async (req, res) => {
  try {
    const subscription = await billing.getSubscription(req.user.uid);
    const { plan, expiresAt } = getActivePlan(subscription);
    const used = await billing.getUsage(req.user.uid, "snapSell");

    return res.json({
      success: true,
      plan: { id: plan.id, name: plan.name, snapSellPerDay: plan.snapSellPerDay },
      expiresAt,
      snapSellLeftToday: Math.max(0, plan.snapSellPerDay - used),
    });
  } catch (error) {
    console.error("❌ Plan lookup failed:", error);
    return res.status(500).json({ success: false, error: "Could not load your plan." });
  }
});

const courseContent = loadCourseContent();

registerPaymentRoutes(app, {
  razorpay,
  billing,
  keyId: RAZORPAY_KEY_ID,
  keySecret: RAZORPAY_KEY_SECRET,
  coursesReady: Boolean(courseContent),
});

registerCourseRoutes(app, { razorpay, billing, content: courseContent });

// ==============================
// AI CHAT
// ==============================

app.post("/api/chat", requireUser, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    if (!ai) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is not configured",
      });
    }

    let response;

    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODELS[0],
        contents: message,
      });
    } catch {
      console.log("⚠️ Primary Gemini model failed. Trying fallback...");

      response = await ai.models.generateContent({
        model: GEMINI_MODELS[1],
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
// AI VIDEO GENERATOR
// ==============================

app.post("/api/video/generate", requireUser, async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        error: "Video prompt is required",
      });
    }

    if (!ai) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is not configured",
      });
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODELS[0],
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
// SNAP & SELL (photo -> sales kit)
// ==============================

app.post("/api/snap-sell", requireUser, async (req, res) => {
  console.log(`📸 Snap & Sell request from ${req.user.uid.slice(0, 6)}… (${Math.round(JSON.stringify(req.body || {}).length / 1024)} KB)`);
  const { error, value } = validateSnapSellInput(req.body);

  if (error) {
    return res.status(400).json({ success: false, error });
  }

  if (!ai) {
    return res.status(500).json({
      success: false,
      error: "GEMINI_API_KEY is not configured",
    });
  }

  const uid = req.user.uid;
  let plan;
  let remaining;

  try {
    plan = getActivePlan(await billing.getSubscription(uid)).plan;
    remaining = await billing.takeUse(uid, "snapSell", plan.snapSellPerDay);
  } catch (err) {
    console.error("❌ Usage check failed:", err);
    return res.status(500).json({ success: false, error: "Please try again in a moment." });
  }

  if (remaining < 0) {
    return res.status(429).json({
      success: false,
      limitReached: true,
      plan: plan.id,
      error:
        plan.id === "free"
          ? `You used all ${plan.snapSellPerDay} free posts today. Upgrade to create more.`
          : `You used all ${plan.snapSellPerDay} posts for today. Please come back tomorrow.`,
    });
  }

  try {
    const kit = await generateSalesKit(ai, value, GEMINI_MODELS);
    return res.json({ success: true, kit, remaining, plan: plan.id });
  } catch (err) {
    await billing.refundUse(uid, "snapSell").catch(() => {});
    const geminiError = getGeminiErrorResponse(err);
    console.error("Snap & Sell failed:", geminiError.error);

    return res.status(geminiError.status).json({
      success: false,
      error: geminiError.error,
    });
  }
});

// Clear message when a photo is bigger than the JSON limit.
app.use((err, req, res, next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      error: "Photo is too large. Please use a smaller photo.",
    });
  }
  return next(err);
});

// ==============================
// START SERVER
// ==============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 CodeBizAI server running on port ${PORT}`);
});
