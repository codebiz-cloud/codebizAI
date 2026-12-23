// Usage: COURSE_CONTENT_KEY=<64 hex letters> node scripts/encrypt-courses.mjs <private-lessons.json>
// Keep the lessons JSON outside this repository, because the repository is public.
import fs from "fs";
import { encryptContent } from "../courses.js";

const key = process.env.COURSE_CONTENT_KEY || "";
if (!/^[0-9a-f]{64}$/i.test(key) || !process.argv[2]) {
  console.error("Set COURSE_CONTENT_KEY (64 hex letters) and give the lessons file.");
  process.exit(1);
}
fs.writeFileSync(new URL("../content/courses.enc", import.meta.url), encryptContent(JSON.parse(fs.readFileSync(process.argv[2], "utf8")), key));
console.log("Saved content/courses.enc");
