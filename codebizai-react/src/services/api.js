import { auth } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://codebizai.onrender.com";

// Every AI request carries the user's Firebase login token, so the backend
// can refuse strangers and protect the Gemini bill.
async function authHeaders() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in again.");
  }

  const token = await user.getIdToken();

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function postJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(body),
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Server returned something that is not JSON (e.g. it is waking up).
  }

  if (!response.ok) {
    throw new Error(data.error || "Server error. Please try again.");
  }

  return data;
}

export async function sendMessage(message) {
  const data = await postJson("/api/chat", { message });
  return data.reply;
}

export async function generateSalesKit({ image, mimeType, language, hint, price, shopName }) {
  const data = await postJson("/api/snap-sell", {
    image,
    mimeType,
    language,
    hint,
    price,
    shopName,
  });

  return { kit: data.kit, remaining: data.remaining };
}
