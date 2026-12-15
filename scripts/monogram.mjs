// Builds the header monogram and favicons from the provided logo (assets/img/mbh-logo.webp):
// paints over the seal ring and star that fall inside the crop, then crops the "MBH" + leaf.
import sharp from "sharp";

const W = 1333, H = 1180, bg = "rgb(245,234,216)"; // logo background, sampled
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><mask id="m"><rect width="100%" height="100%" fill="white"/><rect x="40" y="352" width="310" height="218" fill="black"/></mask></defs>
  <circle cx="662" cy="572" r="515" fill="none" stroke="${bg}" stroke-width="16" mask="url(#m)"/>
  <rect x="640" y="236" width="52" height="48" fill="${bg}"/>
  <rect x="146" y="545" width="42" height="120" fill="${bg}"/>
  <rect x="184" y="338" width="24" height="32" fill="${bg}"/>
</svg>`);

const cleaned = await sharp("assets/img/mbh-logo.webp").composite([{ input: svg }]).png().toBuffer();
await sharp(cleaned).extract({ left: 90, top: 240, width: 1020, height: 422 }).resize({ width: 520 }).webp({ quality: 92 }).toFile("assets/img/mbh-monogram.webp");
const seal = sharp("assets/img/mbh-logo.webp").extract({ left: 120, top: 30, width: 1110, height: 1110 });
await seal.clone().resize(64, 64).png().toFile("assets/favicon.png");
await seal.clone().resize(180, 180).png().toFile("assets/apple-touch-icon.png");
console.log("monogram + favicons written");
