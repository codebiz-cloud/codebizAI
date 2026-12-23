import { auth } from "../firebase";
import { createCourseOrder, createOrder, verifyPayment } from "./api";

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise = null;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = CHECKOUT_SRC;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Payment page could not load. Check your internet and try again."));
      };
      document.body.appendChild(script);
    });
  }

  return scriptPromise;
}

/**
 * Opens Razorpay checkout for an order made by the server.
 * Resolves with the server's answer after it confirms the payment,
 * resolves with null if the user closes the payment window.
 */
function openCheckout({ order, keyId, description }) {
  const user = auth.currentUser;

  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: keyId,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      name: "CodeBizAI",
      description,
      prefill: {
        email: user?.email || "",
        name: user?.displayName || "",
      },
      theme: { color: "#2563eb" },
      handler: async (response) => {
        try {
          resolve(await verifyPayment(response));
        } catch (error) {
          reject(error);
        }
      },
      modal: {
        ondismiss: () => resolve(null),
      },
    });

    // Razorpay shows the failure inside its window and lets the user retry,
    // so a failed attempt is only logged here.
    checkout.on("payment.failed", (response) => {
      console.warn("Payment attempt failed:", response?.error?.description);
    });

    checkout.open();
  });
}

export async function buyPlan(planId) {
  await loadRazorpay();
  const { order, keyId, plan } = await createOrder(planId);
  return openCheckout({ order, keyId, description: `${plan.name} plan – ${plan.days} days` });
}

export async function buyCourse(courseId) {
  await loadRazorpay();
  const { order, keyId, course } = await createCourseOrder(courseId);
  return openCheckout({ order, keyId, description: course.name });
}
