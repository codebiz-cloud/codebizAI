import { auth } from "../firebase";
import { createOrder, verifyPayment } from "./api";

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
 * Opens Razorpay checkout for a plan.
 * Resolves with { plan, expiresAt } after the server confirms the payment,
 * resolves with null if the user closes the payment window.
 */
export async function buyPlan(planId) {
  await loadRazorpay();
  const { order, keyId, plan } = await createOrder(planId);
  const user = auth.currentUser;

  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: keyId,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      name: "CodeBizAI",
      description: `${plan.name} plan – ${plan.days} days`,
      prefill: {
        email: user?.email || "",
        name: user?.displayName || "",
      },
      theme: { color: "#2563eb" },
      handler: async (response) => {
        try {
          const result = await verifyPayment(response);
          resolve({ plan: result.plan, expiresAt: result.expiresAt });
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
