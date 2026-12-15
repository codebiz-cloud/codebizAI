// Draws a 1080×1920 Instagram/WhatsApp Story image from a product photo.
// Runs fully in the browser (canvas), so it costs no AI credits.

export const STORY_THEMES = {
  neon: {
    label: "Neon",
    overlay: ["rgba(10,10,16,0.35)", "rgba(10,10,16,0.92)"],
    accent: "#C6FF3D",
    badgeText: "#0A0A10",
    frame: "#ffffff",
  },
  sunset: {
    label: "Sunset",
    overlay: ["rgba(139,92,246,0.45)", "rgba(244,63,142,0.92)"],
    accent: "#FFE14D",
    badgeText: "#2A0B2E",
    frame: "#ffffff",
  },
  clean: {
    label: "Clean",
    overlay: ["rgba(255,255,255,0.55)", "rgba(250,247,242,0.96)"],
    accent: "#0A0A10",
    badgeText: "#ffffff",
    frame: "#0A0A10",
    dark: true,
  },
};

const W = 1080;
const H = 1920;
const FONT_STACK = '"Space Grotesk", "Noto Sans Telugu", "Nirmala UI", "Noto Sans", sans-serif';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draws an image to fill (cover) the given box.
function drawCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);

  if (lines.length === maxLines && words.join(" ") !== lines.join(" ")) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 1) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

export function formatStoryPrice(userPrice, estimate) {
  const typed = String(userPrice || "").trim();
  if (typed) return /^\d[\d,]*$/.test(typed) ? `₹${typed}` : typed;
  if (estimate && estimate.max) {
    const fmt = (n) => Number(n).toLocaleString("en-IN");
    return `₹${fmt(estimate.min)}–${fmt(estimate.max)}`;
  }
  return "";
}

/**
 * Returns a PNG Blob of the story card.
 * { photo, title, price, shopName, cta, badge, theme }
 */
export async function renderStoryCard({ photo, title, price, shopName, cta, badge, theme = "neon" }) {
  const t = STORY_THEMES[theme] || STORY_THEMES.neon;
  const img = await loadImage(photo);

  try {
    await document.fonts?.load(`700 72px "Space Grotesk"`);
  } catch {
    // Font not ready: system font is used.
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Blurred background: draw tiny, then scale up (works on every phone browser).
  const tiny = document.createElement("canvas");
  tiny.width = 36;
  tiny.height = 64;
  drawCover(tiny.getContext("2d"), img, 0, 0, 36, 64);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(tiny, 0, 0, W, H);

  const overlay = ctx.createLinearGradient(0, 0, 0, H);
  overlay.addColorStop(0, t.overlay[0]);
  overlay.addColorStop(1, t.overlay[1]);
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, W, H);

  const textColor = t.dark ? "#0A0A10" : "#ffffff";
  const subColor = t.dark ? "rgba(10,10,16,0.65)" : "rgba(255,255,255,0.75)";

  // Badge
  ctx.font = `700 40px ${FONT_STACK}`;
  const badgeText = (badge || "NEW DROP").toUpperCase();
  const bw = ctx.measureText(badgeText).width + 64;
  roundRect(ctx, 90, 150, bw, 80, 40);
  ctx.fillStyle = t.accent;
  ctx.fill();
  ctx.fillStyle = t.badgeText;
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, 122, 192);

  if (shopName) {
    ctx.font = `600 40px ${FONT_STACK}`;
    ctx.fillStyle = subColor;
    ctx.textAlign = "right";
    ctx.fillText(`@${shopName.replace(/\s+/g, "").toLowerCase()}`.slice(0, 28), W - 90, 192);
    ctx.textAlign = "left";
  }

  // Product photo frame
  const fx = 90;
  const fy = 300;
  const fw = W - 180;
  const fh = 900;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, fx - 8, fy - 8, fw + 16, fh + 16, 64);
  ctx.fillStyle = t.frame;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, fx, fy, fw, fh, 56);
  ctx.clip();
  ctx.fillStyle = "#f4f1ec";
  ctx.fillRect(fx, fy, fw, fh);
  drawCover(ctx, img, fx, fy, fw, fh);
  ctx.restore();

  // Title
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = textColor;
  ctx.font = `700 74px ${FONT_STACK}`;
  const lines = wrapLines(ctx, title, W - 180, 2);
  lines.forEach((line, i) => ctx.fillText(line, 90, 1320 + i * 88));

  // Price
  const priceY = 1320 + lines.length * 88 + 60;
  if (price) {
    ctx.font = `700 128px ${FONT_STACK}`;
    ctx.fillStyle = t.dark ? "#0A0A10" : t.accent;
    ctx.fillText(price, 90, priceY + 40);
  }

  // CTA pill
  const ctaText = cta || "DM to order 💬";
  ctx.font = `700 46px ${FONT_STACK}`;
  const cw = ctx.measureText(ctaText).width + 100;
  const cy = H - 220;
  roundRect(ctx, (W - cw) / 2, cy, cw, 110, 55);
  ctx.fillStyle = t.dark ? "#0A0A10" : "#ffffff";
  ctx.fill();
  ctx.fillStyle = t.dark ? "#ffffff" : "#0A0A10";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ctaText, W / 2, cy + 57);

  ctx.font = `500 28px ${FONT_STACK}`;
  ctx.fillStyle = subColor;
  ctx.fillText("made with codebizAI", W / 2, H - 60);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
