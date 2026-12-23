import crypto from "crypto";
import fs from "fs";
import { requireUser } from "./auth.js";

// Single source of truth for courses. The website reads this through
// GET /api/courses, so prices are changed here only.
// "opens" lists the parts a buyer can read.
export const COURSES = {
  counter: {
    id: "counter",
    name: "Selling at the counter",
    price: 199,
    text: "8 lessons on talking to the customer in front of you.",
    opens: ["counter"],
    points: ["Greet without pushing", "Ask what they really need", "Show three options, not thirty", "Answer “too costly”", "Suggest one more item", "Bring customers back"],
  },
  social: {
    id: "social",
    name: "WhatsApp and Instagram selling",
    price: 299,
    text: "10 lessons on getting people to message, visit and order.",
    opens: ["social"],
    points: ["Set up WhatsApp Business", "Take clear photos with a phone", "Write a status that gets replies", "Make simple product Reels", "Plan festival offers", "Track which posts bring sales"],
  },
  both: {
    id: "both",
    name: "Both courses",
    price: 399,
    text: "All 18 lessons. You save ₹99.",
    opens: ["counter", "social", "tools"],
    points: ["Everything in both courses", "30-day action plan", "Customer follow-up tracker", "Festival offer planner"],
  },
};

export const findCourse = (id) => (Object.hasOwn(COURSES, String(id)) ? COURSES[id] : null);

export function publicCourses() {
  return Object.values(COURSES).map(({ id, name, price, text, opens, points }) => ({ id, name, price, text, opens, points }));
}

/** Parts a user can read, from the list of courses they bought. */
export function openedParts(boughtIds) {
  return [...new Set((boughtIds || []).flatMap((id) => findCourse(id)?.opens || []))];
}

// The GitHub repository is public, so the paid lessons are stored encrypted
// (AES-256-GCM). COURSE_CONTENT_KEY is set only on the server.
export function encryptContent(content, hexKey) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(hexKey, "hex"), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(content), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

export function decryptContent(text, hexKey) {
  const raw = Buffer.from(text, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", Buffer.from(hexKey, "hex"), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
}

/** Returns the lessons, or null when the key is missing or wrong. */
export function loadCourseContent(hexKey = process.env.COURSE_CONTENT_KEY) {
  if (!hexKey) {
    console.warn("⚠️ COURSE_CONTENT_KEY is missing: courses cannot be sold");
    return null;
  }

  try {
    return decryptContent(fs.readFileSync(new URL("./content/courses.enc", import.meta.url), "utf8"), hexKey.trim());
  } catch {
    console.error("❌ COURSE_CONTENT_KEY is not correct: courses cannot be sold");
    return null;
  }
}

export function registerCourseRoutes(app, { razorpay, billing, content }) {
  app.get("/api/courses", (req, res) => {
    res.json({
      success: true,
      courses: publicCourses(),
      paymentsEnabled: Boolean(razorpay && billing.paymentsEnabled && content),
    });
  });

  app.get("/api/me/courses", requireUser, async (req, res) => {
    try {
      const bought = await billing.getCourses(req.user.uid);
      return res.json({ success: true, bought, opens: openedParts(bought) });
    } catch (error) {
      console.error("❌ Course lookup failed:", error);
      return res.status(500).json({ success: false, error: "Could not load your courses." });
    }
  });

  app.get("/api/courses/:part/lessons", requireUser, async (req, res) => {
    const { part } = req.params;

    if (!["counter", "social", "tools"].includes(part)) {
      return res.status(404).json({ success: false, error: "Course not found." });
    }

    try {
      if (!openedParts(await billing.getCourses(req.user.uid)).includes(part)) {
        return res.status(403).json({ success: false, error: "Please buy this course to read it." });
      }
      if (!content) {
        return res.status(503).json({ success: false, error: "Lessons are not available right now. Please try again later." });
      }
      res.set("Cache-Control", "private, no-store");
      return res.json({ success: true, part: content[part] });
    } catch (error) {
      console.error("❌ Lessons failed:", error);
      return res.status(500).json({ success: false, error: "Could not load the lessons. Please try again." });
    }
  });
}
