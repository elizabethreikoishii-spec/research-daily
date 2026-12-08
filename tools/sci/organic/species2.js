// 第2弾：パチョリ、オレガノ、バジル、ゼラニウム、ローズ
import { P, rng, mix, darken, lighten, V, shape, crescent, glow, brush, sampleCurve, tangentAt, structure, grow, spike, flower5, leafGeom, paintLeaf } from './botany.js';

const PAT = { back: '#4f8f6f', mid: '#66a67c', front: '#8cc08f', shade: '#3f7a60', light: '#c3e2bd', stem: '#7f8a5f', vein: '#3c7158' };
const ORE = { back: '#4f8a6a', mid: '#6ea482', front: '#93c197', shade: '#43765d', light: '#c9e3c2', stem: '#9a5a5a' };
const BAS = { back: '#4c9a62', mid: '#6cb874', front: '#98d38c', shade: '#3f8456', light: '#d3f0c0', stem: '#7aa25e', vein: '#3c7d50' };
const GER = { back: '#4f8f6c', mid: '#6caa80', front: '#93c597', shade: '#437a5f', light: '#cbe7c6', stem: '#7f9a62', vein: '#3d7258' };
const ROSE = { back: '#3f7f62', mid: '#55966f', front: '#7bb488', shade: '#356c56', light: '#b8dcb5', stem: '#5f7f4f', vein: '#2f644e' };

// パチョリ：幅広い卵形で鋸歯の粗い、やわらかな濃い緑の葉が対生
export function patchouli(seed = 41) {
  const r = rng(seed);
  const sts = structure(r, { n: 2, spread: .7, len: 165, base: [100, 192], sideRate: .25 });
  return grow(r, sts, { cols: PAT, leaf: 30, phyllo: 'opposite', kinds: ['ovate'], wr: .37, teeth: 11, tdepth: .06, crenate: true, glow: false, veins: 4, gap: .26, gapSide: .45, angle: [.85, 1.2], petiole: 5, petioleW: 1.2, stemW: 2.3, wood: '#7a6a50', woodTo: .15, bend: .03,
    sizeProfile: t => Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t * .4) });
}

// オレガノ：赤みのある茎に丸みのある卵形の葉が対生し、枝先にピンクの小花の房
export function oregano(seed = 42) {
  const r = rng(seed);
  const sts = structure(r, { n: 5, spread: 1.0, len: 150, base: [100, 192], sideRate: .5 });
  return grow(r, sts, { cols: ORE, leaf: 15, phyllo: 'opposite', kinds: ['ovate', 'round', 'elliptic'], wr: .42, gap: .13, angle: [.6, 1.0], petiole: 1.4, stemW: 1.8, wood: '#8a5050', woodTo: .02,
    tip: (p, a, st, r) => {
      const o = [], n = st.side ? 10 : 16;
      // 房：小さな苞（赤紫）と、ピンクの小花
      const fl = Array.from({ length: n }, () => { const t = r() * 6.28, d = Math.sqrt(r()) * 6; return { x: p[0] + Math.cos(t) * d, y: p[1] + Math.sin(t) * d * .75 - 3, z: r() }; }).sort((u, v) => u.z - v.z);
      for (const f of fl) {
        const bract = shape(Array.from({ length: 16 }, (_, j) => { const t = j / 16 * 6.28; return [f.x + Math.cos(t) * 2.4, f.y + 1.2 + Math.sin(t) * 2]; }), mix('#9a6a86', '#b07f98', f.z)); o.push(bract);
        if (r() < .75) o.push(...flower5([f.x + r.range(-1, 1), f.y - 1], r.range(1.9, 2.5), r, [mix('#f2b6cf', '#fbe1ec', f.z), '#d98cb0', '#c76a98']));
      }
      return o;
    } });
}

// バジル：つやのある大きな卵形の葉が対生し、先に白い小花の穂
export function basil(seed = 43) {
  const r = rng(seed);
  const sts = structure(r, { n: 2, spread: .55, len: 168, base: [100, 192], sideRate: .3 });
  return grow(r, sts, { cols: BAS, leaf: 31, phyllo: 'opposite', kinds: ['ovate', 'elliptic'], wr: .44, veins: 4, gap: .25, gapSide: .4, angle: [.75, 1.1], petiole: 4, petioleW: 1.3, stemW: 2.6, wood: '#7aa25e', woodTo: .02, bend: -.08,
    sizeProfile: t => Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * .45),
    tip: (p, a, st, r) => st.side ? [] : spike([p[0] - Math.cos(a) * 6, p[1] - Math.sin(a) * 6], a, r, { len: 32, width: 5.2, fr: 2.4, whorls: 7, per: 4, crowd: 1, cols: ['#f3f1e6', '#ffffff', '#c9d3b4'], axis: '#6f9a58' }) });
}

// 手のひら形の深い切れ込みのある葉（ゼラニウム）
function palmate(c, R, rot, r, col, sh, lt, lobes = 5) {
  // ローズゼラニウムの葉：5つの深い裂片が、それぞれさらに3つに切れ込み、縁に丸い歯がある
  const pts = [], ph = r() * 6.28;
  const span = Math.PI * 1.75;
  for (let i = 0; i <= 360; i++) {
    const u = i / 360, th = rot - span / 2 + span * u;
    const main = Math.pow(Math.abs(Math.sin(lobes * Math.PI * u)), .7);           // 深い切れ込み
    const sub = .62 + .38 * Math.pow(Math.abs(Math.sin(lobes * 3 * Math.PI * u)), .45);   // 裂片の中の切れ込み
    const tooth = 1 - .07 * (1 - Math.abs(Math.sin(lobes * 9 * Math.PI * u + ph)));
    const rr = R * (.12 + .88 * main * sub) * tooth * (1 + .06 * Math.sin(u * 7 + ph));
    pts.push([c[0] + Math.cos(th) * rr, c[1] + Math.sin(th) * rr]);
  }
  pts.push(c);
  const p = shape(pts, col, { tol: .12 }); const out = [p, crescent(p, R * .08, sh, .5), glow(p, .4, R * .15, lt, .3)];
  for (let k = 0; k < lobes; k++) { const th = rot - span / 2 + span * (k + .5) / lobes; const v = brush([[c[0], c[1], 1], [c[0] + Math.cos(th) * R * .85, c[1] + Math.sin(th) * R * .85, .2]], sh, { size: R * .05, thinning: .5, taperEnd: 6 }); if (v) { const vv = v.intersect(p); v.remove(); vv.fillColor = sh; vv.opacity = .6; out.push(vv); } }
  return out;
}

// ゼラニウム：深く切れ込んだ手のひら形の葉と、濃い筋のあるピンクの小花が傘状に集まる
export function geranium(seed = 44) {
  const r = rng(seed), out = [];
  const base = [100, 192];
  // 長い葉柄で広がる葉
  const leaves = Array.from({ length: 7 }, (_, i) => ({ a: -Math.PI / 2 + (i / 6 - .5) * 2.3 + r.range(-.12, .12), L: r.range(58, 92), z: r() })).sort((u, v) => u.z - v.z);
  for (const lf of leaves) {
    const end = [base[0] + Math.cos(lf.a) * lf.L, base[1] + Math.sin(lf.a) * lf.L];
    const mid = [base[0] + Math.cos(lf.a + .25) * lf.L * .55, base[1] + Math.sin(lf.a + .25) * lf.L * .55];
    out.push(brush(sampleCurve([base, mid, end], 20).map((q, i) => [q[0], q[1], 1 - i / 24]), '#8aa56a', { size: 1.8, thinning: .4 }));
    const col = mix(GER.mid, GER.front, lf.z), R = r.range(24, 31);
    out.push(...palmate([end[0] + Math.cos(lf.a) * R * .25, end[1] + Math.sin(lf.a) * R * .25], R, lf.a, r, mix(GER.back, col, .4 + .6 * lf.z), GER.shade, GER.light));
  }
  // 花茎と傘状の花
  for (const [ang, L] of [[-1.75, 150], [-1.3, 128]]) {
    const top = [base[0] + Math.cos(ang) * L, base[1] + Math.sin(ang) * L];
    out.push(brush(sampleCurve([base, [base[0] + Math.cos(ang - .15) * L * .5, base[1] + Math.sin(ang - .15) * L * .5], top], 24).map((q, i) => [q[0], q[1], 1 - i / 30]), '#86a066', { size: 1.6, thinning: .4 }));
    const fl = Array.from({ length: 11 }, () => { const t = r.range(-Math.PI, 0) + r.range(-.4, .4), d = r.range(5, 15); return { x: top[0] + Math.cos(t) * d, y: top[1] + Math.sin(t) * d * .8, z: r() }; }).sort((u, v) => u.z - v.z);
    for (const f of fl) {
      out.push(brush([[top[0], top[1], .6], [f.x, f.y, .4]], '#86a066', { size: .8, thinning: .3 }));
      const R = r.range(5.2, 6.6); out.push(...flower5([f.x, f.y], R, r, [mix('#ec9bb8', '#f6c4d6', f.z), '#d0789a', '#b34f7c']));
      // 上の2枚の花びらの濃い筋
      for (let k = 0; k < 2; k++) { const t = -Math.PI / 2 + (k ? .45 : -.45); out.push(brush([[f.x, f.y, .6], [f.x + Math.cos(t) * R * .75, f.y + Math.sin(t) * R * .75, .2]], '#a2406e', { size: .6, thinning: .4, opacity: .7 })); }
    }
  }
  return out.filter(Boolean);
}

// ダマスクローズ：淡いピンクの花びらが何重にも重なる、ゆるく開いた平たいカップ形の花。枝先に数輪かたまって咲く
const DR = { outer: '#f7aecb', mid: '#f391b8', inner: '#ec79a5', deep: '#d0507f', rim: '#fdd8e6', leaf: { back: '#4f8f55', mid: '#62a463', front: '#86bf76', shade: '#467f4d', light: '#c4e3b2', vein: '#3f7446' } };

// 花びら1枚：中心から外へ広がる扇形。外の縁は中央が少しへこみ（ハート形）、細かく波打つ
function drPetal(c, a0, hw, r0, R, sq, rot, col, r) {
  const pts = [], ph = r() * 6.28, n = 30;
  const P = (ang, rad) => { const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad * sq; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; };
  // 側面はまっすぐにせず、外へふくらむ曲線にする
  const side = (from, to, sgn) => { for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(P(a0 + sgn * (hw * .45 + (hw - hw * .45) * Math.pow(u, .7)) * (from < to ? 1 : 1), r0 + (R * .9 - r0) * u)); } };
  pts.push(P(a0 - hw * .45, r0));
  for (let i = 1; i <= 7; i++) { const u = i / 8; pts.push(P(a0 - (hw * .45 + hw * .55 * Math.pow(u, .6)), r0 + (R * .88 - r0) * u)); }
  for (let i = 0; i <= n; i++) { const u = i / n, ang = a0 - hw + 2 * hw * u; const notch = 1 - .07 * Math.exp(-Math.pow((u - .5) / .09, 2)); const ruff = 1 + .03 * Math.sin(u * 9 + ph); pts.push(P(ang, R * notch * ruff * (.9 + .1 * Math.sin(Math.PI * u)))); }
  for (let i = 7; i >= 1; i--) { const u = i / 8; pts.push(P(a0 + (hw * .45 + hw * .55 * Math.pow(u, .6)), r0 + (R * .88 - r0) * u)); }
  pts.push(P(a0 + hw * .45, r0));
  const p = shape(pts, col);
  const out = [p];
  // 付け根側を暗く（重なりの奥）、外の縁を明るく（反り返り）
  // 付け根側を少し暗く：花びら自身を付け根へ向けて縮めた形（円は使わない）
  const base0 = P(a0, r0), dir = (() => { const e = P(a0, R); const dx = e[0] - base0[0], dy = e[1] - base0[1], m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; })();
  const inner = p.clone({ insert: false }).scale(.5, V(base0[0], base0[1]));
  const d = p.intersect(inner, { insert: false }); d.fillColor = DR.deep; d.opacity = .14; out.push(d);
  // 外の縁だけ明るく：花びら自身を中心側へずらして引いた、縁に沿う細い帯
  const rim = p.subtract(p.clone({ insert: false }).translate(V(-dir[0] * R * .1, -dir[1] * R * .1)), { insert: false });
  rim.fillColor = DR.rim; rim.opacity = .35; out.push(rim);
  out.base = p;
  return out;
}

function drFlower(c, R, r, o = {}) {
  // 花びらを「輪」に並べない。黄金角で1枚ずつ回しながら、外から内へ、少しずつずらして重ねる
  const out = [], sq = o.sq ?? .8, rot = o.rot ?? 0, N = o.n ?? 34, GA = 2.39996;
  const T = (x, y) => [c[0] + x * Math.cos(rot) - y * sq * Math.sin(rot), c[1] + x * Math.sin(rot) + y * sq * Math.cos(rot)];
  const a0 = r() * 6.28, bases = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const th = a0 + i * GA + r.range(-.25, .25);
    const rho = R * .4 * Math.pow(1 - t, .85) * r.range(.88, 1.1);     // 花びらの中心の位置（外側ほど遠い）
    const size = R * (.52 * Math.pow(1 - t, .6) + .22) * r.range(.88, 1.12);
    const w = size * r.range(1.05, 1.3), h = size * r.range(.6, .75);    // 横長の貝殻形
    const ph = r() * 6.28, n = 40, pts = [];
    for (let q = 0; q < n; q++) {
      const u = q / n * 6.28;
      // 外側の縁（u が 0 付近）はゆるく波打ち、内側（付け根）は細くすぼまる
      const out = Math.cos(u);
      const ww = w * (1 + .06 * Math.sin(3 * u + ph)) * (out < 0 ? 1 + .35 * out : 1);
      const x = Math.cos(u) * h, y = Math.sin(u) * ww * .5;
      const xr = x * Math.cos(th) - y * Math.sin(th), yr = x * Math.sin(th) + y * Math.cos(th);
      pts.push(T(Math.cos(th) * rho + xr, Math.sin(th) * rho + yr));
    }
    // 色：外側の花びらほど濃く、内側ほど淡く（光は中央に）
    const col = mix(DR.inner, mix(DR.outer, DR.rim, .6), Math.pow(t, .8) * r.range(.85, 1.1));
    const p = shape(pts, col); out.push(p);
    const dx = Math.cos(th), dy = Math.sin(th) * sq;
    // 付け根側（中心寄り）を少し暗く、外の縁を明るく：どちらも花びら自身をずらして作る
    const dk = p.subtract(p.clone({ insert: false }).translate(V(-dx * size * .35, -dy * size * .35)), { insert: false }); dk.fillColor = DR.deep; dk.opacity = .16; out.push(dk);
    const lt = p.subtract(p.clone({ insert: false }).translate(V(dx * size * .14, dy * size * .14)), { insert: false }); lt.fillColor = DR.rim; lt.opacity = .4; out.push(lt);
    if (i < 8) bases.push(p);
  }
  // 花全体：右下にだけ、ごく弱い陰
  let sil = bases[0].clone({ insert: false }); for (const b of bases.slice(1)) sil = sil.unite(b, { insert: false });
  const sh = sil.subtract(sil.clone({ insert: false }).translate(V(-R * .25, -R * .22 * sq)), { insert: false }); sh.fillColor = DR.deep; sh.opacity = .1; out.push(sh);
  // 中心：少しのぞく雄しべ
  for (let k = 0; k < 8; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * .07; out.push(shape(Array.from({ length: 10 }, (_, j) => { const u = j / 10 * 6.28; const p0 = T(Math.cos(a) * d, Math.sin(a) * d); return [p0[0] + Math.cos(u) * .9, p0[1] + Math.sin(u) * .9]; }), mix('#e9b94a', '#c9913a', r()), { opacity: .85 })); }
  return out;
}
function blobPetalFold(c, R, r) {
  const p = shape(Array.from({ length: 16 }, (_, j) => { const t = j / 16 * 6.28; return [c[0] + Math.cos(t) * R * 1.6, c[1] + Math.sin(t) * R]; }), DR.inner, { opacity: .35 });
  return [p];
}

// つぼみ：ふくらんだピンクの先と、細く長く伸びる萼片
function drBud(base, a, L, r, open = 0) {
  const out = [], dx = Math.cos(a), dy = Math.sin(a), c = [base[0] + dx * L * .5, base[1] + dy * L * .5];
  const pts = []; for (let i = 0; i < 40; i++) { const t = i / 40 * 6.28; const x = Math.cos(t) * L * .5, y = Math.sin(t) * L * (.3 + open * .12) * (Math.cos(t) > 0 ? .7 : 1); pts.push([c[0] + x * dx - y * dy, c[1] + x * dy + y * dx]); }
  const p = shape(pts, mix(DR.inner, DR.mid, open)); out.push(p, crescent(p, L * .08, DR.deep, .6), glow(p, .5, L * .08, DR.rim, .5));
  // 萼片：付け根から先へ、細く長く（先が羽状に分かれる）
  for (const s of [-1, -.35, .35, 1]) {
    const ang = a + s * r.range(.3, .55);
    const g = leafGeom([base[0] - dx * 1, base[1] - dy * 1], ang, L * r.range(.85, 1.25), L * .1, r, { kind: 'linear', bend: s * .25 });
    out.push(shape(g.outline, mix('#6f9a74', '#8ab58c', r())));
    const tip = g.tip; for (let k = 0; k < 2; k++) { const t2 = r.range(.5, .85), q = g.mid[Math.floor(t2 * (g.mid.length - 1))]; out.push(brush([[q[0], q[1], .6], [q[0] + Math.cos(ang + s * 1.1) * 3, q[1] + Math.sin(ang + s * 1.1) * 3, .2]], '#6f9a74', { size: .8, thinning: .4 })); }
  }
  // がく筒（丸いふくらみ）
  const hip = shape(Array.from({ length: 24 }, (_, j) => { const t = j / 24 * 6.28; return [base[0] - dx * 3 + Math.cos(t) * 3.4, base[1] - dy * 3 + Math.sin(t) * 3.4]; }), '#6f9a74');
  out.push(hip);
  return out;
}

// 羽状複葉（小葉5枚、灰色がかった緑、細かい鋸歯）
function drLeaf(q, a, L, r) {
  const out = [], C = DR.leaf;
  const end = [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L];
  const rach = sampleCurve([q, [q[0] + Math.cos(a + .15) * L * .5, q[1] + Math.sin(a + .15) * L * .5], end], 30);
  out.push(brush(rach.map((p, j) => [p[0], p[1], 1 - j / 40]), '#6f8a5e', { size: 1.2, thinning: .3 }));
  for (const [t, side, sc] of [[.3, -1, .82], [.3, 1, .8], [.62, -1, .95], [.62, 1, .92], [1, 0, 1.1]]) {
    const j = Math.min(30, Math.floor(t * 30)), p = rach[j], [ux, uy] = tangentAt(rach, j), b = Math.atan2(uy, ux) + side * r.range(.85, 1.1);
    const g = leafGeom(p, b, 19 * sc * r.range(.9, 1.1), 7.5 * sc, r, { kind: 'elliptic', teeth: 12, tdepth: .07, bend: r.range(-.06, .06) });
    out.push(...paintLeaf(g, r, { base: mix(C.mid, C.front, r()), shade: C.shade, light: C.light, vein: C.vein }, { veins: 4, glow: false }));
  }
  return out;
}

export function rose(seed = 45) {
  const r = rng(seed), out = [];
  const stem = sampleCurve([[86, 198], [92, 160], [100, 130], [104, 110]], 50);
  const st2 = sampleCurve([[100, 132], [80, 110], [62, 92], [52, 70]], 30);
  const st3 = sampleCurve([[104, 112], [118, 80], [130, 50], [138, 22]], 30);
  out.push(...drLeaf(stem[10], -.3, 40, r), ...drLeaf(stem[22], 3.0, 40, r), ...drLeaf(st2[10], 2.6, 34, r), ...drLeaf(st3[12], .1, 36, r), ...drLeaf(st3[22], -2.6, 30, r));
  for (const s2 of [stem, st2, st3]) out.push(brush(s2.map((q, i, A) => [q[0], q[1], 1 - i / A.length * .5]), '#5f8f4f', { size: 2.4, thinning: .3 }));
  for (let k = 0; k < 6; k++) { const i = 4 + Math.floor(r() * 42), q = stem[i], [tx, ty] = tangentAt(stem, i), s = r() < .5 ? -1 : 1;
    out.push(shape([[q[0] - ty * s * 1 + tx * 1.2, q[1] + tx * s * 1 + ty * 1.2], [q[0] - ty * s * 2.2, q[1] + tx * s * 2.2], [q[0] - ty * s * 3.4 - tx * 1.6, q[1] + tx * s * 3.4 - ty * 1.6], [q[0] - ty * s * 1 - tx * 1.2, q[1] + tx * s * 1 - ty * 1.2]], '#8a6a52')); }
  // つぼみ（枝先から短い花柄で）
  for (const [q, a, L] of [[st3[29], -1.2, 17], [[150, 60], -.6, 15], [[120, 40], -1.8, 14]]) {
    if (q !== st3[29]) out.push(brush([[st3[16][0], st3[16][1], .7], [q[0], q[1], .5]], '#5f8f4f', { size: 1.4, thinning: .3 }));
    out.push(...drBud(q, a, L, r));
  }
  // 花2輪：奥（左上）と手前（中央）
  for (const [c, R, rt] of [[[52, 62], 30, -.2], [[106, 112], 40, .1]]) {
    for (const s of [-1, 0, 1]) { const g = leafGeom([c[0], c[1] + R * .55], Math.PI / 2 + s * .9, 14, 2.2, r, { kind: 'linear', bend: s * .2 }); out.push(shape(g.outline, '#5f8f4f')); }
    out.push(...drFlower(c, R, r, { sq: .82, rot: rt }));
  }
  return out.filter(Boolean);
}
