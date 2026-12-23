import crypto from "crypto";
import express from "express";
import { PLANS, PAID_PLAN_IDS, PLANS_ON_SALE, getActivePlan } from "./plans.js";
import { requireUser } from "./auth.js";
import { findCourse, openedParts } from "./courses.js";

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
 * switches on the plan or opens the course. Safe to call twice for the same payment.
 */
export async function applyOrderPayment({ razorpay, billing, orderId, paymentId, expectedUid }) {
  const order = await razorpay.orders.fetch(orderId);
  const uid = order?.notes?.uid;
  const planId = order?.notes?.plan;
  const course = findCourse(order?.notes?.course);
  const plan = PAID_PLAN_IDS.includes(planId) ? PLANS[planId] : null;
  const item = course || plan;

  if (!uid || !item) {
    throw new PaymentError(400, "This order does not belong to CodeBizAI.");
  }

  if (expectedUid && uid !== expectedUid) {
    throw new PaymentError(403, "This payment belongs to another account.");
  }

  if (Number(order.amount) !== item.price * 100 || order.currency !== "INR") {
    throw new PaymentError(400, "Order amount does not match the price.");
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
    throw new PaymentError(409, "Payment is not complete yet. If money was taken, your purchase will open in a few minutes.");
  }

  if (course) {
    const result = await billing.activateCourse({
      uid,
      courseId: course.id,
      paymentId,
      orderId,
      amount: Number(order.amount),
    });

    return { uid, courseId: course.id, ...result };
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

export function registerPaymentRoutes(app, { razorpay, billing, keyId, keySecret, coursesReady = false }) {
  const ready = () => Boolean(razorpay && keyId && keySecret && billing.paymentsEnabled);

  app.post("/api/payment/create-order", requireUser, async (req, res) => {
    const planId = req.body?.plan;
    const plan = PLANS[planId];

    if (!plan || !PAID_PLAN_IDS.includes(planId)) {
      return res.status(400).json({ success: false, error: "Invalid plan selected" });
    }

    if (!PLANS_ON_SALE) {
      return res.status(410).json({ success: false, error: "Plans are not on sale now. Please see our courses." });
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

  app.post("/api/payment/create-course-order", requireUser, async (req, res) => {
    const course = findCourse(req.body?.course);

    if (!course) {
      return res.status(400).json({ success: false, error: "Invalid course selected" });
    }

    if (!ready() || !coursesReady) {
      return res.status(503).json({
        success: false,
        error: "Course payments are not open yet. Please try again later.",
      });
    }

    try {
      const open = openedParts(await billing.getCourses(req.user.uid));

      if (course.opens.every((part) => open.includes(part))) {
        return res.status(409).json({ success: false, error: "You already have this course." });
      }

      const order = await razorpay.orders.create({
        amount: course.price * 100,
        currency: "INR",
        receipt: `cb_${course.id}_${Date.now()}`,
        notes: { uid: req.user.uid, course: course.id },
      });

      return res.json({
        success: true,
        keyId,
        order: { id: order.id, amount: order.amount, currency: order.currency },
        course: { id: course.id, name: course.name },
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

      if (result.courseId) {
        const { id, name } = findCourse(result.courseId);
        return res.json({ success: true, verified: true, course: { id, name } });
      }

      const active = getActivePlan(result.subscription);

      return res.json({
        success: true,
        verified: true,
        plan: { id: active.plan.id, name: active.plan.name },
        expiresAt: active.expiresAt,
      });
    } catch (error) {
      return sendError(res, error, "Payment check failed. If money was taken, your purchase will open in a few minutes. Please do not pay again.");
    }
  });
}
