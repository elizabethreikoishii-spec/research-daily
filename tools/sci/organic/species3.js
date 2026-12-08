// 第3弾：樹脂・根茎・樹皮・果実・種・花（乳香、ミルラ、ジンジャー、ターメリック、シナモン、オレンジ、ベルガモット、リツェア、カルダモン、イランイラン）
import { P, rng, mix, darken, lighten, V, shape, crescent, glow, brush, sampleCurve, tangentAt, tube, leafGeom, paintLeaf, structure, grow } from './botany.js';

// 丸みのある不定形（樹脂の粒・果実・根茎のこぶ）
function blobPts(c, R, r, o = {}) {
  const n = 72, ph = [r() * 6.28, r() * 6.28, r() * 6.28], k = o.rough ?? .12, sq = o.sq ?? 1, rot = o.rot ?? 0;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.28;
    let rr = R * (1 + k * (.55 * Math.sin(2 * a + ph[0]) + .3 * Math.sin(3 * a + ph[1]) + .15 * Math.sin(5 * a + ph[2])));
    if (o.drop) rr *= 1 + o.drop * Math.max(0, -Math.sin(a - rot));   // しずく形
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr * sq;
    pts.push([c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
}
function blob(c, R, r, cols, o = {}) {
  const p = shape(blobPts(c, R, r, o), cols[0]); const out = [p, crescent(p, R * (o.sh ?? .22), cols[1], .85)];
  out.push(glow(p, .55, R * .18, cols[2], o.glowOp ?? .55));
  if (o.spec !== false) out.push(glow(p, .18, R * .5, cols[3] ?? '#ffffff', o.specOp ?? .7));
  return out;
}
const groundShadow = (c, w, h) => shape(Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 6.28; return [c[0] + Math.cos(t) * w, c[1] + Math.sin(t) * h]; }), '#6b5a66', { opacity: .1 });

// 乳香：淡い琥珀色の樹脂の粒。表面は白くくもる
export function frankincense(seed = 51) {
  const r = rng(seed), out = [];
  const tears = [[70, 120, 17], [112, 108, 20], [148, 128, 14], [90, 150, 15], [130, 156, 18], [58, 158, 11], [166, 160, 10], [104, 80, 12]].map(([x, y, R]) => ({ c: [x + r.range(-4, 4), y + r.range(-4, 4)], R: R * r.range(.9, 1.1) })).sort((a, b) => a.c[1] - b.c[1]);
  out.push(groundShadow([110, 172], 70, 7));
  for (const t of tears) {
    const base = mix('#f3d38c', '#ecc06c', r()), cols = [base, darken(base, .2), lighten(base, .3), '#fffaf0'];
    out.push(...blob(t.c, t.R, r, cols, { rough: .16, sq: r.range(.75, .95), drop: r() < .5 ? .25 : 0, rot: r.range(-.6, .6) }));
    // 白いくもり：粉をふいたような明るい面を数か所
    const p = shape(blobPts(t.c, t.R * .98, r, { rough: .1 }), null);
    for (let k = 0; k < 2; k++) { const d = shape(blobPts([t.c[0] + r.range(-.4, .4) * t.R, t.c[1] + r.range(-.4, .3) * t.R], t.R * r.range(.3, .5), r, { rough: .3 }), null); const x = d.intersect(p); d.remove(); x.fillColor = '#fbf3e2'; x.opacity = .45; out.push(x); }
    p.remove();
  }
  return out;
}

// ミルラ：赤褐色で不規則な形の樹脂の粒
export function myrrh(seed = 52) {
  const r = rng(seed), out = [];
  const lumps = [[76, 112, 20], [122, 104, 18], [100, 146, 22], [148, 140, 14], [56, 150, 13], [140, 172, 11]].map(([x, y, R]) => ({ c: [x + r.range(-4, 4), y + r.range(-4, 4)], R: R * r.range(.9, 1.1) })).sort((a, b) => a.c[1] - b.c[1]);
  out.push(groundShadow([102, 172], 66, 7));
  for (const t of lumps) {
    const base = mix('#a9573f', '#8a4334', r()), cols = [base, darken(base, .28), mix(base, '#e08a4a', .45), '#ffe7cf'];
    // こぶがくっついた形：2〜3個の不定形を合体
    let s = shape(blobPts(t.c, t.R, r, { rough: .22 }), null);
    for (let k = 0; k < 2; k++) { const a = r() * 6.28; const q = shape(blobPts([t.c[0] + Math.cos(a) * t.R * .55, t.c[1] + Math.sin(a) * t.R * .45], t.R * r.range(.45, .65), r, { rough: .25 }), null); const u = s.unite(q); s.remove(); q.remove(); s = u; }
    s.fillColor = cols[0]; out.push(s, crescent(s, t.R * .25, cols[1], .9), glow(s, .5, t.R * .15, cols[2], .5), glow(s, .16, t.R * .45, cols[3], .65));
  }
  return out;
}

// 根茎（ジンジャー・ターメリック）：こぶを合体し、節の輪と切り口を描く
function rhizome(r, o) {
  const out = []; let s = null; const knobs = [];
  for (const [x, y, R, rot] of o.knobs) {
    const q = shape(blobPts([x, y], R, r, { rough: .14, sq: o.sq ?? .62, rot }), null);
    knobs.push({ c: [x, y], R, rot }); if (!s) s = q; else { const u = s.unite(q); s.remove(); q.remove(); s = u; }
  }
  s.fillColor = o.skin; out.push(groundShadow([o.knobs[0][0] + 40, 168], 78, 6), s, crescent(s, 5, darken(o.skin, .22), .8), glow(s, .7, 4, lighten(o.skin, .25), .45));
  // 節の輪：こぶを横切る短い弧
  for (const k of knobs) for (let j = 0; j < 3; j++) {
    const u = r.range(-.6, .6), a = k.rot + Math.PI / 2, cx = k.c[0] + Math.cos(k.rot) * u * k.R, cy = k.c[1] + Math.sin(k.rot) * u * k.R;
    const h = k.R * (o.sq ?? .62) * .9 * Math.sqrt(1 - u * u);
    const arc = sampleCurve([[cx - Math.cos(a) * h, cy - Math.sin(a) * h], [cx + Math.cos(k.rot) * 3, cy + Math.sin(k.rot) * 3], [cx + Math.cos(a) * h, cy + Math.sin(a) * h]], 10).map((p, i) => [p[0], p[1], Math.sin(Math.PI * i / 10)]);
    const b = brush(arc, darken(o.skin, .3), { size: 1, thinning: .6, taperStart: 3, taperEnd: 3 }); if (b) { const x = b.intersect(s); b.remove(); x.fillColor = darken(o.skin, .3); x.opacity = .5; out.push(x); }
  }
  // 切り口
  const [cx, cy, R, rot] = o.cut;
  const cut = shape(blobPts([cx, cy], R, r, { rough: .06, sq: 1.25, rot }), o.flesh);
  out.push(cut, glow(cut, .6, R * .15, lighten(o.flesh, .3), .6));
  const ring = shape(blobPts([cx, cy], R * .62, r, { rough: .05, sq: 1.25, rot }), null); const rr = cut.subtract(ring); ring.remove(); rr.fillColor = darken(o.flesh, .08); rr.opacity = .6; out.push(rr);
  for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * .55; out.push(shape(Array.from({ length: 8 }, (_, j) => { const t = j / 8 * 6.28; return [cx + Math.cos(a) * d + Math.cos(t) * .5, cy + Math.sin(a) * d * 1.2 + Math.sin(t) * .5]; }), darken(o.flesh, .15), { opacity: .6 })); }
  if (o.shoot) { const [x, y] = o.shoot; const g = leafGeom([x, y], -1.9, 16, 3.2, r, { kind: 'lanceolate', bend: .1 }); out.push(shape(g.outline, o.shootCol)); }
  return out;
}

export function ginger(seed = 53) {
  const r = rng(seed);
  return rhizome(r, { skin: '#d9b48a', flesh: '#f4e1a0', sq: .62,
    knobs: [[60, 122, 24, -.2], [96, 114, 26, .1], [132, 118, 22, -.15], [104, 94, 15, -1.3], [140, 100, 14, -1.0], [158, 130, 15, .3], [76, 104, 12, -1.6]],
    cut: [166, 134, 10, .3], shoot: [102, 80], shootCol: '#e3a7a0' });
}
export function turmeric(seed = 54) {
  const r = rng(seed);
  return rhizome(r, { skin: '#c4864c', flesh: '#f29a2e', sq: .5,
    knobs: [[54, 124, 26, -.1], [90, 120, 22, .05], [120, 113, 20, -.35], [150, 104, 18, -.5], [100, 104, 14, -1.1], [70, 140, 13, .7]],
    cut: [164, 98, 9, -.5] });
}

// シナモン：巻いて乾燥させた樹皮のスティックと、3本の縦脈がある葉
export function cinnamon(seed = 55) {
  const r = rng(seed), out = [];
  const leaf = leafGeom([150, 40], 2.35, 92, 20, r, { kind: 'elliptic', bend: .08 });
  out.push(...paintLeaf(leaf, r, { base: '#4f8f6c', shade: '#3c745a', light: '#9ccaa3', vein: '#d9c9a0' }, {}));
  // 3本の縦脈（付け根から先へ平行に走る）
  for (const off of [-.5, 0, .5]) {
    const pts = leaf.mid.map((q, i) => { const w = (i / (leaf.mid.length - 1)); const s = Math.sin(Math.PI * w); return [q[0] + (leaf.L[i][0] - q[0]) * off * s * .9, q[1] + (leaf.L[i][1] - q[1]) * off * s * .9, 1 - w * .8]; });
    out.push(brush(pts.slice(1, -2), '#d4c79c', { size: off ? .8 : 1.1, thinning: .5, taperEnd: 10, opacity: .8 }));
  }
  // スティック3本：外側の樹皮の色面と、端の渦巻き
  const sticks = [[[30, 170], -.32, 128, 6.5], [[44, 186], -.2, 132, 7], [[38, 152], -.42, 118, 6]];
  for (const [b, a, L, w] of sticks.sort(() => r() - .5)) {
    const e = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L];
    const c = sampleCurve([b, [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2 + r.range(-2, 2)], e], 30);
    const body = shape(tube(c, () => w), '#b5714a'); out.push(body, crescent(body, w * .5, '#8a4f35', .9));
    out.push(brush(c.map(q => [q[0] - Math.sin(a) * -w * .35, q[1] + Math.cos(a) * -w * .35, .6]).slice(3, 28), '#d39a6a', { size: w * .5, thinning: .5, taperStart: 10, taperEnd: 10, opacity: .7 }));
    // 縦の筋
    for (let k = 0; k < 3; k++) { const off = r.range(-.6, .6) * w, t0 = r.range(.05, .4), t1 = t0 + r.range(.25, .5); const seg = c.filter((_, i) => i / 30 > t0 && i / 30 < Math.min(.98, t1)).map(q => [q[0] - Math.sin(a) * off, q[1] + Math.cos(a) * off, .6]); if (seg.length > 3) { const s = brush(seg, '#8a4f35', { size: .6, thinning: .4, taperStart: 4, taperEnd: 4 }); if (s) { const x = s.intersect(body); s.remove(); x.fillColor = '#8a4f35'; x.opacity = .5; out.push(x); } } }
    // 端の渦巻き（巻いた樹皮の断面）
    const endC = shape(Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 6.28; return [e[0] + Math.cos(t) * w * .45, e[1] + Math.sin(t) * w]; }), '#c98a5e');
    out.push(endC);
    const sp = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.28 * 1.6, rr = w * (.95 - i / 40 * .75); sp.push([e[0] + Math.cos(t) * rr * .45, e[1] + Math.sin(t) * rr, .7]); }
    out.push(brush(sp, '#7a4430', { size: 1, thinning: .3, opacity: .8 }));
  }
  return out;
}

// 柑橘（オレンジ・ベルガモット）：丸い果実、果皮の小さな点（油胞）、葉
function citrus(r, o) {
  const out = [];
  for (const [b, a, L, W] of o.leaves) { const g = leafGeom(b, a, L, W, r, { kind: 'elliptic', bend: r.range(-.12, .12) }); out.push(brush([[b[0], b[1], .6], [g.mid[3][0], g.mid[3][1], .5]], '#7d8a55', { size: 1.6, thinning: .3 }), ...paintLeaf(g, r, { base: '#4f9a6c', shade: '#3c7d5a', light: '#9fd2a6', vein: '#3a7656' }, { veins: 5 })); }
  out.push(brush(sampleCurve(o.twig, 16).map((q, i) => [q[0], q[1], 1 - i / 24]), '#7d8a55', { size: 2.6, thinning: .3 }));
  for (const f of o.fruits) {
    const p = shape(blobPts(f.c, f.R, r, { rough: .025, sq: f.sq ?? .96 }), o.peel[0], { tol: .05 });
    out.push(p, crescent(p, f.R * .1, o.peel[1], .85), crescent(p, f.R * .22, o.peel[1], .3), glow(p, .62, f.R * .12, o.peel[2], .55), glow(p, .16, f.R * .45, '#fffbe8', .7));
    // 油胞：小さな点。光の当たる側は明るく、影の側は暗く
    for (let k = 0; k < 90; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * f.R * .9; const x = f.c[0] + Math.cos(a) * d, y = f.c[1] + Math.sin(a) * d; const lit = (Math.cos(a) + Math.sin(a)) * d / f.R < -.2; out.push(shape(Array.from({ length: 6 }, (_, j) => { const t = j / 6 * 6.28; return [x + Math.cos(t) * .55, y + Math.sin(t) * .55]; }), lit ? lighten(o.peel[0], .3) : darken(o.peel[0], .15), { opacity: .7 })); }
    // へた
    const tw = o.twig[o.twig.length - 1], top = [tw[0], tw[1] + 1];
    out.push(shape(Array.from({ length: 10 }, (_, j) => { const t = j / 10 * 6.28; return [top[0] + Math.cos(t) * 3, top[1] + Math.sin(t) * 1.6]; }), '#6f8a4a'));
    if (f.nipple) { const bt = [f.c[0], f.c[1] + f.R * .97]; const n = shape(Array.from({ length: 12 }, (_, j) => { const t = j / 12 * 6.28; return [bt[0] + Math.cos(t) * 2.6, bt[1] + Math.sin(t) * 2]; }), darken(o.peel[0], .08)); out.push(n); }
  }
  return out;
}
export function orange(seed = 56) {
  const r = rng(seed);
  return citrus(r, { peel: ['#f4a23c', '#d9802a', '#fbc66e'], twig: [[98, 34], [101, 52], [104, 72]],
    leaves: [[[100, 46], -2.6, 58, 14], [[101, 52], -.45, 52, 13]], fruits: [{ c: [104, 120], R: 50 }] });
}
export function bergamot(seed = 57) {
  const r = rng(seed);
  return citrus(r, { peel: ['#c9d45a', '#a3b043', '#e8ec9a'], twig: [[94, 30], [98, 50], [102, 70]],
    leaves: [[[96, 42], -2.5, 56, 14], [[98, 50], -.55, 50, 12]], fruits: [{ c: [102, 118], R: 46, sq: 1.06, nipple: true }] });
}

// リツェア：細長い葉と、こしょうの粒のような小さな球形の実の房
export function litsea(seed = 58) {
  const r = rng(seed), out = [];
  const st = structure(r, { stems: [{ ctrl: [[30, 40], [80, 60], [120, 90], [176, 150]], depth: .6, len: 190 }], sideRate: 0 });
  out.push(...grow(r, st, { cols: { back: '#4f8a68', mid: '#6aa47a', front: '#8fc08f', shade: '#437559', light: '#c8e3c0', stem: '#7d6a55' }, leaf: 52, phyllo: 'alternate', kinds: ['lanceolate'], wr: .17, angle: [.5, .9], gap: .16, petiole: 3, stemW: 2, wood: '#7d6a55', woodTo: .6, veins: 0, start: .08 }));
  // 実の房（枝の下側に下がる）
  for (const [x, y] of [[78, 74], [118, 96], [150, 124]]) {
    const n = 9 + Math.floor(r() * 5);
    const bs = Array.from({ length: n }, () => ({ c: [x + r.range(-11, 11), y + r.range(8, 30)], z: r() })).sort((a, b) => a.z - b.z);
    for (const b of bs) out.push(brush([[x, y + 2, .6], [b.c[0], b.c[1], .4]], '#8a7a55', { size: .7, thinning: .3 }));
    for (const b of bs) { const ripe = r(); const base = mix('#7aa860', ripe < .3 ? '#3b3a46' : '#5d8a4c', ripe < .3 ? .9 : .3); out.push(...blob(b.c, r.range(3.3, 4.3), r, [base, darken(base, .25), lighten(base, .25), '#ffffff'], { rough: .04, sh: .25, specOp: .8 })); }
  }
  return out;
}

// カルダモン：3つの稜がある緑のさやと、中の黒い種
export function cardamom(seed = 59) {
  const r = rng(seed), out = [];
  const pod = (c, a, L, W, open) => {
    const o = [];
    const ctr = sampleCurve([[c[0] - Math.cos(a) * L / 2, c[1] - Math.sin(a) * L / 2], [c[0] - Math.sin(a) * W * .15, c[1] + Math.cos(a) * W * .15], [c[0] + Math.cos(a) * L / 2, c[1] + Math.sin(a) * L / 2]], 40);
    const pts = tube(ctr, t => W / 2 * Math.pow(Math.sin(Math.PI * t), .62));
    const p = shape(pts, '#9fbf6a'); o.push(groundShadow([c[0] + 2, c[1] + W * .7], L * .5, 3), p, crescent(p, W * .2, '#7a9a50', .9), glow(p, .55, W * .15, '#cfe39a', .55));
    // 稜線（縦の筋）
    for (const off of [-.18, .12]) { const seg = Array.from({ length: 12 }, (_, i) => { const u = i / 11 - .5; const yy = off * W * Math.cos(u * Math.PI); return [c[0] + u * L * .9 * Math.cos(a) - yy * Math.sin(a), c[1] + u * L * .9 * Math.sin(a) + yy * Math.cos(a), Math.sin(Math.PI * i / 11)]; }); const b = brush(seg, '#6f8f46', { size: .8, thinning: .5, taperStart: 3, taperEnd: 3 }); if (b) { const x = b.intersect(p); b.remove(); x.fillColor = '#6f8f46'; x.opacity = .6; o.push(x); } }
    // とがった先と付け根
    const tip = [c[0] + Math.cos(a) * L * .52, c[1] + Math.sin(a) * L * .52]; o.push(brush([[tip[0] - Math.cos(a) * 2, tip[1] - Math.sin(a) * 2, .8], [tip[0] + Math.cos(a) * 2.5, tip[1] + Math.sin(a) * 2.5, .2]], '#86a65a', { size: 2, thinning: .6 }));
    if (open) {   // さやが割れて種がのぞく
      const sl = shape(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 6.28; const x = Math.cos(t) * L * .34, y = Math.sin(t) * W * .22; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; }), '#e9e2c6'); o.push(sl);
      for (let k = 0; k < 6; k++) { const u = (k / 5 - .5) * .55; const s = [c[0] + u * L * Math.cos(a), c[1] + u * L * Math.sin(a)]; o.push(...blob(s, r.range(2.2, 2.7), r, ['#3a302e', '#241d1c', '#5a4a44', '#ffffff'], { rough: .15, specOp: .5 })); }
    }
    return o;
  };
  out.push(...pod([70, 92], -.4, 46, 22, false), ...pod([128, 84], .5, 44, 21, false), ...pod([100, 136], -.08, 52, 25, true));
  for (let k = 0; k < 5; k++) out.push(...blob([150 + r.range(-12, 12), 152 + r.range(-6, 6)], r.range(2.4, 3), r, ['#3a302e', '#241d1c', '#5a4a44', '#ffffff'], { rough: .2, specOp: .5 }));
  return out;
}

// イランイラン：細長くねじれて垂れ下がる、黄色い6枚の花びら
export function ylangYlang(seed = 60) {
  const r = rng(seed), out = [];
  const branch = sampleCurve([[20, 30], [80, 34], [130, 50], [184, 46]], 50);
  out.push(brush(branch.map((q, i) => [q[0], q[1], 1 - i / 70]), '#7d6a55', { size: 2.6, thinning: .3 }));
  for (const [t, s, L] of [[.12, -1, 54], [.35, -1, 48], [.62, -1, 50], [.88, -1, 44], [.24, 1, 40], [.75, 1, 42]]) {
    const i = Math.floor(t * 50), q = branch[i], [tx, ty] = tangentAt(branch, i), a = Math.atan2(ty, tx) + s * r.range(.5, .9);
    const g = leafGeom(q, a, L, L * .2, r, { kind: 'elliptic', bend: r.range(-.1, .1) });
    out.push(...paintLeaf(g, r, { base: mix('#5a9a6a', '#7cb684', r()), shade: '#467d58', light: '#b8dcb5', vein: '#3f7452' }, { veins: 5 }));
  }
  // 花：枝から下がる花柄の先に、6枚の細長くねじれた花びらが垂れる
  for (const [t, len] of [[.3, 34], [.52, 44], [.7, 30]]) {
    const i = Math.floor(t * 50), q = branch[i];
    const c = [q[0] + r.range(-6, 6), q[1] + len];
    out.push(brush([[q[0], q[1], .6], [c[0] + 2, (q[1] + c[1]) / 2, .5], [c[0], c[1], .45]], '#8a8a50', { size: 1.4, thinning: .3 }));
    const petals = Array.from({ length: 6 }, (_, k) => ({ a: Math.PI / 2 + (k / 5 - .5) * 2.2 + r.range(-.15, .15), z: r() })).sort((u, v) => u.z - v.z);
    for (const p of petals) {
      const L = r.range(34, 46), tw = r.range(-.25, .25);
      const g = leafGeom(c, p.a, L, r.range(3.2, 4.2), r, { kind: 'linear', bend: tw, wobble: .12 });
      const col = mix('#f2d35a', '#e9c043', p.z);
      out.push(...paintLeaf(g, r, { base: col, shade: '#c9a02e', light: '#fbeaa0', vein: '#c9a02e' }, { halfOpacity: .45 }));
    }
    out.push(...blob(c, 3.2, r, ['#a8a84a', '#7d7d38', '#d0d07a', '#ffffff'], { rough: .1, specOp: .3 }));
  }
  // 上向きに咲く花：花びらは上へ開き、先が外へ垂れる
  for (const [t, len, lean] of [[.2, 26, -.3], [.6, 30, .25], [.85, 20, .1]]) {
    const i = Math.floor(t * 50), q = branch[i];
    const c = [q[0] + Math.sin(lean) * len, q[1] - Math.cos(lean) * len];
    out.push(brush([[q[0], q[1], .6], [(q[0] + c[0]) / 2 + 3, (q[1] + c[1]) / 2, .5], [c[0], c[1], .45]], '#8a8a50', { size: 1.4, thinning: .3 }));
    const petals = Array.from({ length: 6 }, (_, k) => ({ a: -Math.PI / 2 + lean + (k / 5 - .5) * 3.5 + r.range(-.15, .15), z: r() })).sort((u, v) => u.z - v.z);
    for (const p of petals) {
      const L = r.range(26, 36), side = Math.sign(Math.cos(p.a)) || 1;
      const g = leafGeom(c, p.a, L, r.range(3, 3.8), r, { kind: 'linear', bend: side * r.range(.1, .2), wobble: .12 });
      out.push(...paintLeaf(g, r, { base: mix('#f2d35a', '#e9c043', p.z), shade: '#c9a02e', light: '#fbeaa0', vein: '#c9a02e' }, { halfOpacity: .45 }));
    }
    out.push(...blob(c, 3, r, ['#a8a84a', '#7d7d38', '#d0d07a', '#ffffff'], { rough: .1, specOp: .3 }));
  }
  return out;
}
