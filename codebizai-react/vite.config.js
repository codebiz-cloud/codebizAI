import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// WhatsApp and Google read the page title from the HTML file, before React
// runs, so /courses gets its own copy with the right title and description.
const coursesPage = {
  name: "courses-page",
  generateBundle: {
    order: "post",
    handler(_, bundle) {
      const title = "Shop courses – CodeBizAI";
      const text = "Short sales and marketing courses in simple English for small shop owners. Read a free lesson.";
      const source = String(bundle["index.html"].source)
        .replace(/<title>.*?<\/title>/, `<title>${title}</title>\n    <meta property="og:title" content="${title}" />\n    <meta property="og:description" content="${text}" />`)
        .replace(/(<meta name="description" content=")[^"]*/, `$1${text}`);
      this.emitFile({ type: "asset", fileName: "courses.html", source });
    },
  },
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    coursesPage,
  ],
});