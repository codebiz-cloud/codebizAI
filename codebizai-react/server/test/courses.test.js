import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { adminAuth } from "../firebaseAdmin.js";
import { registerCourseRoutes, encryptContent, decryptContent } from "../courses.js";
import { registerPaymentRoutes, registerPaymentWebhook, hmacHex } from "../payments.js";

adminAuth.verifyIdToken = async (token) => ({ uid: token });

const bought = {}, plans = [], done = new Set(), orders = {};
let status = "captured";
const billing = {
  paymentsEnabled: true,
  getCourses: async (uid) => bought[uid] || [],
  activateCourse: async ({ uid, courseId, paymentId }) => {
    if (done.has(paymentId)) return { alreadyApplied: true };
    done.add(paymentId);
    (bought[uid] ||= []).push(courseId);
    return { alreadyApplied: false };
  },
  activatePayment: async ({ planId }) => {
    plans.push(planId);
    return { subscription: { plan: planId, expiresAt: Date.now() + 1e6 } };
  },
};
const razorpay = {
  orders: {
    create: async (o) => (orders[`order_${Object.keys(orders).length}`] = { id: `order_${Object.keys(orders).length}`, ...o }),
    fetch: async (id) => orders[id],
  },
  payments: { fetch: async (id) => ({ id, status, order_id: id.replace("pay", "order") }) },
};
const content = { counter: { name: "secret counter" }, social: { name: "secret social" }, tools: { plan: [] } };
const app = express();
registerPaymentWebhook(app, { razorpay, billing, webhookSecret: "hook" });
app.use(express.json());
registerPaymentRoutes(app, { razorpay, billing, keyId: "k", keySecret: "s", coursesReady: true });
registerCourseRoutes(app, { razorpay, billing, content });
const server = app.listen(0);
test.after(() => server.close());

const call = async (path, uid, body) => {
  const r = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(uid && { Authorization: `Bearer ${uid}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
};
const pay = (uid, order) => {
  const id = order.replace("order", "pay");
  return call("/payment/verify", uid, { razorpay_order_id: order, razorpay_payment_id: id, razorpay_signature: hmacHex("s", `${order}|${id}`) });
};

test("lessons need login and payment", async () => {
  assert.equal((await call("/courses/counter/lessons")).status, 401);
  assert.equal((await call("/courses/counter/lessons", "a")).status, 403);
  assert.doesNotMatch(JSON.stringify((await call("/courses")).data), /secret/);
});

test("buying opens only that course", async () => {
  const { data } = await call("/payment/create-course-order", "a", { course: "counter", price: 1 });
  assert.equal(data.order.amount, 19900);
  assert.equal((await pay("b", data.order.id)).status, 403);
  status = "failed";
  assert.equal((await pay("a", data.order.id)).status, 409);
  status = "captured";
  assert.equal((await pay("a", data.order.id)).data.course.id, "counter");
  assert.equal((await call("/courses/counter/lessons", "a")).data.part.name, "secret counter");
  assert.equal((await call("/courses/social/lessons", "a")).status, 403);
  assert.equal((await call("/payment/create-course-order", "a", { course: "counter" })).status, 409);
});

test("webhook opens the bundle", async () => {
  const { data } = await call("/payment/create-course-order", "c", { course: "both" });
  const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: data.order.id.replace("order", "pay"), order_id: data.order.id } } } });
  const r = await fetch(`http://localhost:${server.address().port}/api/payment/webhook`, { method: "POST", body, headers: { "Content-Type": "application/json", "x-razorpay-signature": hmacHex("hook", body) } });
  assert.equal(r.status, 200);
  assert.deepEqual((await call("/me/courses", "c")).data.opens, ["counter", "social", "tools"]);
});

test("plans are not sold, but an old plan payment is still honoured", async () => {
  assert.equal((await call("/payment/create-order", "d", { plan: "pro" })).status, 410);
  const old = await razorpay.orders.create({ amount: 19900, currency: "INR", notes: { uid: "d", plan: "pro" } });
  assert.equal((await pay("d", old.id)).data.plan.id, "pro");
  assert.deepEqual(plans, ["pro"]);
  assert.equal((await call("/payment/create-course-order", "d", { course: "constructor" })).status, 400);
});

test("encryption needs the right key", () => {
  const key = "ab".repeat(32), text = encryptContent(content, key);
  assert.deepEqual(decryptContent(text, key), content);
  assert.throws(() => decryptContent(text, "cd".repeat(32)));
});
