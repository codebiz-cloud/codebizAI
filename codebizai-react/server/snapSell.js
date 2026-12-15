import { Type } from "@google/genai";

export const SUPPORTED_LANGUAGES = [
  "Telugu",
  "Hindi",
  "English",
  "Tamil",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Bengali",
];

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

// About 6 MB of image data once decoded. The page shrinks photos first,
// so real requests are usually well under 500 KB.
const MAX_BASE64_LENGTH = 8_000_000;

// Per-model limit; two models stay under the website's 100 s wait.
const MODEL_TIMEOUT_MS = 40_000;

const textList = { type: Type.ARRAY, items: { type: Type.STRING } };

export const SALES_KIT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isProduct: {
      type: Type.BOOLEAN,
      description: "false if the photo does not show a sellable product",
    },
    productName: { type: Type.STRING },
    category: { type: Type.STRING },
    titleEnglish: {
      type: Type.STRING,
      description: "Marketplace-style title in English, under 120 characters",
    },
    title: { type: Type.STRING, description: "Same title in the chosen language" },
    description: { type: Type.STRING },
    keyFeatures: textList,
    priceEstimate: {
      type: Type.OBJECT,
      properties: {
        min: { type: Type.NUMBER },
        max: { type: Type.NUMBER },
        currency: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ["min", "max", "currency", "note"],
    },
    whatsappStatus: { type: Type.STRING },
    whatsappBroadcast: { type: Type.STRING },
    instagramCaption: { type: Type.STRING },
    hashtags: textList,
    customerFaq: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "answer"],
      },
    },
    photoTips: textList,
  },
  required: [
    "isProduct",
    "productName",
    "category",
    "titleEnglish",
    "title",
    "description",
    "keyFeatures",
    "priceEstimate",
    "whatsappStatus",
    "whatsappBroadcast",
    "instagramCaption",
    "hashtags",
    "customerFaq",
    "photoTips",
  ],
};

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

/**
 * Checks and tidies the request body.
 * Returns { error } or { value }.
 */
export function validateSnapSellInput(body = {}) {
  const image = typeof body.image === "string" ? body.image : "";
  const base64 = image.replace(/^data:[^;]+;base64,/, "");
  const mimeType = body.mimeType;

  if (!base64) return { error: "Please add a product photo." };

  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    return { error: "Please use a JPG, PNG or WebP photo." };
  }

  if (base64.length > MAX_BASE64_LENGTH) {
    return { error: "Photo is too large. Please use a smaller photo." };
  }

  if (!/^[A-Za-z0-9+/=]+$/.test(base64)) {
    return { error: "Photo could not be read. Please try another photo." };
  }

  const language = SUPPORTED_LANGUAGES.includes(body.language)
    ? body.language
    : "English";

  return {
    value: {
      base64,
      mimeType,
      language,
      hint: clean(body.hint, 200),
      price: clean(body.price, 40),
      shopName: clean(body.shopName, 80),
    },
  };
}

export function buildSnapSellPrompt({ language, hint, price, shopName }) {
  return `
You are CodeBizAI's "Snap & Sell" assistant for small shop owners in India.
Look carefully at the product photo and create a complete, ready-to-post sales kit.

Rules:
- Write every customer-facing text in ${language} (natural, everyday ${language} that shop customers use), except "titleEnglish".
- Describe only what is visible or what the owner told you. Never invent brand names, certifications, materials or guarantees you cannot see.
- Price estimate: a realistic Indian retail range in INR for this kind of product. Put "currency" as "INR". In "note", say in ${language} that it is only an estimate.
${price ? `- The owner's selling price is "${price}". Use it in the messages and centre the estimate around it.` : "- The owner gave no price. Messages should invite customers to ask for the price."}
${shopName ? `- Shop name: "${shopName}". Mention it in the WhatsApp and Instagram texts.` : ""}
${hint ? `- Owner's note about the product: "${hint}".` : ""}
- whatsappStatus: short and catchy, max 2 lines, 1-3 emojis.
- whatsappBroadcast: a friendly message to existing customers, 4-6 lines, ending with a clear call to action (reply / visit shop).
- instagramCaption: engaging caption, 3-6 lines with emojis.
- hashtags: 8-12 relevant hashtags, mixing English and ${language} where natural, each starting with #.
- keyFeatures: 4-6 short points.
- customerFaq: 4 questions customers usually ask about this product, with short answers. If the answer depends on the shop (stock, delivery), say "please ask the shop" in ${language}.
- photoTips: 2-3 short tips in ${language} to take a better photo of this product for selling.
- If the photo does not show a sellable product, set isProduct to false, explain briefly in "description", and keep other fields short.
`.trim();
}

function parseKit(text) {
  const kit = JSON.parse(text);

  if (!kit || typeof kit !== "object" || typeof kit.title !== "string") {
    throw new Error("Unexpected AI response shape");
  }

  return kit;
}

/**
 * Calls Gemini with the photo and returns the parsed sales kit.
 * Tries the primary model first, then the fallback model.
 */
export async function generateSalesKit(ai, input, models) {
  const request = (model) =>
    ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: input.mimeType, data: input.base64 } },
            { text: buildSnapSellPrompt(input) },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: SALES_KIT_SCHEMA,
        temperature: 0.7,
        // Never let one slow AI call hang the request.
        abortSignal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
        httpOptions: { timeout: MODEL_TIMEOUT_MS },
      },
    });

  let lastError;

  for (const model of models) {
    const started = Date.now();
    try {
      const response = await request(model);
      const kit = parseKit(response.text);
      console.log(`✅ Snap & Sell ok on ${model} in ${Date.now() - started} ms`);
      return kit;
    } catch (error) {
      lastError = error;
      console.warn(
        `⚠️ Snap & Sell failed on ${model} after ${Date.now() - started} ms:`,
        String(error?.message || error).slice(0, 300)
      );
    }
  }

  throw lastError;
}
