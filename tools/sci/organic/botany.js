// 植物を描く汎用の部品。クローブ・タイムで決めた描き方（輪郭線なし・色面・形の使い回しなし）を、ほかの植物にも使えるようにしたもの。
import { P, rng, mix, darken, lighten, V, shape, crescent, glow, brush, sampleCurve, tangentAt, tube } from './organic.js';
export { P, rng, mix, darken, lighten, V, shape, crescent, glow, brush, sampleCurve, tangentAt, tube };

// ---------- 葉の形 ----------
const PROF = {
  ovate: t => Math.pow(t, .45) * Math.pow(1 - t, .85),
  elliptic: t => Math.pow(Math.sin(Math.PI * t), .75),
  lanceolate: t => Math.pow(t, .6) * Math.pow(1 - t, 1.15),
  linear: t => Math.min(1, t * 7) * Math.pow(1 - t, .45),
  needle: t => Math.min(1, t * 10) * Math.pow(1 - Math.pow(t, 2.5), .5),
  round: t => Math.pow(t, .4) * Math.pow(1 - t, .6),
  falcate: t => Math.pow(t, .5) * Math.pow(1 - t, 1.4),   // 鎌形（ユーカリ）
  cordate: t => Math.pow(t, .3) * Math.pow(1 - t, .9),    // 付け根の広い卵形（バジル・パチョリ）
};
const PMAX = {}; for (const k in PROF) { let m = 0; for (let i = 1; i < 400; i++) m = Math.max(m, PROF[k](i / 400)); PMAX[k] = m; }

// 1枚ずつ違う葉の外形。teeth=鋸歯の数、tdepth=鋸歯の深さ（幅に対する比）
export function leafGeom(base, ang, len, wid, r, o = {}) {
  const kind = o.kind ?? 'ovate', prof = t => PROF[kind](t) / PMAX[kind];
  const aL = 1 + r.range(-.15, .15) * (o.asym ?? 1), aR = 1 + r.range(-.15, .15) * (o.asym ?? 1);
  const bend = (o.bend ?? r.range(-.12, .12)) * len, ph = r() * 6.28, wav = o.wobble ?? .04;
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const ax = t => { const b = bend * Math.sin(Math.PI * t) * t; return [base[0] + dx * len * t + nx * b, base[1] + dy * len * t + ny * b]; };
  const teeth = o.teeth ?? 0, td = o.tdepth ?? .18, n = teeth ? Math.max(60, teeth * 8) : 36;
  const W = t => {
    let w = wid * prof(t) * (1 + wav * Math.sin(t * 7 + ph));
    if (teeth && t > .12 && t < .96) { const f = (t * teeth + ph) % 1; const tooth = o.crenate ? 1 - Math.sin(Math.PI * f) : Math.pow(1 - f, 1.6); w *= 1 - td * tooth * Math.min(1, (t - .12) * 8); }
    return w;
  };
  const Lp = [], Rp = [], mid = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = ax(t), w = W(t);
    const b = ax(Math.min(1, t + .01)), c = ax(Math.max(0, t - .01)); let tx = b[0] - c[0], ty = b[1] - c[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    Lp.push([a[0] - ty * w * aL, a[1] + tx * w * aL]); Rp.push([a[0] + ty * w * aR, a[1] - tx * w * aR]); mid.push(a);
  }
  const R = Rp.slice();
  return { outline: Lp.slice(0, -1).concat([ax(1)], Rp.reverse().slice(1)), mid, tip: ax(1), L: Lp, R, kind, len, wid };
}

// 葉を色面で塗る：基本色 → 光の反対側の半分を暗く → 大きな葉は明るい面と葉脈
export function paintLeaf(g, r, c, o = {}) {
  const p = shape(g.outline, c.base); const out = [p];
  if (g.len > 4.5) {
    const tx = g.tip[0] - g.mid[0][0], ty = g.tip[1] - g.mid[0][1];
    const side = (-ty + tx) > 0 ? g.L : g.R;
    const half = shape(g.mid.concat(side.slice().reverse()), null); const h = half.intersect(p); half.remove();
    h.fillColor = c.shade; h.opacity = o.halfOpacity ?? .5; out.push(h);
  }
  if (o.underside) {   // 裏が白っぽい葉（ローズマリー）：片側に細い明るい帯
    const tx = g.tip[0] - g.mid[0][0], ty = g.tip[1] - g.mid[0][1]; const side = (-ty + tx) > 0 ? g.R : g.L;
    const band = shape(g.mid.map((q, i) => [q[0] * .3 + side[i][0] * .7, q[1] * .3 + side[i][1] * .7]).concat(side.slice().reverse()), null);
    const b = band.intersect(p); band.remove(); b.fillColor = o.underside; b.opacity = .6; out.push(b);
  }
  if (g.len > 12 && o.glow !== false) out.push(glow(p, .36, g.wid * .25, c.light, .3));
  if (g.len > 10 && o.veins) {
    const N = g.mid.length - 1;
    out.push(brush(g.mid.slice(2, Math.floor(N * .85)).map((q, i, A) => [q[0], q[1], 1 - i / A.length * .8]), c.vein, { size: Math.max(.6, g.wid * .09), thinning: .5, taperEnd: 8, opacity: .55 }));
    for (let k = 0; k < o.veins; k++) {
      const t0 = .14 + .66 * (k + .5) / o.veins;
      for (const side of [g.L, g.R]) {
        const i0 = Math.floor(N * t0), i1 = Math.min(N - 1, Math.floor(N * (t0 + .16)));
        const a = g.mid[i0], e = side[i1], m = [(a[0] + e[0]) / 2 + (g.mid[i1][0] - a[0]) * .25, (a[1] + e[1]) / 2 + (g.mid[i1][1] - a[1]) * .25];
        const pts = sampleCurve([a, m, [a[0] + (e[0] - a[0]) * .85, a[1] + (e[1] - a[1]) * .85]], 8).map((q, i) => [q[0], q[1], 1 - i / 9]);
        const v = brush(pts, c.vein, { size: Math.max(.45, g.wid * .06), thinning: .5, taperEnd: 4 }); if (v) { const vv = v.intersect(p); v.remove(); vv.fillColor = c.vein; vv.opacity = .45; out.push(vv); }
      }
    }
  }
  return out.filter(Boolean);
}

// ---------- 枝の構造 ----------
// 根元から扇形に茎を出し、側枝をつける。stems に自分で中心線を渡すこともできる
export function structure(r, o = {}) {
  let stems = [];
  if (o.stems && Array.isArray(o.stems)) stems = o.stems.map(s => ({ pts: sampleCurve(s.ctrl, 60), depth: s.depth ?? r(), len: s.len ?? 100 }));
  else {
    const n = o.n ?? 5, base = o.base ?? [100, 192];
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? .5 : i / (n - 1);
      const ang = (o.ang ?? -Math.PI / 2) + (u - .5) * (o.spread ?? 1) + r.range(-.1, .1);
      const len = (o.len ?? 150) * r.range(.75, 1) * (1 - Math.abs(u - .5) * (o.outerShort ?? .35));
      const bow = (u - .5) * r.range(.25, .5) * (o.bow ?? 1) + r.range(-.08, .08);
      const b0 = [base[0] + r.range(-3, 3), base[1]];
      const p3 = [b0[0] + Math.cos(ang) * len, b0[1] + Math.sin(ang) * len + (o.droop ?? 0) * len];
      const p1 = [b0[0] + Math.cos(ang - bow) * len * .35, b0[1] + Math.sin(ang - bow) * len * .35];
      const p2 = [b0[0] + Math.cos(ang + bow * .3) * len * .7, b0[1] + Math.sin(ang + bow * .3) * len * .7];
      stems.push({ pts: sampleCurve([b0, p1, p2, p3], 60), depth: r(), len });
    }
  }
  const side = [];
  for (const s of stems) {
    const k = r() < (o.sideRate ?? .5) ? 1 + Math.floor(r() * 2) : 0;
    for (let j = 0; j < k; j++) {
      const t = r.range(.3, .62), i = Math.floor(t * 60), p = s.pts[i], [tx, ty] = tangentAt(s.pts, i);
      const sgn = r() < .5 ? -1 : 1, a = Math.atan2(ty, tx) + sgn * r.range(.4, .7), L = s.len * r.range(.25, .42);
      const q3 = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], q1 = [p[0] + Math.cos(a - sgn * .2) * L * .5, p[1] + Math.sin(a - sgn * .2) * L * .5];
      side.push({ pts: sampleCurve([p, q1, q3], 30), depth: Math.min(1, s.depth + r.range(-.15, .15)), len: L, side: true });
    }
  }
  return stems.concat(side).sort((a, b) => a.depth - b.depth);
}

// 茎の上に葉と花を並べる。cfg.phyllo: opposite（対生）/ alternate（互生）/ dense（針状の葉が密に）
export function grow(r, sts, cfg) {
  const out = []; const C = cfg.cols;
  for (const st of sts) {
    const depthCol = c => mix(C.back, c, .35 + .65 * st.depth);
    const N = st.pts.length - 1;
    const sp = st.pts.map((p, i) => [p[0], p[1], 1 - i / N * .75]);
    out.push(brush(sp, mix(cfg.wood ?? C.stem, C.stem, st.side ? .9 : .45), { size: (cfg.stemW ?? 1.9) * (st.side ? .7 : 1), thinning: .6, taperEnd: 20 }));
    if (!st.side) out.push(brush(sp.slice(Math.floor(N * (cfg.woodTo ?? .25))), depthCol(C.stem), { size: (cfg.stemW ?? 1.9) * .8, thinning: .6, taperEnd: 20, opacity: .9 }));
    let t = cfg.start ?? (st.side ? .12 : .1), k = 0;
    const end = cfg.end ?? .93;
    while (t < end) {
      const i = Math.floor(t * N), p = st.pts[i], [tx, ty] = tangentAt(st.pts, i), a = Math.atan2(ty, tx);
      const g = (cfg.sizeProfile ?? (t => Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * .55)))(t);
      const size = cfg.leaf * (st.side ? .8 : 1) * (.5 + .6 * g) * r.range(.85, 1.15);
      const base = mix(C.mid, C.front, Math.min(1, st.depth * .8 + t * .4));
      const sides = cfg.phyllo === 'alternate' ? [k % 2 ? 1 : -1] : cfg.phyllo === 'dense' ? [-1, 1, r() < .5 ? -1 : 1] : [-1, 1];
      const fore = cfg.phyllo === 'opposite' && k % 2 === 1;
      for (const sgn of sides) {
        const spread = cfg.angle ?? [.6, 1.0];
        const ang = a + sgn * (fore ? r.range(spread[0] * .5, spread[0] * .9) : r.range(spread[0], spread[1])) + (cfg.droopLeaf ?? 0) * sgn;
        const len = size * (fore ? r.range(.55, .7) : r.range(.88, 1.12));
        const wid = size * (cfg.wr ?? .3) * (fore ? .8 : 1) * r.range(.9, 1.1);
        const pet = cfg.petiole ?? 1.1;
        const b = [p[0] + Math.cos(ang) * pet, p[1] + Math.sin(ang) * pet];
        const col = depthCol(mix(base, r() < .5 ? C.front : C.mid, r.range(0, .18)));
        if (pet > .5) out.push(brush([[p[0], p[1], .5], [b[0], b[1], .4]], cfg.petioleCol ?? darken(col, .1), { size: cfg.petioleW ?? 1, thinning: .2 }));
        const gm = leafGeom(b, ang, len, wid, r, { kind: r.pick(cfg.kinds ?? ['ovate']), teeth: cfg.teeth ? Math.round(cfg.teeth * r.range(.85, 1.15)) : 0, tdepth: cfg.tdepth, crenate: cfg.crenate, bend: cfg.bend != null ? cfg.bend * sgn * r.range(.6, 1.2) : undefined });
        out.push(...paintLeaf(gm, r, { base: col, shade: darken(depthCol(C.shade), .05), light: C.light, vein: C.vein ?? darken(col, .3) }, { veins: cfg.veins, underside: cfg.underside, glow: cfg.glow }));
      }
      t += (st.side ? cfg.gapSide ?? .17 : cfg.gap ?? .115) * (1.15 - t * .6) * r.range(.85, 1.15); k++;
    }
    const tip = st.pts[N], [tx, ty] = tangentAt(st.pts, N), a = Math.atan2(ty, tx);
    if (cfg.tip) out.push(...cfg.tip(tip, a, st, r));
  }
  return out.filter(Boolean);
}

// ---------- 花 ----------
// 穂状の花（ラベンダー・ミント・バジル）：輪生する小さな花を軸に積む。下ほど段の間があく
export function spike(base, a, r, o) {
  const out = [], L = o.len, n = o.whorls ?? 9;
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  out.push(brush([[base[0], base[1], 1], [base[0] + dx * L, base[1] + dy * L, .4]], o.axis ?? darken(o.cols[0], .3), { size: 1.2, thinning: .4, taperEnd: 6 }));
  for (let i = 0; i < n; i++) {
    const u = Math.pow(i / (n - 1), o.crowd ?? .75);
    const c = [base[0] + dx * L * u, base[1] + dy * L * u];
    const w = o.width * (1 - u * .45) * r.range(.9, 1.1);
    const m = o.per ?? 6;
    const fl = Array.from({ length: m }, (_, j) => ({ s: (j / (m - 1)) * 2 - 1 + r.range(-.15, .15), z: r() })).sort((p, q) => p.z - q.z);
    for (const f of fl) {
      const x = c[0] + nx * f.s * w + dx * r.range(-1, 1), y = c[1] + ny * f.s * w + dy * r.range(-1, 1);
      const R = o.fr * (1 - u * .3) * r.range(.8, 1.15);
      const col = mix(o.cols[0], o.cols[1], f.z * .7 + u * .3);
      const pts = []; const ph = r() * 6.28;
      for (let q = 0; q < 22; q++) { const t = q / 22 * 6.28; const rr = R * (1 + (o.lobes ?? .25) * Math.cos(3 * t + ph)); pts.push([x + Math.cos(t) * rr * (o.ew ?? .85), y + Math.sin(t) * rr]); }
      const p = shape(pts, col); out.push(p, crescent(p, R * .35, o.cols[2] ?? darken(col, .2), .7));
    }
  }
  return out;
}

// 5弁の小花
export function flower5(c, R, r, cols, o = {}) {
  const out = [], rot = r() * 6.28;
  const pts = [];
  for (let q = 0; q < 60; q++) { const t = q / 60 * 6.28; const rr = R * (.55 + .45 * Math.pow(Math.abs(Math.cos(2.5 * (t + rot))), .6)); pts.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr * (o.sq ?? 1)]); }
  const p = shape(pts, cols[0]); out.push(p, crescent(p, R * .25, cols[1], .6));
  if (cols[2]) out.push(shape(Array.from({ length: 12 }, (_, q) => { const t = q / 12 * 6.28; return [c[0] + Math.cos(t) * R * .22, c[1] + Math.sin(t) * R * .22]; }), cols[2]));
  return out;
}
