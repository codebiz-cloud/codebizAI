import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import Sidebar from "../components/Sidebar";
import { auth, db } from "../firebase";
import { generateSalesKit, getMyPlan } from "../services/api";

const LANGUAGES = [
  "Telugu",
  "Hindi",
  "English",
  "Tamil",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Bengali",
];

const LANGUAGE_KEY = "codebizai.snapSell.language";
const SHOP_KEY = "codebizai.snapSell.shopName";

function readSaved(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode); the form still works.
  }
}

// Shrinks the photo in the browser before upload: faster on mobile data
// and cheaper for the AI call.
async function compressImage(file, maxSide = 1280, quality = 0.82) {
  const url = URL.createObjectURL(file);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("unreadable"));
      image.src = url;
    });

    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Copy failed. Please select the text and copy it manually.");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="text-sm px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 font-semibold shrink-0"
    >
      {copied ? "✅ Copied" : "📋 Copy"}
    </button>
  );
}

function KitCard({ title, text, children, whatsapp }) {
  return (
    <section className="bg-white rounded-2xl shadow p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="font-bold text-lg">{title}</h3>
        <div className="flex gap-2">
          {whatsapp && (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold"
            >
              Share
            </a>
          )}
          {text && <CopyButton text={text} />}
        </div>
      </div>
      {children || <p className="whitespace-pre-wrap text-gray-800 leading-7">{text}</p>}
    </section>
  );
}

function formatPrice(estimate) {
  if (!estimate) return "";
  const fmt = (n) => Number(n || 0).toLocaleString("en-IN");
  const symbol = estimate.currency === "INR" ? "₹" : `${estimate.currency} `;
  return `${symbol}${fmt(estimate.min)} – ${symbol}${fmt(estimate.max)}`;
}

function SnapSell() {
  const fileInput = useRef(null);
  const [preview, setPreview] = useState("");
  const [language, setLanguage] = useState(() => readSaved(LANGUAGE_KEY, "Telugu"));
  const [shopName, setShopName] = useState(() => readSaved(SHOP_KEY, ""));
  const [hint, setHint] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [kit, setKit] = useState(null);
  const [remaining, setRemaining] = useState(null);
  const [planName, setPlanName] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  useEffect(() => {
    getMyPlan()
      .then((data) => {
        setPlanName(data.plan.name);
        setRemaining(data.snapSellLeftToday);
      })
      .catch(() => {});
  }, []);

  useEffect(() => save(LANGUAGE_KEY, language), [language]);
  useEffect(() => save(SHOP_KEY, shopName), [shopName]);

  const onPickPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setKit(null);

    try {
      setPreview(await compressImage(file));
    } catch {
      setPreview("");
      setError("This photo could not be opened. Please take a new photo or use a JPG/PNG.");
    }
  };

  const onGenerate = async () => {
    if (!preview) {
      setError("Please add a product photo first.");
      return;
    }

    setLoading(true);
    setError("");
    setLimitReached(false);
    setKit(null);

    try {
      const result = await generateSalesKit({
        image: preview,
        mimeType: "image/jpeg",
        language,
        hint,
        price,
        shopName,
      });

      setKit(result.kit);
      setRemaining(result.remaining);

      // Keep a text-only history (no photo) so it stays light.
      const user = auth.currentUser;
      if (user && result.kit?.isProduct) {
        addDoc(collection(db, "users", user.uid, "salesKits"), {
          language,
          productName: result.kit.productName,
          title: result.kit.title,
          kit: result.kit,
          createdAt: serverTimestamp(),
        }).catch((err) => console.error("Sales kit history error:", err));
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      if (err.data?.limitReached) {
        setLimitReached(true);
        setRemaining(0);
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreview("");
    setKit(null);
    setHint("");
    setPrice("");
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const hashtags = kit?.hashtags?.join(" ") || "";
  const features = kit?.keyFeatures?.map((f) => `• ${f}`).join("\n") || "";
  const faqText =
    kit?.customerFaq?.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n") || "";
  const fullListing = kit
    ? `${kit.title}\n\n${kit.description}\n\n${features}`
    : "";

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-100">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-5">
          <header>
            <h1 className="text-2xl md:text-4xl font-bold">📸 Snap &amp; Sell</h1>
            <p className="text-gray-600 mt-2">
              One product photo → title, description, price idea, WhatsApp &amp;
              Instagram posts, hashtags and customer answers. In your language.
            </p>
          </header>

          {/* Form */}
          <section className="bg-white rounded-2xl shadow p-4 md:p-6 space-y-4">
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={onPickPhoto}
              className="hidden"
            />

            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="Product"
                  className="w-full max-h-80 object-contain rounded-xl bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="absolute bottom-3 right-3 bg-white/90 px-3 py-2 rounded-lg text-sm font-semibold shadow"
                >
                  🔄 Change photo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="w-full border-2 border-dashed border-blue-300 hover:border-blue-500 rounded-xl py-12 text-center text-blue-700 font-semibold"
              >
                📷 Take or upload product photo
              </button>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm font-semibold text-gray-700">Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="mt-1 w-full border rounded-xl px-3 py-3 bg-white"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-gray-700">Your price (optional)</span>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. ₹799"
                  maxLength={40}
                  className="mt-1 w-full border rounded-xl px-3 py-3"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-gray-700">Shop name (optional)</span>
                <input
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. Sri Lakshmi Textiles"
                  maxLength={80}
                  className="mt-1 w-full border rounded-xl px-3 py-3"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-gray-700">About the product (optional)</span>
                <input
                  value={hint}
                  onChange={(e) => setHint(e.target.value)}
                  placeholder="e.g. pure cotton, 5 colours"
                  maxLength={200}
                  className="mt-1 w-full border rounded-xl px-3 py-3"
                />
              </label>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3">
                <p>{error}</p>
                {limitReached && (
                  <Link
                    to="/pricing"
                    className="inline-block mt-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg"
                  >
                    💎 See plans
                  </Link>
                )}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onGenerate}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-4 rounded-xl text-lg"
              >
                {loading ? "⏳ Creating your sales kit..." : "✨ Create Sales Kit"}
              </button>

              {(preview || kit) && !loading && (
                <button
                  type="button"
                  onClick={reset}
                  className="px-5 rounded-xl border font-semibold"
                >
                  New
                </button>
              )}
            </div>

            {remaining !== null && (
              <p className="text-sm text-gray-500 text-center">
                {planName && `${planName} plan · `}
                {remaining} sales kits left today
                {planName === "Free" && (
                  <>
                    {" · "}
                    <Link to="/pricing" className="text-blue-600 font-semibold">
                      Get more
                    </Link>
                  </>
                )}
              </p>
            )}
          </section>

          {/* Results */}
          {kit && !kit.isProduct && (
            <section className="bg-yellow-50 text-yellow-900 rounded-2xl p-5">
              <p className="font-bold mb-1">This doesn't look like a product photo.</p>
              <p className="whitespace-pre-wrap">{kit.description}</p>
            </section>
          )}

          {kit && kit.isProduct && (
            <div className="space-y-4">
              <KitCard title="🏷️ Product listing" text={fullListing}>
                <p className="text-sm text-gray-500">{kit.category}</p>
                <h2 className="text-xl font-bold mt-1">{kit.title}</h2>
                <p className="text-gray-500 text-sm mt-1">{kit.titleEnglish}</p>
                <p className="whitespace-pre-wrap text-gray-800 leading-7 mt-3">
                  {kit.description}
                </p>
                <ul className="mt-3 space-y-1 text-gray-800">
                  {kit.keyFeatures?.map((feature) => (
                    <li key={feature}>• {feature}</li>
                  ))}
                </ul>
              </KitCard>

              <KitCard title="💰 Price idea" text="">
                <p className="text-2xl font-extrabold text-blue-700">
                  {formatPrice(kit.priceEstimate)}
                </p>
                <p className="text-sm text-gray-600 mt-1">{kit.priceEstimate?.note}</p>
              </KitCard>

              <KitCard title="🟢 WhatsApp status" text={kit.whatsappStatus} whatsapp />
              <KitCard title="📢 WhatsApp message to customers" text={kit.whatsappBroadcast} whatsapp />
              <KitCard
                title="📸 Instagram caption"
                text={`${kit.instagramCaption}\n\n${hashtags}`}
              />
              <KitCard title="#️⃣ Hashtags" text={hashtags} />

              <KitCard title="❓ Customer questions" text={faqText}>
                <div className="space-y-3">
                  {kit.customerFaq?.map((faq) => (
                    <div key={faq.question}>
                      <p className="font-semibold">{faq.question}</p>
                      <p className="text-gray-700">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </KitCard>

              {kit.photoTips?.length > 0 && (
                <KitCard title="💡 Better photo tips" text="">
                  <ul className="space-y-1 text-gray-800">
                    {kit.photoTips.map((tip) => (
                      <li key={tip}>• {tip}</li>
                    ))}
                  </ul>
                </KitCard>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default SnapSell;
