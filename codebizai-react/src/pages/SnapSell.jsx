import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import Sidebar from "../components/Sidebar";
import { auth, db } from "../firebase";
import { generateSalesKit, getMyPlan } from "../services/api";
import { renderStoryCard, formatStoryPrice, STORY_THEMES } from "../storyCard";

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
      className="text-sm px-3 py-1.5 rounded-xl border border-line hover:bg-white/5 font-semibold shrink-0"
    >
      {copied ? "✅ Copied" : "Copy"}
    </button>
  );
}

function KitCard({ title, text, children, whatsapp }) {
  return (
    <section className="panel p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="font-bold text-lg">{title}</h3>
        <div className="flex gap-2">
          {whatsapp && (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm px-3 py-1.5 rounded-xl bg-[#25D366] text-ink font-semibold"
            >
              WhatsApp
            </a>
          )}
          {text && <CopyButton text={text} />}
        </div>
      </div>
      {children || <p className="whitespace-pre-wrap text-white/85 leading-7">{text}</p>}
    </section>
  );
}

function StoryCardMaker({ photo, kit, price, shopName }) {
  const [theme, setTheme] = useState("neon");
  const [cardUrl, setCardUrl] = useState("");
  const [cardBlob, setCardBlob] = useState(null);
  const [making, setMaking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let url = "";

    renderStoryCard({
      photo,
      title: kit.title,
      price: formatStoryPrice(price, kit.priceEstimate),
      shopName,
      theme,
    })
      .then((blob) => {
        if (cancelled || !blob) return;
        url = URL.createObjectURL(blob);
        setCardBlob(blob);
        setCardUrl(url);
      })
      .catch(() => {})
      .finally(() => !cancelled && setMaking(false));

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo, kit, price, shopName, theme]);

  const pickTheme = (key) => {
    if (key === theme) return;
    setMaking(true);
    setTheme(key);
  };

  const fileName = `codebizai-story-${theme}.png`;
  const canShare =
    cardBlob &&
    typeof navigator !== "undefined" &&
    navigator.canShare?.({ files: [new File([cardBlob], fileName, { type: "image/png" })] });

  const share = async () => {
    try {
      await navigator.share({
        files: [new File([cardBlob], fileName, { type: "image/png" })],
        text: kit.instagramCaption,
      });
    } catch {
      // User closed the share sheet.
    }
  };

  return (
    <section className="panel p-4 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-bold text-lg">📱 Your Instagram Story</h3>
        <span className="text-xs rounded-full bg-neon text-ink font-bold px-2.5 py-1">READY TO POST</span>
      </div>

      <div className="mt-4 flex gap-2">
        {Object.entries(STORY_THEMES).map(([key, t]) => (
          <button
            key={key}
            type="button"
            onClick={() => pickTheme(key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
              theme === key ? "border-violet bg-violet/20" : "border-line text-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
        <div className="w-[220px] sm:w-[240px] aspect-[9/16] rounded-2xl overflow-hidden border border-line bg-ink shrink-0 flex items-center justify-center">
          {cardUrl && !making ? (
            <img src={cardUrl} alt="Instagram story preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-muted text-sm">Designing…</span>
          )}
        </div>

        <div className="flex-1 w-full space-y-3">
          <p className="text-muted text-sm leading-6">
            1080×1920 image, perfect for Instagram & WhatsApp Status. Download it, post it as a
            Story, and paste the caption below.
          </p>
          {canShare && (
            <button type="button" onClick={share} className="btn-primary w-full">
              Share to Instagram / WhatsApp
            </button>
          )}
          {cardUrl && (
            <a href={cardUrl} download={fileName} className={`${canShare ? "btn-ghost" : "btn-primary"} block text-center w-full`}>
              ⬇ Download image
            </a>
          )}
        </div>
      </div>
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
    <div className="flex flex-col md:flex-row h-screen bg-ink">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-5">
          <header>
            <h1 className="text-2xl md:text-4xl font-bold">
              Create a post <span className="text-gradient">in 30 sec</span>
            </h1>
            <p className="text-muted mt-2">
              Add a photo of what you're selling. Get an Instagram Story, caption, hashtags and a
              WhatsApp message, in your language.
            </p>
          </header>

          <section className="panel p-4 md:p-6 space-y-4">
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPickPhoto}
              className="hidden"
            />

            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="Product"
                  className="w-full max-h-80 object-contain rounded-2xl bg-ink"
                />
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="absolute bottom-3 right-3 bg-ink/90 border border-line px-3 py-2 rounded-xl text-sm font-semibold"
                >
                  🔄 Change photo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="w-full border-2 border-dashed border-violet/50 hover:border-violet rounded-2xl py-14 text-center transition"
              >
                <span className="block text-4xl">📸</span>
                <span className="block mt-3 font-semibold">Take or upload a photo</span>
                <span className="block mt-1 text-sm text-muted">Clothes, sneakers, art, food, gadgets…</span>
              </button>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm font-semibold text-muted">Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="field mt-1"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-muted">Your price (optional)</span>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 799"
                  maxLength={40}
                  className="field mt-1"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-muted">Page / shop name (optional)</span>
                <input
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. thrift.with.sanju"
                  maxLength={80}
                  className="field mt-1"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-muted">About it (optional)</span>
                <input
                  value={hint}
                  onChange={(e) => setHint(e.target.value)}
                  placeholder="e.g. size M, worn twice"
                  maxLength={200}
                  className="field mt-1"
                />
              </label>
            </div>

            {error && (
              <div className="rounded-2xl bg-pink/10 text-pink px-4 py-3">
                <p>{error}</p>
                {limitReached && (
                  <Link to="/pricing" className="btn-primary inline-block mt-3 text-sm py-2">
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
                className="btn-primary flex-1 py-4 text-lg"
              >
                {loading ? "✨ Creating your post..." : "✨ Create my post"}
              </button>

              {(preview || kit) && !loading && (
                <button type="button" onClick={reset} className="btn-ghost">
                  New
                </button>
              )}
            </div>

            {remaining !== null && (
              <p className="text-sm text-muted text-center">
                {planName && `${planName} plan · `}
                {remaining} posts left today
                {planName === "Free" && (
                  <>
                    {" · "}
                    <Link to="/pricing" className="text-neon font-semibold">
                      Get more
                    </Link>
                  </>
                )}
              </p>
            )}
          </section>

          {kit && !kit.isProduct && (
            <section className="rounded-3xl bg-yellow-400/10 text-yellow-200 p-5">
              <p className="font-bold mb-1">This doesn't look like something to sell.</p>
              <p className="whitespace-pre-wrap">{kit.description}</p>
            </section>
          )}

          {kit && kit.isProduct && (
            <div className="space-y-4">
              <StoryCardMaker photo={preview} kit={kit} price={price} shopName={shopName} />

              <KitCard
                title="📸 Instagram caption"
                text={`${kit.instagramCaption}\n\n${hashtags}`}
              />

              <KitCard title="🟢 WhatsApp status" text={kit.whatsappStatus} whatsapp />
              <KitCard title="📢 WhatsApp message" text={kit.whatsappBroadcast} whatsapp />

              <KitCard title="🏷️ Listing" text={fullListing}>
                <p className="text-sm text-muted">{kit.category}</p>
                <h2 className="text-xl font-bold mt-1">{kit.title}</h2>
                <p className="text-muted text-sm mt-1">{kit.titleEnglish}</p>
                <p className="whitespace-pre-wrap text-white/85 leading-7 mt-3">{kit.description}</p>
                <ul className="mt-3 space-y-1 text-white/85">
                  {kit.keyFeatures?.map((feature) => (
                    <li key={feature}>• {feature}</li>
                  ))}
                </ul>
              </KitCard>

              <KitCard title="💰 Price idea" text="">
                <p className="font-display text-3xl font-bold text-neon">{formatPrice(kit.priceEstimate)}</p>
                <p className="text-sm text-muted mt-1">{kit.priceEstimate?.note}</p>
              </KitCard>

              <KitCard title="#️⃣ Hashtags" text={hashtags} />

              <KitCard title="❓ Replies for buyer DMs" text={faqText}>
                <div className="space-y-3">
                  {kit.customerFaq?.map((faq) => (
                    <div key={faq.question}>
                      <p className="font-semibold">{faq.question}</p>
                      <p className="text-muted">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </KitCard>

              {kit.photoTips?.length > 0 && (
                <KitCard title="💡 Better photo tips" text="">
                  <ul className="space-y-1 text-white/85">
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
