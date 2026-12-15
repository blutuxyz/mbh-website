// Removes the flat white studio background from the provided cane photos
// (flood fill from the image border + soft, un-premultiplied edge matte)
// so the canes can hang over the gold rail with real transparency.
import sharp from "sharp";

const canes = ["red", "green", "blue"];
const BG_TOL = 18;   // max distance from pure white counted as background
const BAND = 2;      // px of edge band that gets a soft matte

for (const name of canes) {
  const src = `assets/img/cane-${name}.webp`;
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;
  const isBg = new Uint8Array(n);
  const near = (i) => {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    return 255 - Math.min(r, g, b) <= BG_TOL && Math.max(r, g, b) - Math.min(r, g, b) < 8;
  };
  // Flood fill (iterative) from every border pixel.
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
  for (let y = 0; y < h; y++) { stack.push(y * w, y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop();
    if (isBg[i] || !near(i)) continue;
    isBg[i] = 1;
    const x = i % w, y = (i / w) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - w);
    if (y < h - 1) stack.push(i + w);
  }
  // Distance (in px, chessboard) from background, capped at BAND + 1.
  const dist = new Uint8Array(n).fill(BAND + 1);
  for (let i = 0; i < n; i++) if (isBg[i]) dist[i] = 0;
  for (let pass = 0; pass < BAND; pass++) {
    for (let i = 0; i < n; i++) {
      if (dist[i] !== pass) continue;
      const x = i % w, y = (i / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx;
        if (dist[j] > pass + 1) dist[j] = pass + 1;
      }
    }
  }
  const out = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    let r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2], a = 255;
    if (dist[i] === 0) { a = 0; }
    else if (dist[i] <= BAND) {
      // Matte against white: alpha from how far the darkest channel is from white.
      const cover = Math.min(1, (255 - Math.min(r, g, b)) / 60 + (dist[i] - 1) * 0.35);
      const al = Math.max(0.04, cover);
      r = Math.round(Math.max(0, Math.min(255, (r - 255 * (1 - al)) / al)));
      g = Math.round(Math.max(0, Math.min(255, (g - 255 * (1 - al)) / al)));
      b = Math.round(Math.max(0, Math.min(255, (b - 255 * (1 - al)) / al)));
      a = Math.round(al * 255);
    }
    out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = a;
  }
  // Trim to the cane's bounding box so layout math is about the cane, not the photo.
  const img = sharp(out, { raw: { width: w, height: h, channels: 4 } });
  const trimmed = await img.png().toBuffer().then((b) => sharp(b).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true }));
  await sharp(trimmed.data).webp({ quality: 90, alphaQuality: 100 }).toFile(`assets/img/cane-${name}-cut.webp`);
  console.log(`cane-${name}-cut.webp`, trimmed.info.width, "x", trimmed.info.height);
}
