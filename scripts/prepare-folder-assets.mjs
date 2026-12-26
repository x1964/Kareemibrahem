// Builds the optimized, semantically named image set used by the home page
// (folder showcase, floating dock navbar, and the capabilities section) from
// the raw downloads in public/assets.
//
// Run: node scripts/prepare-folder-assets.mjs
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "public", "assets");
const out = path.join(src, "folders");
const logosOut = path.join(out, "logos");
const navOut = path.join(src, "nav");
const showcaseOut = path.join(src, "showcase");

await mkdir(logosOut, { recursive: true });
await mkdir(navOut, { recursive: true });
await mkdir(showcaseOut, { recursive: true });

/** Centers, crops, and masks a glossy icon into a transparent rounded square. */
async function squircleIcon(from, to, { size = 512, crop = 0.07, rx = 0.26 } = {}) {
  const input = path.join(src, from);
  const meta = await sharp(input).metadata();
  const side = Math.round(Math.min(meta.width, meta.height) * (1 - crop * 2));
  const left = Math.round((meta.width - side) / 2);
  const top = Math.round((meta.height - side) / 2);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${Math.round(size * rx)}" fill="#fff"/></svg>`
  );
  const base = await sharp(input)
    .extract({ left, top, width: side, height: side })
    .resize(size, size, { fit: "cover" })
    .toBuffer();
  await sharp(base)
    .composite([{ input: mask, blend: "dest-in" }])
    .webp({ quality: 88, effort: 5 })
    .toFile(path.join(showcaseOut, to));
}

/** Rounded-square matte with a lit top-left rim, top sheen and bottom inner shadow. */
function tileGlossSvg(size, { rim = 0.8, sheen = 0.28, shadow = 0.5 } = {}) {
  const rx = Math.round(size * 0.235);
  const inset = Math.round(size * 0.012);
  const r = rx - inset;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="${rim}"/>
          <stop offset="0.28" stop-color="#ffffff" stop-opacity="${rim * 0.42}"/>
          <stop offset="0.55" stop-color="#ffffff" stop-opacity="0.04"/>
          <stop offset="1" stop-color="#000000" stop-opacity="${rim * 0.82}"/>
        </linearGradient>
        <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="${shadow * 0.25}"/>
          <stop offset="0.5" stop-color="#000000" stop-opacity="0"/>
          <stop offset="1" stop-color="#000000" stop-opacity="${shadow}"/>
        </linearGradient>
        <radialGradient id="spec" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#ffffff" stop-opacity="${sheen}"/>
          <stop offset="0.55" stop-color="#ffffff" stop-opacity="${sheen * 0.32}"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="${sheen * 0.75}"/>
          <stop offset="0.34" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect x="${inset}" y="${inset}" width="${size - inset * 2}" height="${size - inset * 2}" rx="${r}" fill="none" stroke="url(#rim)" stroke-width="${Math.round(size * 0.026)}"/>
      <rect x="${inset * 0.6}" y="${inset * 0.6}" width="${size - inset * 1.2}" height="${size - inset * 1.2}" rx="${rx - inset * 0.6}" fill="none" stroke="url(#edge)" stroke-width="${Math.round(size * 0.07)}" opacity="0.85"/>
      <rect x="0" y="0" width="${size}" height="${size * 0.5}" fill="url(#top)"/>
      <ellipse cx="${size * 0.36}" cy="${size * 0.16}" rx="${size * 0.34}" ry="${size * 0.13}" fill="url(#spec)" transform="rotate(-16 ${size * 0.36} ${size * 0.16})"/>
      <ellipse cx="${size * 0.22}" cy="${size * 0.1}" rx="${size * 0.1}" ry="${size * 0.035}" fill="#ffffff" opacity="${sheen * 0.5}" transform="rotate(-24 ${size * 0.22} ${size * 0.1})"/>
    </svg>`
  );
}

/**
 * Bakes one of the light silk texture scans into a deep, high-contrast glossy tile:
 * rotated/cropped satin folds -> strong contrast -> duotone tint (+ a screened
 * highlight pass for the blue tile) -> glass bevel + sheen -> squircle mask.
 */
async function silkTile({
  from,
  to,
  angle,
  crop,
  a,
  b,
  tint,
  highlight,
  hiA,
  hiB,
  hiOpacity = 0.72,
  gloss,
}) {
  const input = path.join(src, from);
  const size = 512;
  const S = 1200;
  const rad = (Math.abs(angle) * Math.PI) / 180;
  const pre = await sharp(input)
    .resize(S, S, { fit: "cover" })
    .rotate(angle, { background: "#000" })
    .png()
    .toBuffer();
  const meta = await sharp(pre).metadata();
  const side = Math.round((S / (Math.cos(rad) + Math.sin(rad))) * crop);
  const left = Math.round((meta.width - side) / 2);
  const top = Math.round((meta.height - side) / 2);
  const gray = await sharp(pre)
    .extract({ left, top, width: side, height: side })
    .resize(size, size, { fit: "cover" })
    .grayscale()
    .linear(a, b)
    .png()
    .toBuffer();

  const base = await sharp(gray).tint(tint).png().toBuffer();
  let colored = base;
  if (highlight) {
    const hiGray = await sharp(gray).linear(hiA, hiB).png().toBuffer();
    const hi = await sharp(hiGray).tint(highlight).ensureAlpha(hiOpacity).png().toBuffer();
    colored = await sharp(base).composite([{ input: hi, blend: "screen" }]).png().toBuffer();
  }
  const finished = await sharp(colored)
    .composite([{ input: tileGlossSvg(size, gloss), blend: "over" }])
    .png()
    .toBuffer();
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${Math.round(size * 0.235)}" fill="#fff"/></svg>`
  );
  await sharp(finished)
    .composite([{ input: mask, blend: "dest-in" }])
    .webp({ quality: 90, effort: 5 })
    .toFile(path.join(showcaseOut, to));
}

const silk = [
  ["asset 13.webp", "silk-1.webp"],
  ["asset 15.webp", "silk-2.webp"],
  ["asset 16.webp", "silk-3.webp"],
];

for (const [from, to] of silk) {
  await sharp(path.join(src, from))
    .resize({ width: 680 })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(out, to));
}

// Project folder preview — cropped to the headline area of the source shot so
// the visible "peek" above the pocket reads as a real project screen.
await sharp(path.join(src, "asset 14.webp"))
  .extract({ left: 1110, top: 240, width: 770, height: 400 })
  .resize({ width: 640 })
  .webp({ quality: 82, effort: 5 })
  .toFile(path.join(out, "project-peek.webp"));

const glossy = [
  ["asset 23.jpeg", "glossy-github.webp"],
  ["asset 25.jpeg", "glossy-figma.webp"],
  ["asset 17.jpeg", "glossy-nextjs.webp"],
  ["asset 19.jpeg", "glossy-react.webp"],
  ["asset 27.jpeg", "glossy-flutter.webp"],
  ["asset 26.jpeg", "glossy-cloudflare.webp"],
];

for (const [from, to] of glossy) {
  await sharp(path.join(src, from))
    .resize(256, 256, { fit: "cover" })
    .webp({ quality: 84, effort: 5 })
    .toFile(path.join(out, to));
}

await sharp(path.join(src, "asset 44.webp"))
  .resize(512, 512)
  .webp({ quality: 68, effort: 5 })
  .toFile(path.join(out, "noise.webp"));

const logos = [
  ["asset 7.svg", "nextjs.svg"],
  ["asset 8.svg", "react.svg"],
  ["asset 9.svg", "postgresql.svg"],
  ["asset 10.svg", "drizzle.svg"],
  ["asset 11.svg", "flutter.svg"],
  ["asset 12.svg", "cloudflare.svg"],
];

for (const [from, to] of logos) {
  await copyFile(path.join(src, from), path.join(logosOut, to));
}

// Floating dock navbar icons (already transparent squircles).
const dockIcons = [
  ["asset 1.webp", "grid.webp"],
  ["asset 2.webp", "folder.webp"],
  ["asset 3.webp", "route.webp"],
  ["asset 4.webp", "people.webp"],
  ["asset 5.webp", "chat.webp"],
];

for (const [from, to] of dockIcons) {
  await sharp(path.join(src, from))
    .resize(176, 176, { fit: "contain" })
    .webp({ quality: 90, effort: 5 })
    .toFile(path.join(navOut, to));
}

// Capabilities section: four large feature tiles + five list icons.
await silkTile({
  from: "asset 15.webp",
  to: "feature-silk-olive.webp",
  angle: -28,
  crop: 0.94,
  a: 3.5,
  b: -635,
  tint: "#d6d0b8",
  gloss: { rim: 0.82, sheen: 0.3, shadow: 0.5 },
});
await silkTile({
  from: "asset 15.webp",
  to: "feature-silk-royal.webp",
  angle: 24,
  crop: 0.94,
  a: 3.8,
  b: -720,
  tint: "#3d5bff",
  highlight: "#9bd4ee",
  hiA: 5.4,
  hiB: -1010,
  hiOpacity: 0.72,
  gloss: { rim: 0.82, sheen: 0.3, shadow: 0.5 },
});
await squircleIcon("asset 19.jpeg", "feature-react.webp");
await squircleIcon("asset 17.jpeg", "feature-next.webp");

await squircleIcon("asset 18.jpeg", "service-w.webp", { size: 256 });
await squircleIcon("asset 20.jpeg", "service-a.webp", { size: 256 });
await squircleIcon("asset 21.jpeg", "service-h.webp", { size: 256 });
await squircleIcon("asset 22.jpeg", "service-b.webp", { size: 256 });

console.log("Prepared folder, nav, and showcase assets in public/assets");
