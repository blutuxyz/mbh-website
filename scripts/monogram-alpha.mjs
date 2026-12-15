// Turns the monogram's cream background into transparency (colour-to-alpha against the logo
// background), so the mark sits on any of the site's surfaces without a visible box.
import sharp from "sharp";
const bg = [245, 234, 216];
const { data, info } = await sharp("assets/img/mbh-monogram.webp").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 4);
for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
  // Alpha: the largest per-channel share of the way from the background toward black or white.
  let a = 0;
  for (let k = 0; k < 3; k++) {
    const c = data[i + k], b = bg[k];
    const share = c < b ? (b - c) / b : (c - b) / (255 - b);
    if (share > a) a = share;
  }
  a = Math.min(1, a * 1.15);
  if (a < 0.12) a = 0;
  for (let k = 0; k < 3; k++) {
    const c = data[i + k], b = bg[k];
    out[j + k] = a ? Math.max(0, Math.min(255, Math.round((c - b * (1 - a)) / a))) : 0;
  }
  out[j + 3] = Math.round(a * 255);
}
await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile("assets/img/mbh-monogram-alpha.webp");
console.log("mbh-monogram-alpha.webp written");
