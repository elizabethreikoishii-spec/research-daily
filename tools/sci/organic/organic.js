// ELIGŌ 植物イラストの描画部品（開発用）。Paper.js で形を組み立て、Perfect Freehand で筆の線を作る。
// 本番には、ここで書き出した完成 SVG だけを置く。
import P from './paper.mjs';
import { getStroke } from './freehand.mjs';

export { P };

// ---------- 乱数・色 ----------
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.range = (a, b) => a + (b - a) * r();
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.jit = (v, k) => v * (1 + (r() * 2 - 1) * k);
  return r;
}
const h2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const r2 = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = h2(a), B = h2(b); return r2(A.map((x, i) => x + (B[i] - x) * t)); };
export const darken = (c, t) => mix(c, '#1d1a26', t);
export const lighten = (c, t) => mix(c, '#ffffff', t);

// ---------- 基本形 ----------
export const V = (x, y) => new P.Point(x, y);
export function shape(pts, color, opts = {}) {
  // 閉じた形をなめらかにする。角（葉の付け根・先）があれば、そこを始点にしてから曲線に当てはめる（つなぎ目に角が出ない）。
  // 角のない丸い形は、点を間引いて点を通る曲線（Catmull-Rom）にする
  let q = pts;
  const n = q.length;
  let best = -1, bestTurn = 0;
  for (let i = 0; i < n; i++) {
    const a = q[(i - 1 + n) % n], b = q[i], c = q[(i + 1) % n];
    const t1 = Math.atan2(b[1] - a[1], b[0] - a[0]), t2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
    let d = Math.abs(t2 - t1); if (d > Math.PI) d = 2 * Math.PI - d;
    if (d > bestTurn) { bestTurn = d; best = i; }
  }
  const sharp = bestTurn > 1.0;
  if (sharp) q = q.slice(best).concat(q.slice(0, best));
  const p = new P.Path({ segments: q.map(v => V(v[0], v[1])), closed: true });
  const sz = Math.max(p.bounds.width, p.bounds.height);
  if (sharp && sz > 16) p.simplify(opts.tol ?? 0.18);
  else if (n > 10) { const target = Math.max(8, Math.min(26, sz * .7)); const k = Math.max(1, Math.ceil(n / target)); p.segments = p.segments.filter((_, i) => i % k === 0); p.smooth({ type: 'catmull-rom' }); }   // 丸い形は8〜26点で十分（ファイルを軽くする）
  if (color) p.fillColor = color;
  if (opts.opacity != null) p.opacity = opts.opacity;
  return p;
}

// 影：形から、左上へずらした自分を引く → 右下に三日月形の影が残る（光は左上から）
export function crescent(path, k, color, opacity = 1) {
  const s = path.subtract(path.clone({ insert: false }).translate(V(-k, -k * 0.9)));
  s.fillColor = color; s.opacity = opacity; return s;
}
// 明るい面：縮めて左上へ寄せた形と、元の形の重なり
export function glow(path, scale, k, color, opacity = 1) {
  const c = path.bounds.center;
  const g = path.clone({ insert: false }).scale(scale, c).translate(V(-k, -k));
  const h = g.intersect(path); h.fillColor = color; h.opacity = opacity; return h;
}

// ---------- 筆の線（Perfect Freehand） ----------
// pts: [[x,y,pressure], ...]。外形を Paper.js の曲線に当てはめて返す
export function brush(pts, color, o = {}) {
  const out = getStroke(pts, {
    size: o.size ?? 4, thinning: o.thinning ?? 0.6, smoothing: 0.6, streamline: 0.35,
    simulatePressure: false, last: true,
    start: { taper: o.taperStart ?? 0, cap: true }, end: { taper: o.taperEnd ?? 0, cap: true },
  });
  if (out.length < 3) return null;
  return shape(out, color, { tol: o.tol ?? 0.15, opacity: o.opacity });
}

// 曲線上の点（2次・3次ベジェ）
export function bez(p0, p1, p2, p3, t) {
  if (!p3) { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
  const u = 1 - t;
  return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
}
export function sampleCurve(ctrl, n) { return Array.from({ length: n + 1 }, (_, i) => ctrl.length === 3 ? bez(ctrl[0], ctrl[1], ctrl[2], null, i / n) : bez(ctrl[0], ctrl[1], ctrl[2], ctrl[3], i / n)); }
export function tangentAt(pts, i) {
  const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m];
}

// 中心線と太さの関数から、ふくらみのある細長い形（茎・クローブの軸）を作る
export function tube(center, width, o = {}) {
  const L = [], Rr = [];
  center.forEach((p, i) => {
    const [tx, ty] = tangentAt(center, i); const nx = -ty, ny = tx; const t = i / (center.length - 1);
    const w = width(t);
    L.push([p[0] + nx * w * (o.left ?? 1), p[1] + ny * w * (o.left ?? 1)]); Rr.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return L.concat(Rr.reverse());
}

// ---------- 葉 ----------
const PROF = {
  ovate: t => Math.pow(t, .45) * Math.pow(1 - t, .85),
  elliptic: t => Math.pow(Math.sin(Math.PI * t), .75),
  lanceolate: t => Math.pow(t, .6) * Math.pow(1 - t, 1.15),
  obovate: t => Math.pow(t, .95) * Math.pow(1 - t, .5),
  round: t => Math.pow(t, .4) * Math.pow(1 - t, .6),
};
const PMAX = {}; for (const k in PROF) { let m = 0; for (let i = 1; i < 200; i++) m = Math.max(m, PROF[k](i / 200)); PMAX[k] = m; }

// 1枚ずつ形が違う葉。左右で幅と曲がりを変え、ゆるい波をのせる
export function leafPts(base, ang, len, wid, r, o = {}) {
  const kind = o.kind ?? r.pick(['ovate', 'elliptic', 'lanceolate', 'round']);
  const prof = t => PROF[kind](t) / PMAX[kind];
  const aL = 1 + r.range(-.18, .18), aR = 1 + r.range(-.18, .18);
  const bend = (o.bend ?? r.range(-.12, .12)) * len, ph = r() * 6.28, wav = o.wobble ?? .05;
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const ax = t => { const b = bend * Math.sin(Math.PI * t) * t; return [base[0] + dx * len * t + nx * b, base[1] + dy * len * t + ny * b]; };
  const n = 36, Lp = [], Rp = [], mid = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = ax(t), w = wid * prof(t) * (1 + wav * Math.sin(t * 7 + ph));
    const b = ax(Math.min(1, t + .01)), c = ax(Math.max(0, t - .01)); let tx = b[0] - c[0], ty = b[1] - c[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    Lp.push([a[0] - ty * w * aL, a[1] + tx * w * aL]); Rp.push([a[0] + ty * w * aR, a[1] - tx * w * aR]); mid.push(a);
  }
  const Rs = Rp.slice(); return { outline: Lp.slice(0, -1).concat([ax(1)], Rp.reverse().slice(1)), mid, tip: ax(1), kind, L: Lp, R: Rs };
}
