import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const DEFAULT_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "codebizai-23522";

// The service account JSON (from Firebase console) is stored in one env
// variable: either pasted as-is (FIREBASE_SERVICE_ACCOUNT_JSON) or as
// base64 (FIREBASE_SERVICE_ACCOUNT_BASE64).
function loadServiceAccount() {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

  try {
    if (json) return JSON.parse(json);
    if (base64) return JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
  } catch {
    console.error("❌ Firebase service account env variable is not valid JSON");
  }

  return null;
}

const serviceAccount = loadServiceAccount();

if (!getApps().length) {
  initializeApp(
    serviceAccount
      ? {
          credential: cert(serviceAccount),
          projectId: serviceAccount.project_id || DEFAULT_PROJECT_ID,
        }
      : { projectId: DEFAULT_PROJECT_ID }
  );
}

if (!serviceAccount) {
  console.warn(
    "⚠️ FIREBASE_SERVICE_ACCOUNT_JSON is missing: payments are disabled and free limits are kept in memory only"
  );
}

// Checking login tokens works with only the project id.
export const adminAuth = getAuth();

// Reading/writing plans and usage needs the service account.
export const firestore = serviceAccount ? getFirestore() : null;
