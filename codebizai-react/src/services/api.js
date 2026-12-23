import { auth } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://codebizai.onrender.com";

// Every private request carries the user's Firebase login token, so the
// backend can refuse strangers and protect the Gemini bill.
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

async function request(path, { method = "GET", body, withAuth = true, timeoutMs = 100_000 } = {}) {
  const headers = withAuth ? await authHeaders() : { "Content-Type": "application/json" };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === "TimeoutError") {
      throw new Error("The server took too long to answer. Please try again.", { cause: error });
    }
    throw new Error("Could not reach CodeBizAI server. Check your internet and try again.", { cause: error });
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Server returned something that is not JSON (e.g. it is waking up).
  }

  if (!response.ok) {
    const error = new Error(data.error || "Server error. Please try again.");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function sendMessage(message) {
  const data = await request("/api/chat", { method: "POST", body: { message } });
  return data.reply;
}

export async function generateSalesKit({ image, mimeType, language, hint, price, shopName }) {
  const data = await request("/api/snap-sell", {
    method: "POST",
    body: { image, mimeType, language, hint, price, shopName },
  });

  return { kit: data.kit, remaining: data.remaining };
}

export async function getPlans() {
  return request("/api/plans", { withAuth: false });
}

export async function getMyPlan() {
  return request("/api/me/plan");
}

export async function createOrder(plan) {
  return request("/api/payment/create-order", { method: "POST", body: { plan } });
}

export async function getCourses() {
  return request("/api/courses", { withAuth: false });
}

export async function getMyCourses() {
  return request("/api/me/courses");
}

export async function getLessons(part) {
  const data = await request(`/api/courses/${part}/lessons`);
  return data.part;
}

export async function createCourseOrder(course) {
  return request("/api/payment/create-course-order", { method: "POST", body: { course } });
}

export async function verifyPayment(razorpayResponse) {
  return request("/api/payment/verify", { method: "POST", body: razorpayResponse });
}
