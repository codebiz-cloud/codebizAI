import { FieldValue } from "firebase-admin/firestore";
import { computeNewSubscription, indiaDayKey } from "./plans.js";

/**
 * Stores subscriptions, payments and daily usage.
 * Firestore collections (server-only writes):
 *   subscriptions/{uid}  { plan, expiresAt }
 *   payments/{paymentId} { uid, plan, orderId, amount }  -> stops double activation
 *   usage/{uid}          { day, snapSell }
 *   courseAccess/{uid}   { bought: [courseId, ...] }
 */
export function createFirestoreBilling(db) {
  const subRef = (uid) => db.collection("subscriptions").doc(uid);
  const usageRef = (uid) => db.collection("usage").doc(uid);

  return {
    paymentsEnabled: true,

    async getSubscription(uid) {
      const snap = await subRef(uid).get();
      return snap.exists ? snap.data() : null;
    },

    async activatePayment({ uid, planId, paymentId, orderId, amount }) {
      const payRef = db.collection("payments").doc(paymentId);

      return db.runTransaction(async (tx) => {
        const [paySnap, subSnap] = await Promise.all([tx.get(payRef), tx.get(subRef(uid))]);

        if (paySnap.exists) {
          return { alreadyApplied: true, subscription: subSnap.data() || null };
        }

        const next = computeNewSubscription(subSnap.exists ? subSnap.data() : null, planId);

        tx.set(payRef, {
          uid,
          plan: planId,
          orderId,
          amount,
          createdAt: FieldValue.serverTimestamp(),
        });
        tx.set(subRef(uid), { ...next, updatedAt: FieldValue.serverTimestamp() });

        return { alreadyApplied: false, subscription: next };
      });
    },

    async getCourses(uid) {
      const snap = await db.collection("courseAccess").doc(uid).get();
      return snap.exists ? snap.data().bought || [] : [];
    },

    async activateCourse({ uid, courseId, paymentId, orderId, amount }) {
      const payRef = db.collection("payments").doc(paymentId);

      return db.runTransaction(async (tx) => {
        if ((await tx.get(payRef)).exists) return { alreadyApplied: true };

        tx.set(payRef, {
          uid,
          course: courseId,
          orderId,
          amount,
          createdAt: FieldValue.serverTimestamp(),
        });
        tx.set(
          db.collection("courseAccess").doc(uid),
          { bought: FieldValue.arrayUnion(courseId), updatedAt: FieldValue.serverTimestamp() },
          { merge: true }
        );

        return { alreadyApplied: false };
      });
    },

    async getUsage(uid, feature) {
      const snap = await usageRef(uid).get();
      const data = snap.exists ? snap.data() : null;
      return data && data.day === indiaDayKey() ? Number(data[feature] || 0) : 0;
    },

    // Returns uses left after this one, or -1 when the daily limit is reached.
    async takeUse(uid, feature, limit) {
      return db.runTransaction(async (tx) => {
        const snap = await tx.get(usageRef(uid));
        const data = snap.exists ? snap.data() : null;
        const today = indiaDayKey();
        const used = data && data.day === today ? Number(data[feature] || 0) : 0;

        if (used >= limit) return -1;

        tx.set(usageRef(uid), data && data.day === today
          ? { ...data, [feature]: used + 1 }
          : { day: today, [feature]: 1 });

        return limit - (used + 1);
      });
    },

    async refundUse(uid, feature) {
      await db.runTransaction(async (tx) => {
        const snap = await tx.get(usageRef(uid));
        const data = snap.exists ? snap.data() : null;

        if (data && data.day === indiaDayKey() && data[feature] > 0) {
          tx.update(usageRef(uid), { [feature]: data[feature] - 1 });
        }
      });
    },
  };
}

/**
 * Used when Firestore admin access is not configured (local development).
 * Payments are switched off so no one can pay without the plan being saved.
 */
export function createMemoryBilling() {
  const usage = new Map();

  return {
    paymentsEnabled: false,

    async getSubscription() {
      return null;
    },

    async activatePayment() {
      throw new Error("Payments are not configured");
    },

    async getCourses() {
      return [];
    },

    async activateCourse() {
      throw new Error("Payments are not configured");
    },

    async getUsage(uid, feature) {
      const data = usage.get(uid);
      return data && data.day === indiaDayKey() ? data[feature] || 0 : 0;
    },

    async takeUse(uid, feature, limit) {
      const today = indiaDayKey();
      const data = usage.get(uid);
      const used = data && data.day === today ? data[feature] || 0 : 0;

      if (used >= limit) return -1;

      usage.set(uid, { ...(data && data.day === today ? data : { day: today }), [feature]: used + 1 });
      return limit - (used + 1);
    },

    async refundUse(uid, feature) {
      const data = usage.get(uid);
      if (data && data.day === indiaDayKey() && data[feature] > 0) data[feature] -= 1;
    },
  };
}
