// Single source of truth for plans. The website reads this through
// GET /api/plans, so prices are changed here only.
export const PLANS = {
  free: {
    id: "free",
    name: "Free",
    price: 0,
    days: 0,
    snapSellPerDay: 3,
    features: ["3 posts per day", "Instagram Story designs", "AI hustle coach chat"],
  },
  basic: {
    id: "basic",
    name: "Basic",
    price: 29,
    days: 7,
    snapSellPerDay: 20,
    features: ["20 posts per day", "Valid for 7 days", "All 8 languages"],
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 199,
    days: 30,
    snapSellPerDay: 50,
    popular: true,
    features: ["50 posts per day", "Valid for 30 days", "All 8 languages"],
  },
  business: {
    id: "business",
    name: "Business",
    price: 499,
    days: 30,
    snapSellPerDay: 200,
    features: [
      "200 posts per day",
      "Valid for 30 days",
      "For shops & resellers with many products",
    ],
  },
};

export const PAID_PLAN_IDS = ["basic", "pro", "business"];

// Plans need the Gemini tools. Set to true again only when GEMINI_API_KEY is back.
export const PLANS_ON_SALE = false;

const DAY_MS = 24 * 60 * 60 * 1000;

export function publicPlans() {
  return Object.values(PLANS).map(({ id, name, price, days, snapSellPerDay, features, popular }) => ({
    id,
    name,
    price,
    days,
    snapSellPerDay,
    features,
    popular: Boolean(popular),
  }));
}

/** The plan a user has right now (expired paid plans fall back to Free). */
export function getActivePlan(subscription, now = Date.now()) {
  const plan = subscription && PLANS[subscription.plan];

  if (plan && plan.id !== "free" && Number(subscription.expiresAt) > now) {
    return { plan, expiresAt: Number(subscription.expiresAt) };
  }

  return { plan: PLANS.free, expiresAt: null };
}

/**
 * Subscription after a successful payment.
 * Time stacks: new days are added on top of any time still left,
 * and the user keeps the higher of the two plans.
 */
export function computeNewSubscription(current, planId, now = Date.now()) {
  const bought = PLANS[planId];

  if (!bought || bought.id === "free") {
    throw new Error(`Unknown paid plan: ${planId}`);
  }

  const active = getActivePlan(current, now);
  const startFrom = active.expiresAt ? active.expiresAt : now;
  const plan = active.plan.price > bought.price ? active.plan : bought;

  return {
    plan: plan.id,
    expiresAt: startFrom + bought.days * DAY_MS,
  };
}

/** Date key for daily limits, using Indian time so limits reset at midnight IST. */
export function indiaDayKey(now = Date.now()) {
  return new Date(now + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
