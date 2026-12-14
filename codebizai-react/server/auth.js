import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Checking a Firebase login token only needs the project id (Google's public
// keys are fetched automatically), so no service-account file is required.
const FIREBASE_PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID || "codebizai-23522";

if (!getApps().length) {
  initializeApp({ projectId: FIREBASE_PROJECT_ID });
}

/**
 * Express middleware: allows the request only when it carries a valid
 * Firebase ID token in "Authorization: Bearer <token>".
 * On success, req.user holds the decoded token (uid, email, ...).
 */
export async function requireUser(req, res, next) {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer (.+)$/);

  if (!match) {
    return res.status(401).json({
      success: false,
      error: "Please log in to use CodeBizAI.",
    });
  }

  try {
    req.user = await getAuth().verifyIdToken(match[1]);
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      error: "Your login has expired. Please log in again.",
    });
  }
}

/**
 * Simple per-user daily limit kept in server memory.
 * It resets when the server restarts; move it to Firestore when paid plans
 * are connected.
 */
export function createDailyLimiter(limit) {
  const usage = new Map();

  return {
    // Returns how many uses are left after this one, or -1 if the limit is hit.
    take(uid) {
      const today = new Date().toISOString().slice(0, 10);
      const entry = usage.get(uid);
      const count = entry && entry.day === today ? entry.count : 0;

      if (count >= limit) return -1;

      usage.set(uid, { day: today, count: count + 1 });
      return limit - (count + 1);
    },

    // Gives a use back when the AI call failed, so users are not charged for errors.
    refund(uid) {
      const entry = usage.get(uid);
      if (entry && entry.count > 0) entry.count -= 1;
    },
  };
}
