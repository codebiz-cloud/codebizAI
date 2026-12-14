import crypto from "crypto";
import express from "express";
import { PLANS, PAID_PLAN_IDS, getActivePlan } from "./plans.js";
import { requireUser } from "./auth.js";

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function hmacHex(secret, data) {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

class PaymentError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Confirms a payment with Razorpay itself (never trusting the browser) and
 * switches on the plan. Safe to call twice for the same payment.
 */
export async function applyOrderPayment({ razorpay, billing, orderId, paymentId, expectedUid }) {
  const order = await razorpay.orders.fetch(orderId);
  const uid = order?.notes?.uid;
  const planId = order?.notes?.plan;
  const plan = PLANS[planId];

  if (!uid || !plan || !PAID_PLAN_IDS.includes(planId)) {
    throw new PaymentError(400, "This order does not belong to CodeBizAI.");
  }

  if (expectedUid && uid !== expectedUid) {
    throw new PaymentError(403, "This payment belongs to another account.");
  }

  if (Number(order.amount) !== plan.price * 100 || order.currency !== "INR") {
    throw new PaymentError(400, "Order amount does not match the plan.");
  }

  let payment = await razorpay.payments.fetch(paymentId);

  if (payment.order_id !== orderId) {
    throw new PaymentError(400, "Payment does not match the order.");
  }

  // If auto-capture is off in Razorpay settings, capture it here.
  if (payment.status === "authorized") {
    payment = await razorpay.payments.capture(paymentId, order.amount, "INR");
  }

  if (payment.status !== "captured") {
    throw new PaymentError(409, "Payment is not complete yet. If money was taken, your plan will start in a few minutes.");
  }

  const result = await billing.activatePayment({
    uid,
    planId,
    paymentId,
    orderId,
    amount: Number(order.amount),
  });

  return { uid, planId, ...result };
}

function sendError(res, error, fallback) {
  const status = error instanceof PaymentError ? error.status : 500;
  if (status === 500) console.error("❌ Payment error:", error);
  return res.status(status).json({
    success: false,
    error: status === 500 ? fallback : error.message,
  });
}

/**
 * Webhook must be registered BEFORE express.json(), because Razorpay's
 * signature is checked on the raw body.
 */
export function registerPaymentWebhook(app, { razorpay, billing, webhookSecret }) {
  app.post(
    "/api/payment/webhook",
    express.raw({ type: "application/json", limit: "1mb" }),
    async (req, res) => {
      if (!webhookSecret || !razorpay || !billing.paymentsEnabled) {
        return res.status(503).json({ success: false, error: "Webhook not configured" });
      }

      const signature = req.headers["x-razorpay-signature"];
      const body = Buffer.isBuffer(req.body) ? req.body : Buffer.from("");

      if (!signature || !safeEqual(hmacHex(webhookSecret, body), signature)) {
        return res.status(400).json({ success: false, error: "Invalid signature" });
      }

      let event;
      try {
        event = JSON.parse(body.toString("utf8"));
      } catch {
        return res.status(400).json({ success: false, error: "Invalid JSON" });
      }

      const payment = event?.payload?.payment?.entity;

      if (!["payment.captured", "order.paid"].includes(event.event) || !payment?.order_id) {
        return res.json({ success: true, ignored: true });
      }

      try {
        await applyOrderPayment({
          razorpay,
          billing,
          orderId: payment.order_id,
          paymentId: payment.id,
        });
        return res.json({ success: true });
      } catch (error) {
        // 4xx = not ours / bad data: acknowledge so Razorpay stops retrying.
        if (error instanceof PaymentError) {
          console.warn("⚠️ Webhook ignored:", error.message);
          return res.json({ success: true, ignored: true });
        }
        console.error("❌ Webhook processing failed:", error);
        return res.status(500).json({ success: false });
      }
    }
  );
}

export function registerPaymentRoutes(app, { razorpay, billing, keyId, keySecret }) {
  const ready = () => Boolean(razorpay && keyId && keySecret && billing.paymentsEnabled);

  app.post("/api/payment/create-order", requireUser, async (req, res) => {
    const planId = req.body?.plan;
    const plan = PLANS[planId];

    if (!plan || !PAID_PLAN_IDS.includes(planId)) {
      return res.status(400).json({ success: false, error: "Invalid plan selected" });
    }

    if (!ready()) {
      return res.status(503).json({
        success: false,
        error: "Payments are not available right now. Please try again later.",
      });
    }

    try {
      const order = await razorpay.orders.create({
        amount: plan.price * 100,
        currency: "INR",
        receipt: `cb_${planId}_${Date.now()}`,
        notes: { uid: req.user.uid, plan: planId },
      });

      return res.json({
        success: true,
        keyId,
        order: { id: order.id, amount: order.amount, currency: order.currency },
        plan: { id: plan.id, name: plan.name, price: plan.price, days: plan.days },
      });
    } catch (error) {
      return sendError(res, error, "Unable to start payment. Please try again.");
    }
  });

  app.post("/api/payment/verify", requireUser, async (req, res) => {
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } =
      req.body || {};

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ success: false, error: "Payment verification details are required" });
    }

    if (!ready()) {
      return res.status(503).json({ success: false, error: "Payments are not configured" });
    }

    if (!safeEqual(hmacHex(keySecret, `${orderId}|${paymentId}`), signature)) {
      return res.status(400).json({ success: false, verified: false, error: "Invalid payment signature" });
    }

    try {
      const result = await applyOrderPayment({
        razorpay,
        billing,
        orderId,
        paymentId,
        expectedUid: req.user.uid,
      });
      const active = getActivePlan(result.subscription);

      return res.json({
        success: true,
        verified: true,
        plan: { id: active.plan.id, name: active.plan.name },
        expiresAt: active.expiresAt,
      });
    } catch (error) {
      return sendError(res, error, "Payment check failed. If money was taken, your plan will start in a few minutes.");
    }
  });
}
