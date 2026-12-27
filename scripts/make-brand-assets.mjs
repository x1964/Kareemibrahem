// Generates brand imagery from the original portrait:
//   - public/images/portrait.webp   (professionally graded 4:5 portrait)
//   - public/images/icon.webp, icon-192.png, icon-512.png
//   - public/images/og-image.png    (1200x630 social share card)
// Run: node scripts/make-brand-assets.mjs
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "public/images/portrait-original.webp";

// ---- 1. Graded 4:5 portrait ------------------------------------------------
const gradedBuffer = await sharp(SOURCE)
  .resize(1280, 1600, { fit: "cover", position: "top" })
  // Lift exposure slightly and add gentle contrast + clarity for a clean studio look.
  .modulate({ brightness: 1.05, saturation: 1.06 })
  .linear(1.07, -4)
  .sharpen({ sigma: 0.75 })
  .toBuffer();

await sharp(gradedBuffer).webp({ quality: 92, effort: 5 }).toFile("public/images/portrait.webp");

// ---- 2. Icons (face-focused square crops) ----------------------------------
const iconSquare = async (size) =>
  sharp(gradedBuffer)
    .resize(size, size, { fit: "cover", position: "north" })
    .toBuffer();

await sharp(await iconSquare(256)).webp({ quality: 90 }).toFile("public/images/icon.webp");
await sharp(await iconSquare(192)).png().toFile("public/images/icon-192.png");
await sharp(await iconSquare(512)).png().toFile("public/images/icon-512.png");

// ---- 3. Open Graph card (1200x630) -----------------------------------------
const W = 1200;
const H = 630;

const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g1" cx="12%" cy="0%" r="85%">
      <stop offset="0" stop-color="#145cff" stop-opacity=".58"/>
      <stop offset="1" stop-color="#145cff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="96%" cy="100%" r="70%">
      <stop offset="0" stop-color="#22d3ee" stop-opacity=".26"/>
      <stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="txt" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#6f9bff"/>
      <stop offset=".5" stop-color="#a5e3ff"/>
      <stop offset="1" stop-color="#5b8cff"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="rgba(255,255,255,.055)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="#070c18"/>
  <rect width="${W}" height="${H}" fill="url(#g1)"/>
  <rect width="${W}" height="${H}" fill="url(#g2)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <g font-family="Arial, Helvetica, sans-serif">
    <rect x="76" y="118" width="38" height="2" fill="#5b8cff"/>
    <text x="128" y="125" font-size="18" font-weight="700" letter-spacing="4" fill="#8fb0ff">FULL-STACK DEVELOPER · PORTFOLIO</text>
    <text x="72" y="268" font-size="98" font-weight="800" letter-spacing="-1" fill="#ffffff">KAREEM</text>
    <text x="72" y="372" font-size="98" font-weight="800" letter-spacing="-1" fill="url(#txt)">IBRAHEM</text>
    <text x="76" y="446" font-size="25" fill="#b8c4dd">Modern web apps, SaaS products &amp; AI experiences.</text>
    <rect x="76" y="520" width="238" height="46" rx="23" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.14)"/>
    <circle cx="102" cy="543" r="5" fill="#34d399"/>
    <text x="118" y="549" font-size="17" font-weight="600" fill="#e8eefc">Available for new projects</text>
    <text x="348" y="549" font-size="17" fill="#7f8ca8">kareem-ibrahem.vercel.app</text>
  </g>
</svg>`;

const PW = 332;
const PH = 415;
const PX = 798;
const PY = 98;

const portraitPng = await sharp(gradedBuffer)
  .resize(PW, PH, { fit: "cover", position: "top" })
  .png()
  .toBuffer();

const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}"><rect width="${PW}" height="${PH}" rx="32" fill="#ffffff"/></svg>`;

const roundedPortrait = await sharp(portraitPng)
  .composite([{ input: Buffer.from(maskSvg), blend: "dest-in" }])
  .png()
  .toBuffer();

const overlaySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="stroke" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#3b82f6" stop-opacity=".85"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#070c18" stop-opacity="0"/>
      <stop offset="1" stop-color="#070c18" stop-opacity=".82"/>
    </linearGradient>
  </defs>
  <rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="32" fill="url(#fade)"/>
  <rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="32" fill="none" stroke="url(#stroke)" stroke-width="2"/>
  <g font-family="Arial, Helvetica, sans-serif">
    <rect x="${PX + 22}" y="${PY + PH - 58}" width="288" height="36" rx="18" fill="rgba(7,12,24,.72)" stroke="rgba(255,255,255,.16)"/>
    <circle cx="${PX + 44}" cy="${PY + PH - 40}" r="4.5" fill="#34d399"/>
    <text x="${PX + 58}" y="${PY + PH - 34}" font-size="14" font-weight="600" fill="#ffffff">Egypt · Remote / Worldwide</text>
  </g>
</svg>`;

const og = await sharp(Buffer.from(bgSvg))
  .composite([
    { input: roundedPortrait, left: PX, top: PY },
    { input: Buffer.from(overlaySvg), left: 0, top: 0 },
  ])
  .png({ compressionLevel: 9 })
  .toBuffer();
await writeFile("public/images/og-image.png", og);

console.log("Generated portrait, icons, and og-image from", SOURCE);
