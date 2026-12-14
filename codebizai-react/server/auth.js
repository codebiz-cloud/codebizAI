import { adminAuth } from "./firebaseAdmin.js";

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
    req.user = await adminAuth.verifyIdToken(match[1]);
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      error: "Your login has expired. Please log in again.",
    });
  }
}
