import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { auth } from "../firebase";
import { getMyPlan, getPlans } from "../services/api";
import { buyPlan } from "../services/payments";

function formatDate(ms) {
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Pricing() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [paymentsEnabled, setPaymentsEnabled] = useState(true);
  const [user, setUser] = useState(null);
  const [myPlan, setMyPlan] = useState(null);
  const [buying, setBuying] = useState("");
  const [message, setMessage] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    getPlans()
      .then((data) => {
        setPlans(data.plans);
        setPaymentsEnabled(data.paymentsEnabled);
      })
      .catch(() => setLoadError("Plans could not load. Please refresh the page."));
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, (current) => {
        setUser(current);
        if (current) {
          getMyPlan().then(setMyPlan).catch(() => setMyPlan(null));
        } else {
          setMyPlan(null);
        }
      }),
    []
  );

  const onBuy = async (planId) => {
    if (!user) {
      navigate("/signup");
      return;
    }

    setBuying(planId);
    setMessage(null);

    try {
      const result = await buyPlan(planId);

      if (result) {
        setMessage({
          type: "success",
          text: `🎉 Payment successful! ${result.plan.name} plan is active till ${formatDate(result.expiresAt)}.`,
        });
        getMyPlan().then(setMyPlan).catch(() => {});
      }
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setBuying("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-extrabold">Simple pricing</h1>
          <p className="text-gray-400 mt-4 text-lg">
            Start free. Pay only when your shop needs more sales kits.
            Pay with UPI, card or net banking.
          </p>

          {myPlan && (
            <p className="mt-6 inline-block bg-blue-600/20 text-blue-300 px-4 py-2 rounded-full text-sm font-semibold">
              Your plan: {myPlan.plan.name}
              {myPlan.expiresAt ? ` · active till ${formatDate(myPlan.expiresAt)}` : ""}
            </p>
          )}
        </div>

        {message && (
          <div
            className={`max-w-xl mx-auto mt-8 rounded-xl px-5 py-4 text-center ${
              message.type === "success" ? "bg-green-600/20 text-green-300" : "bg-red-600/20 text-red-300"
            }`}
          >
            <p>{message.text}</p>
            {message.type === "success" && (
              <Link to="/snap-sell" className="inline-block mt-3 underline font-semibold">
                Go to Snap &amp; Sell →
              </Link>
            )}
          </div>
        )}

        {loadError && <p className="text-center text-red-400 mt-8">{loadError}</p>}

        {!paymentsEnabled && plans.length > 0 && (
          <p className="text-center text-yellow-300 mt-8">
            Paid plans are coming soon. You can use the Free plan now.
          </p>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {plans.map((plan) => {
            const isCurrent = myPlan?.plan?.id === plan.id;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 border flex flex-col ${
                  plan.popular ? "border-blue-500 bg-blue-950/40" : "border-gray-800 bg-gray-900"
                }`}
              >
                {plan.popular && (
                  <span className="self-start text-xs font-bold bg-blue-600 px-3 py-1 rounded-full mb-3">
                    MOST POPULAR
                  </span>
                )}

                <h2 className="text-xl font-bold">{plan.name}</h2>

                <p className="mt-3">
                  <span className="text-4xl font-extrabold">₹{plan.price}</span>
                  {plan.days > 0 && <span className="text-gray-400"> / {plan.days} days</span>}
                </p>

                <ul className="mt-5 space-y-2 text-gray-300 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature}>✓ {feature}</li>
                  ))}
                </ul>

                {plan.price === 0 ? (
                  <Link
                    to={user ? "/snap-sell" : "/signup"}
                    className="mt-6 text-center border border-gray-600 hover:bg-white hover:text-black transition py-3 rounded-xl font-semibold"
                  >
                    {user ? "Use free" : "Start free"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBuy(plan.id)}
                    disabled={!paymentsEnabled || Boolean(buying)}
                    className={`mt-6 py-3 rounded-xl font-semibold transition disabled:opacity-50 ${
                      plan.popular ? "bg-blue-600 hover:bg-blue-700" : "bg-white text-black hover:bg-gray-200"
                    }`}
                  >
                    {buying === plan.id
                      ? "Opening payment..."
                      : isCurrent
                        ? `Add ${plan.days} more days`
                        : `Buy ${plan.name}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-gray-500 text-sm mt-10">
          Plans are one-time payments, not auto-renewing. Buying again adds more days.
          Payments are processed securely by Razorpay. By buying you agree to our{" "}
          <Link to="/terms" className="underline">Terms</Link> and{" "}
          <Link to="/refund-policy" className="underline">Refund Policy</Link>.
        </p>
      </main>

      <Footer />
    </div>
  );
}

export default Pricing;
