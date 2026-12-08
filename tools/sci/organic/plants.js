// クローブとタイム、それぞれ3案。座標は 200×200 基準。
import { P, rng, mix, darken, lighten, V, shape, crescent, glow, brush, sampleCurve, tangentAt, tube, leafPts } from './organic.js';

// ======================= クローブ =======================
// 乾燥したクローブ1本。軸（萼筒）→ 萼片4枚 → 頭（花びらが丸まったつぼみ）
// spec: base, ang, L（軸の長さ）, R（頭の半径）, th（軸の太さ）, curve, view（頭の見え方 0=横, 1=斜め上）
function cloveGeom(s, r) {
  const dx = Math.cos(s.ang), dy = Math.sin(s.ang), nx = -dy, ny = dx;
  const neck = [s.base[0] + dx * s.L, s.base[1] + dy * s.L];
  const ctrl = [s.base, [s.base[0] + dx * s.L * .5 + nx * s.curve * s.L, s.base[1] + dy * s.L * .5 + ny * s.curve * s.L], neck];
  const center = sampleCurve(ctrl, 40);
  // 付け根は細く、首にかけて太る。途中に小さなくびれ（乾燥のしわ）
  const pinch = r.range(.35, .7), pd = r.range(.04, .1);
  const width = t => (s.th * (.48 + .52 * Math.pow(t, 1.4))) * (1 - pd * Math.exp(-Math.pow((t - pinch) / .08, 2))) * (t > .97 ? 1 + (t - .97) * 6 : 1) * (t < .05 ? Math.sqrt(.25 + .75 * t / .05) : 1);
  return { center, width, neck, dir: tangentAt(center, center.length - 1), n: [nx, ny] };
}

function sepalPts(neck, dir, s, k, r, curl) {
  // 萼片：首のまわりから外へ開く、厚みのある三角形。k = -1.5..1.5（横から見た位置）
  const [dx, dy] = dir, nx = -dy, ny = dx;
  const off = s.th * 1.02 * Math.sin(k * .95);
  const b = [neck[0] + nx * off - dx * s.R * .25, neck[1] + ny * off - dy * s.R * .25];
  const spread = k * r.range(.48, .56);
  const ang = Math.atan2(dy, dx) + spread;
  const len = s.R * r.range(1.3, 1.5) * (1 - Math.abs(k) * .05);
  return leafPts(b, ang, len, s.R * r.range(.42, .5), r, { kind: 'ovate', bend: curl * .5 * Math.sign(k || 1), wobble: .03 });
}

function headPts(c, R, r, sq = 1, rot = 0) {
  // 頭：完全な円にしない。4枚の花びらが重なったふくらみを、ゆるい凹凸で出す
  const pts = [], ph = r() * 6.28, ph2 = r() * 6.28;
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * Math.PI * 2;
    const rr = R * (1 + .045 * Math.sin(4 * a + ph) + .025 * Math.sin(7 * a + ph2));
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr * sq;
    pts.push([c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
}

const CL = { stem: '#7b4536', stemD: '#5a2f2b', stemL: '#a3654c', sep: '#9a5a40', sepD: '#74402f', head: '#c98656', headD: '#a2643f', headL: '#e9b47e' };

// --- 案A：Paper.js で色面を組み立てる（輪郭線なし） ---
function cloveA(s, r, pal = CL) {
  const g = cloveGeom(s, r); const o = [];
  const body = shape(tube(g.center, g.width), pal.stem);
  o.push(body, crescent(body, s.th * .55, pal.stemD, .95));
  // 光の当たる稜線と、縦のしわ（短い筆の線）
  const side = g.center.map((p, i) => { const [tx, ty] = tangentAt(g.center, i); const w = g.width(i / 40) * .45; return [p[0] + ty * w, p[1] - tx * w, .5]; });
  const hl = brush(side.slice(6, 37).map((p, i, a) => [p[0], p[1], Math.sin(Math.PI * i / (a.length - 1))]), pal.stemL, { size: s.th * .45, thinning: .7, taperStart: 8, taperEnd: 10, opacity: .8 });
  if (hl) o.push(hl);
  for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {
    const off = r.range(-.5, .2), t0 = r.range(.15, .45), t1 = t0 + r.range(.2, .4);
    const pts = g.center.filter((_, i) => i / 40 > t0 && i / 40 < Math.min(.95, t1)).map((p, i) => { const j = g.center.indexOf(p); const [tx, ty] = tangentAt(g.center, j); const w = g.width(j / 40) * off; return [p[0] - ty * w, p[1] + tx * w, .6]; });
    if (pts.length > 3) { const b = brush(pts, pal.stemD, { size: .9, thinning: .5, taperStart: 4, taperEnd: 4, opacity: .55 }); if (b) o.push(b); }
  }
  // 萼片（奥の2枚 → 頭 → 手前の2枚）
  const ks = [-1.45, -.5, .5, 1.45].map(k => k + r.range(-.12, .12));
  const sep = ks.map(k => sepalPts(g.neck, g.dir, s, k, r, r.range(.1, .25)));
  const hc = [g.neck[0] + g.dir[0] * s.R * .92, g.neck[1] + g.dir[1] * s.R * .92];
  const fi = r() < .5 ? 1 : 2; const back = sep.filter((_, i) => i !== fi), front = [sep[fi]];
  for (const [i, sp] of back.entries()) { const p = shape(sp.outline, i === 1 || (fi === 1 && i === 1) ? pal.sepD : pal.sep); o.push(p, crescent(p, 1.2, pal.sepD, .85)); }
  const head = shape(headPts(hc, s.R, r, s.sq ?? 1, Math.atan2(g.dir[1], g.dir[0])), pal.head);
  o.push(head, crescent(head, s.R * .24, pal.headD, .85), glow(head, .62, s.R * .2, mix(pal.head, pal.headL, .5), .8), glow(head, .3, s.R * .42, pal.headL, .9));
  // 花びらの重なり：頭の上を横切る2本の弧
  for (let k = 0; k < 2; k++) {
    const a0 = Math.atan2(g.dir[1], g.dir[0]) + (k ? 1 : -1) * r.range(.9, 1.3);
    const arc = []; for (let i = 0; i <= 14; i++) { const a = a0 + (k ? -1 : 1) * (i / 14) * r.range(1.6, 2.1); arc.push([hc[0] + Math.cos(a) * s.R * .6, hc[1] + Math.sin(a) * s.R * .6, Math.sin(Math.PI * i / 14)]); }
    const b = brush(arc, pal.headD, { size: s.R * .12, thinning: .8, taperStart: 6, taperEnd: 6 });
    if (b) { const c = b.intersect(head); c.fillColor = pal.headD; c.opacity = .6; b.remove(); o.push(c); }
  }
  for (const sp of front) { const p = shape(sp.outline, mix(pal.sep, pal.stemL, .25)); o.push(p, crescent(p, 1.3, pal.sepD, .9)); }
  return o;
}

// --- 案B：切り絵のような色面。軸・萼片・頭を Paper.js で1つの形に合体し、光の当たる縁だけ明るい面を重ねる ---
function cloveB(s, r, pal = CL) {
  const g = cloveGeom(s, r); const o = [];
  const body = shape(tube(g.center, g.width), null);
  const ks = [-1.45, -.5, .5, 1.45].map(k => k + r.range(-.12, .12));
  const seps = ks.map(k => shape(sepalPts(g.neck, g.dir, s, k, r, r.range(.1, .25)).outline, null));
  const hc = [g.neck[0] + g.dir[0] * s.R * .92, g.neck[1] + g.dir[1] * s.R * .92];
  const head = shape(headPts(hc, s.R, r, s.sq ?? 1, Math.atan2(g.dir[1], g.dir[0])), null);
  let sil = body.clone(); for (const q of seps.concat([head])) { const n = sil.unite(q); sil.remove(); sil = n; }
  sil.fillColor = pal.stemD; o.push(sil);
  // 本体（軸＋萼片）は一段明るく、右下に暗い縁を残す
  let mid = body.clone(); for (const q of seps) { const n = mid.unite(q); mid.remove(); mid = n; }
  const m2 = mid.subtract(mid.clone({ insert: false }).translate(V(s.th * .35, s.th * .35)).subtract(mid.clone({ insert: false })));
  const inner = mid.intersect(mid.clone({ insert: false }).translate(V(-s.th * .28, -s.th * .28))); mid.remove(); m2.remove();
  inner.fillColor = pal.stem; o.push(inner);
  const rim = crescent(body, -s.th * .4, pal.stemL, .9); o.push(rim);
  // 頭：3段の色面（暗→基本→明るい面）
  const hd = head.clone(); hd.fillColor = pal.headD; o.push(hd);
  const hb = head.intersect(head.clone({ insert: false }).translate(V(-s.R * .16, -s.R * .16))); hb.fillColor = pal.head; o.push(hb);
  o.push(glow(head, .55, s.R * .3, pal.headL, .9));
  // 手前の萼片1枚
  const fs = seps[r() < .5 ? 1 : 2].clone(); fs.fillColor = pal.sep; o.push(fs, crescent(fs, -1.1, pal.stemL, .8));
  [body, head, ...seps].forEach(x => x.remove());
  return o;
}

// 4本のクローブ：1本ずつ長さ・太さ・曲がり・頭の大きさを変える
function cloveSpecs(r, layout) {
  return layout.map(([x, y, ang, L], i) => ({ base: [x, y], ang: ang + r.range(-.08, .08), L: r.jit(L, .12), R: r.range(8.6, 10.6), th: r.range(5.6, 7), curve: r.range(-.07, .07), sq: r.range(.9, 1) }));
}
const LAYOUT = [[98, 52, -.32, 50], [102, 96, 2.95, 46], [150, 168, -2.3, 54], [30, 172, -.1, 48]];

export function clove1(seed = 11) { const r = rng(seed); return cloveSpecs(r, LAYOUT).flatMap(s => cloveA(s, r)); }
export function clove2(seed = 12) { const r = rng(seed); return cloveSpecs(r, LAYOUT).flatMap(s => cloveB(s, r)); }

// --- 案C：構図から作り直し。生のつぼみの房（原料の姿）＋手前に乾燥したクローブ ---
export function clove3(seed = 13) {
  const r = rng(seed); const o = [];
  const FR = { stem: '#c8546a', stemD: '#a23f58', stemL: '#e98a95', sep: '#b84a5f', sepD: '#8f344b', head: '#f1c08f', headD: '#d79a6c', headL: '#fbe2b8' };
  // 葉2枚（つやのある濃い緑）
  for (const [b, a, L, W] of [[[92, 96], -2.5, 70, 15], [[104, 92], -.2, 62, 13]]) {
    const lf = leafPts(b, a + r.range(-.1, .1), L, W, r, { kind: 'elliptic', bend: r.range(-.15, .15) });
    const p = shape(lf.outline, '#4f9a8c'); o.push(p, crescent(p, 3, '#3d7c80', .9), glow(p, .55, 4, '#7cc3a8', .6));
    o.push(brush(lf.mid.slice(2, 32).map((q, i, A) => [q[0], q[1], 1 - i / A.length]), '#3a7378', { size: 1.1, thinning: .6, taperEnd: 10, opacity: .7 }));
  }
  // 花柄：二又に分かれながらつぼみへ
  const hub = [100, 92];
  o.push(brush([[100, 128, 1], [100, 112, .9], hub.concat(.8)], '#9b6b52', { size: 3.2, thinning: .4, taperStart: 0 }));
  const tips = [[62, 46], [80, 30], [100, 22], [121, 30], [140, 44], [72, 64], [128, 62], [100, 46]];
  tips.forEach((t, i) => {
    const mid = [(hub[0] + t[0]) / 2 + r.range(-4, 4), (hub[1] + t[1]) / 2 + 6];
    const ang = Math.atan2(t[1] - mid[1], t[0] - mid[0]);
    const L = r.range(13, 18); const base = [t[0] - Math.cos(ang) * L, t[1] - Math.sin(ang) * L];
    o.push(brush([hub.concat(.7), mid.concat(.55), base.concat(.45)], '#a8604f', { size: 1.8, thinning: .3 }));
    o.push(...cloveA({ base, ang, L, R: r.range(4.2, 5.2), th: r.range(2.6, 3.2), curve: r.range(-.06, .06), sq: 1 }, r, FR));
  });
  // 手前：乾燥したクローブ3本と、うすい接地の影
  const dried = [[[22, 176], -.18, 34], [[176, 168], -2.9, 32], [[92, 196], -.05, 30]];
  dried.forEach(([b, a, L]) => {
    const s = { base: b, ang: a, L: r.jit(L, .1) * 1.2, R: r.range(7.5, 9), th: r.range(4.8, 5.8), curve: r.range(-.08, .08), sq: .95 };
    const end = [b[0] + Math.cos(a) * (L + s.R), b[1] + Math.sin(a) * (L + s.R)];
    const shadow = shape(Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 6.28; const cx = (b[0] + end[0]) / 2, cy = (b[1] + end[1]) / 2 + 5; const ca = Math.cos(a), sa = Math.sin(a); const x = Math.cos(t) * (L * .62), y = Math.sin(t) * 3.2; return [cx + x * ca - y * sa * .3, cy + x * sa * .3 + y]; }), '#6b5a66', { opacity: .1 });
    o.push(shadow, ...cloveA(s, r));
  });
  return o;
}

// ======================= タイム =======================
const TH = { back: '#6aa889', mid: '#8cc68f', front: '#b5dc9f', shade: '#57917a', light: '#e2f2c8', stem: '#8fb36c', wood: '#94765d' };

// 枝の設計：根元から扇形に、ゆるく弓なりに伸びる茎。節ごとに十字対生（2枚ずつ、向きが90度ずつ回る）
function thymeStructure(r, o = {}) {
  const n = o.stems ?? 6, base = o.base ?? [100, 192], stems = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? .5 : i / (n - 1);
    const ang = -Math.PI / 2 + (u - .5) * (o.spread ?? 1.15) + r.range(-.1, .1);
    const len = (o.len ?? 150) * r.range(.72, 1) * (1 - Math.abs(u - .5) * .35);
    const bow = (u - .5) * r.range(.25, .5) + r.range(-.08, .08);   // 外側の茎ほど外へしなる
    const b0 = [base[0] + r.range(-3, 3), base[1]];
    const p3 = [b0[0] + Math.cos(ang) * len, b0[1] + Math.sin(ang) * len];
    const p1 = [b0[0] + Math.cos(ang - bow) * len * .35, b0[1] + Math.sin(ang - bow) * len * .35];
    const p2 = [b0[0] + Math.cos(ang + bow * .3) * len * .7, b0[1] + Math.sin(ang + bow * .3) * len * .7];
    stems.push({ pts: sampleCurve([b0, p1, p2, p3], 60), depth: r(), len });
  }
  // 側枝：中ほどの節から短い枝
  const side = [];
  for (const s of stems) {
    const k = r() < (o.sideRate ?? 1) ? 1 + Math.floor(r() * 2) : 0;
    for (let j = 0; j < k; j++) {
      const t = r.range(.3, .62), i = Math.floor(t * 60), p = s.pts[i], [tx, ty] = tangentAt(s.pts, i);
      const sgn = r() < .5 ? -1 : 1, a = Math.atan2(ty, tx) + sgn * r.range(.4, .7), L = s.len * r.range(.25, .42);
      const q3 = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], q1 = [p[0] + Math.cos(a - sgn * .2) * L * .5, p[1] + Math.sin(a - sgn * .2) * L * .5];
      side.push({ pts: sampleCurve([p, q1, q3], 30), depth: Math.min(1, s.depth + r.range(-.15, .15)), len: L, side: true });
    }
  }
  return stems.concat(side).sort((a, b) => a.depth - b.depth);
}

// 節ごとの葉の配置を返す（大きさ・角度・見え方を節ごとに変える）
function nodes(st, r, o = {}) {
  const out = []; const N = st.pts.length - 1;
  let t = st.side ? .12 : .1, k = 0;
  while (t < .93) {
    const i = Math.floor(t * N), p = st.pts[i], [tx, ty] = tangentAt(st.pts, i), a = Math.atan2(ty, tx);
    // 葉の大きさ：中ほどで最大、先へ向かって小さく
    const g = Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * .55);
    const size = (o.leaf ?? 11) * (st.side ? .8 : 1) * (.55 + .55 * g) * r.range(.85, 1.15);
    const facing = k % 2 === 0 ? r.range(.8, 1) : r.range(.35, .6);   // 十字対生：1節おきに手前・奥を向いて短く見える
    out.push({ p, a, size, facing, t, k });
    // 節間は先へ行くほど詰まる
    t += (st.side ? .17 : .115) * (1.15 - t * .6) * r.range(.85, 1.15); k++;
  }
  return out;
}

function leafPaint(base, ang, len, wid, r, col, mode, extra) {
  const lf = leafPts(base, ang, len, wid, r, { kind: r.pick(['ovate', 'lanceolate', 'ovate', 'elliptic']) });
  if (mode === 'cut') {
    const p = shape(lf.outline, col); const res = [p];
    if (len > 7 && r() < .55) { const half = shape(lf.mid.concat(((-(lf.tip[1]-lf.mid[0][1]) + (lf.tip[0]-lf.mid[0][0])) > 0 ? lf.R : lf.L).slice().reverse()), null); half.data = { hl: true }; res.push(half); }
    return res;
  }
  if (mode === 'brush') {
    const b = brush(lf.mid.map((q, i, A) => { const t = i / (A.length - 1); return [q[0], q[1], .15 + .85 * Math.pow(Math.sin(Math.PI * Math.pow(t, .7)), .9)]; }), col, { size: wid * 2.1, thinning: .5, taperStart: 0, taperEnd: len * .12 });
    const res = [b];
    if (len > 6) { const hl = brush(lf.mid.slice(4, 26).map((q, i, A) => [q[0] - 1, q[1] - 1, Math.sin(Math.PI * i / (A.length - 1))]), extra.light, { size: wid * .8, thinning: .9, taperStart: 3, taperEnd: 3, opacity: .55 }); if (hl) res.push(hl); }
    return res.filter(Boolean);
  }
  const p = shape(lf.outline, col);
  const res = [p];
  // 葉の半分（光の反対側）を少し暗くする：中央脈で折れた葉の立体感。小さな葉は1色のまま
  if (len > 4.5) {
    const tx = lf.tip[0] - lf.mid[0][0], ty = lf.tip[1] - lf.mid[0][1];
    const lowerIsR = (ty * -1 + tx * 1) < 0 ? true : false;   // 右下を向く側を影にする
    const side = (-ty + tx) > 0 ? lf.L : lf.R;
    const half = shape(lf.mid.concat(side.slice().reverse()), extra.shade, { opacity: .5 });
    const h = half.intersect(p); h.fillColor = extra.shade; h.opacity = .5; half.remove(); res.push(h);
  }
  if (len > 10) res.push(glow(p, .4, wid * .3, extra.light, .35));
  return res.filter(Boolean);
}

function drawThyme(r, mode, o = {}) {
  const out = [], pal = o.pal ?? TH;
  const sts = thymeStructure(r, o);
  // 根元の木質部
  out.push(brush([[o.base?.[0] ?? 100, (o.base?.[1] ?? 192) + 4, 1], [o.base?.[0] ?? 100, (o.base?.[1] ?? 192) - 14, .7]], pal.wood, { size: 4.2, thinning: .4, taperEnd: 14 }));
  for (const st of sts) {
    const mark = out.length;
    const depthCol = c => mix(pal.back, c, .35 + .65 * st.depth);
    // 茎：根元は茶色、上は緑。先へ細くなる筆の線
    const stemPts = st.pts.map((p, i, A) => [p[0], p[1], 1 - i / A.length * .75]);
    out.push(brush(stemPts, mix(pal.wood, pal.stem, st.side ? .9 : .55), { size: st.side ? 1.3 : 1.9, thinning: .6, taperEnd: 20 }));
    if (!st.side) out.push(brush(stemPts.slice(15), depthCol(pal.stem), { size: 1.5, thinning: .6, taperEnd: 20, opacity: .9 }));
    for (const nd of nodes(st, r, o)) {
      const base = mix(pal.mid, pal.front, Math.min(1, st.depth * .8 + nd.t * .4));   // 奥の枝は濃く、手前と枝先は明るく
      for (const sgn of [-1, 1]) {
        const fore = nd.facing < .7;   // 手前・奥を向いた葉は短く、茎に沿って見える
        const ang = nd.a + sgn * (fore ? r.range(.3, .55) : r.range(.6, 1.0));
        const len = nd.size * (fore ? r.range(.5, .68) : r.range(.88, 1.12));
        const wid = nd.size * (fore ? r.range(.2, .26) : r.range(.27, .34));
        // 短い葉柄の分だけ茎から離して付ける
        const b = [nd.p[0] + Math.cos(ang) * 1.1, nd.p[1] + Math.sin(ang) * 1.1];
        const col = depthCol(mix(base, r() < .5 ? pal.front : pal.mid, r.range(0, .18)));
        out.push(brush([[nd.p[0], nd.p[1], .5], [b[0], b[1], .4]], darken(col, .1), { size: 1, thinning: .2 }));
        out.push(...leafPaint(b, ang, len, wid, r, col, mode, { shade: darken(depthCol(pal.shade), .05), light: pal.light, vein: o.vein }));
      }
      // 葉腋の小さな葉の束（下〜中ほどの節）
      if (nd.t > .2 && nd.t < .7 && r() < (o.axil ?? .25)) {
        for (let j = 0; j < 3; j++) out.push(...leafPaint(nd.p, nd.a + r.range(-.9, .9), nd.size * r.range(.35, .55), nd.size * .16, r, depthCol(pal.front), mode, { shade: pal.shade, light: pal.light }));
      }
    }
    // 枝先：小さな葉が集まった芽
    const tip = st.pts[st.pts.length - 1], [tx, ty] = tangentAt(st.pts, st.pts.length - 1), a = Math.atan2(ty, tx);
    if (o.flowers) {
      out.push(...flowerHead(tip, a, r, o.flowers, st.depth));
    } else {
      for (let j = 0; j < 4 + Math.floor(r() * 3); j++) out.push(...leafPaint([tip[0] - tx * 2, tip[1] - ty * 2], a + r.range(-.75, .75), r.range(3.5, 6.5), r.range(1.3, 2), r, depthCol(pal.front), mode, { shade: pal.shade, light: pal.light }));
    }
    if (mode === 'cut') {
      const all = out.splice(mark).filter(Boolean);
      const parts = all.filter(x => !x.data?.hl), hls = all.filter(x => x.data?.hl);
      let u = parts[0]; for (const q of parts.slice(1)) { const n = u.unite(q); u.remove(); q.remove(); u = n; }
      const layer = st.depth < .34 ? pal.back : st.depth < .67 ? pal.mid : pal.front;
      u.fillColor = layer; out.push(u);
      // 一部の葉の、光の当たる半分だけを明るい色面に
      for (const h of hls) { const c = h.intersect(u); c.fillColor = lighten(layer, .28); c.opacity = .85; h.remove(); out.push(c); }
    }
  }
  return out.filter(Boolean);
}

// 花の房：小さな唇形の花を、枝先に丸く集める
function flowerHead(tip, a, r, F, depth) {
  const out = [], n = 12 + Math.floor(r() * 6);
  const c = [tip[0] + Math.cos(a) * 3, tip[1] + Math.sin(a) * 3];
  out.push(shape(Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 6.28; return [c[0] + Math.cos(t) * 2.6, c[1] + Math.sin(t) * 2.6]; }), mix(F.calyx, F.back, .3)));
  const fl = Array.from({ length: n }, () => { const u = r.range(-.6, 1), w = r.range(-1, 1) * (1 - Math.abs(u) * .45); return { x: c[0] + Math.cos(a) * u * 5 - Math.sin(a) * w * 3, y: c[1] + Math.sin(a) * u * 5 + Math.cos(a) * w * 3, z: r() }; }).sort((p, q) => p.z - q.z);
  for (const f of fl) {
    const R = r.range(1.7, 2.3), col = mix(F.back, F.front, f.z * .8 + depth * .2);
    const pts = []; const ph = r() * 6.28;
    for (let i = 0; i < 24; i++) { const t = i / 24 * 6.28; const rr = R * (1 + .32 * Math.cos(3 * t + ph) + .12 * Math.cos(2 * t)); pts.push([f.x + Math.cos(t) * rr, f.y + Math.sin(t) * rr * .8]); }
    const p = shape(pts, col); out.push(p, crescent(p, .7, F.shade, .7));
    out.push(shape(Array.from({ length: 10 }, (_, i) => { const t = i / 10 * 6.28; return [f.x - .3 + Math.cos(t) * .55, f.y + Math.sin(t) * .55]; }), F.eye, { opacity: .8 }));
  }
  return out;
}

export function thyme1(seed = 21) { return drawThyme(rng(seed), 'shape', { stems: 5, vein: true, leaf: 12, spread: 1.0, len: 160, axil: .2, sideRate: .55 }); }
export function thyme2(seed = 22) { return drawThyme(rng(seed), 'cut', { stems: 6, leaf: 12.5, spread: 1.1, len: 160, axil: .45 }); }
export function thyme3(seed = 23) {
  const F = { calyx: '#8a6a7f', back: '#d9b0dc', front: '#f6e2f1', shade: '#b98bc2', eye: '#9b5a98' };
  return drawThyme(rng(seed), 'shape', { stems: 9, spread: 2.0, len: 120, base: [100, 188], leaf: 8.5, axil: .6, flowers: F,
    pal: { back: '#6a9d86', mid: '#8dbb92', front: '#b4d6a2', shade: '#557f72', light: '#dcefc6', stem: '#8fa36d', wood: '#8a6c58' } });
}
