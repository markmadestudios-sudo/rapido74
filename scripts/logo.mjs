// Cuts the logo out of brand/logo-original.jpg and writes every size the site uses. Run: node scripts/logo.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const { data, info } = await sharp("brand/logo-original.jpg").removeAlpha().extend({ top: 30, bottom: 30, left: 30, right: 30, background: "#fff" }).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const BLUE = [10, 25, 140], BLACK = [0, 0, 0];

// How much ink each pixel holds, and which of the two inks. Pale background gears count as paper.
const ink = new Float32Array(N), isBlue = new Uint8Array(N);
for (let i = 0; i < N; i++) {
  const [r, g, b] = data.subarray(i * 3, i * 3 + 3);
  ink[i] = Math.min(1, Math.max(0, (225 - Math.min(r, g)) / 190));
  isBlue[i] = ink[i] > 0 && (b - r) / ink[i] > 65 ? 1 : 0;
}

// Distance from every pixel to the nearest one where on(i) is true
function distance(on) {
  const line = (f) => {
    const n = f.length, d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    let k = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s;
      do s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); while (s <= z[k] && --k >= 0);
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; d[q] = (q - v[j]) ** 2 + f[v[j]]; }
    return d;
  };
  const g = new Float64Array(N);
  for (let i = 0; i < N; i++) g[i] = on(i) ? 0 : 1e9;
  for (let x = 0; x < W; x++) { const c = new Float64Array(H); for (let y = 0; y < H; y++) c[y] = g[y * W + x]; line(c).forEach((v, y) => (g[y * W + x] = v)); }
  for (let y = 0; y < H; y++) g.set(line(g.slice(y * W, y * W + W)), y * W);
  return g.map(Math.sqrt);
}

// Silhouette: grow the ink until the gaps beside the gear close, find the outside, shrink back to a 10 px white rim.
const GROW = 24, RIM = 10;
const d = distance((i) => ink[i] > 0.5);
const out = new Uint8Array(N), todo = [0];
out[0] = 1;
while (todo.length) {
  const i = todo.pop(), x = i % W;
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !out[j] && d[j] > GROW) { out[j] = 1; todo.push(j); }
}
const edge = distance((i) => out[i]);
const rgba = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const c = isBlue[i] ? BLUE : BLACK;
  for (let k = 0; k < 3; k++) rgba[i * 4 + k] = Math.round(255 * (1 - ink[i]) + c[k] * ink[i]);
  rgba[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, edge[i] - (GROW - RIM))));
}

const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png().toBuffer();
const size = (n, bg) => sharp(cut).resize(n, n, { fit: "contain", background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } });
await size(512).png({ palette: true }).toFile("public/logo.png"); // Google and the share image
await size(144).webp({ quality: 90 }).toFile("public/logo-header.webp");
await size(192).png({ palette: true }).toFile("src/app/icon.png");
await sharp(await size(156).png().toBuffer()).extend({ top: 12, bottom: 12, left: 12, right: 12, background: "#fff" }).flatten({ background: "#fff" }).png({ palette: true }).toFile("src/app/apple-icon.png");

// favicon.ico: 16, 32 and 48 px PNGs in one file
const pngs = await Promise.all([16, 32, 48].map((n) => size(n).sharpen({ sigma: 0.6 }).png().toBuffer()));
const head = Buffer.alloc(6 + 16 * pngs.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
let at = head.length;
pngs.forEach((p, i) => {
  const o = 6 + i * 16, n = [16, 32, 48][i];
  head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(p.length, o + 8); head.writeUInt32LE(at, o + 12);
  at += p.length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...pngs]));
