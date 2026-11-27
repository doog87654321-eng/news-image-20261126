// Render news.html to entry.png (1024x1024) with a local headless Chrome.
// Run: node render.mjs  (from this directory)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const html = join(dir, "news.html");
const out = join(dir, "entry.png");

const chromes = [
  `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux/chrome`,
  "/opt/meta-chromium/chrome",
];
const chrome = chromes.find((p) => existsSync(p));
if (!chrome) throw new Error("no headless Chrome found");

execFileSync(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--window-size=1024,1024",
    `--screenshot=${out}`,
    `file://${html}`,
  ],
  { stdio: "inherit" }
);

const buf = readFileSync(out);
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
const sha = createHash("sha256").update(buf).digest("hex");
console.log(`entry.png: ${statSync(out).size} bytes, ${width}x${height}, sha256 ${sha}`);
if (width !== 1024 || height !== 1024) throw new Error("wrong dimensions");
if (statSync(out).size > 1048576) throw new Error("over 1 MiB");
writeFileSync(join(dir, "entry.sha256"), `${sha}  entry.png\n`);
