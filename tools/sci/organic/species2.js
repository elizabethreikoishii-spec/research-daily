// 第2弾：パチョリ、オレガノ、バジル、ゼラニウム、ローズ
import { rng, mix, darken, lighten, V, shape, crescent, glow, brush, sampleCurve, tangentAt, structure, grow, spike, flower5, leafGeom, paintLeaf } from './botany.js';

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

// ローズ：花びらが重なったカップ形の花と、鋸歯のある複葉・とげのある茎
function roseBloom(c, R, r) {
  // 花びらを奥から手前へ重ねる。色は同じピンクの中で少しずつ変え、1枚ずつ付け根を暗く・縁を明るく
  const out = [], BASE = '#e27488', DEEP = '#c55a76', LIGHT = '#f2a2b1', EDGE = '#fbd0d8';
  const petal = (cx, cy, w, h, rot, cupped) => {
    const pts = []; for (let q = 0; q < 48; q++) { const t = q / 48 * 6.28; const x = Math.cos(t) * w * (1 + .07 * Math.cos(3 * t + rot * 3)); const y = Math.sin(t) * h * (Math.sin(t) > 0 ? 1 : (cupped ? .55 : .9)); pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); }
    const col = mix(BASE, r() < .5 ? LIGHT : DEEP, r.range(0, .25));
    const p = shape(pts, col);
    const o = [p, crescent(p, Math.max(.8, h * .22), DEEP, .55)];
    // 縁（反り返り）だけ明るく：上へずらした自分との差
    const rim = p.subtract(p.clone({ insert: false }).translate(V(0, h * .22))); rim.fillColor = EDGE; rim.opacity = .55; o.push(rim);
    return o;
  };
  // 奥の花びら（大きく開く）
  for (const [dx, dy, w, h, rt] of [[-.42, -.1, .5, .4, -.45], [.42, -.12, .5, .4, .45], [0, -.32, .52, .36, 0], [-.6, .12, .36, .34, -.9], [.6, .1, .36, .34, .9]]) out.push(...petal(c[0] + dx * R, c[1] + dy * R, w * R, h * R, rt, false));
  // 中心：小さく巻いた花びら
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r.range(-.2, .2), d = R * .13 * (1 - k / 9); out.push(...petal(c[0] + Math.cos(a) * d, c[1] - R * .16 + Math.sin(a) * d * .6, R * (.28 - k * .025), R * (.17 - k * .013), a * .3, true)); }
  // 手前の花びら（器の形）
  for (const [dx, dy, w, h, rt] of [[-.34, .14, .44, .36, .3], [.36, .12, .44, .36, -.3], [0, .26, .52, .34, 0]]) out.push(...petal(c[0] + dx * R, c[1] + dy * R, w * R, h * R, rt, true));
  return out;
}

export function rose(seed = 45) {
  const r = rng(seed), out = [];
  const stem = sampleCurve([[104, 196], [100, 150], [96, 100], [92, 64]], 50);
  out.push(brush(stem.map((q, i) => [q[0], q[1], 1 - i / 70]), ROSE.stem, { size: 3, thinning: .3 }));
  // とげ
  for (let k = 0; k < 7; k++) { const i = 6 + Math.floor(r() * 40), q = stem[i], [tx, ty] = tangentAt(stem, i), s = r() < .5 ? -1 : 1;
    const b1 = [q[0] - ty * s * 1.2 + tx * 1.6, q[1] + tx * s * 1.2 + ty * 1.6], b2 = [q[0] - ty * s * 1.2 - tx * 1.6, q[1] + tx * s * 1.2 - ty * 1.6], tip = [q[0] - ty * s * 4.6 - tx * 2.2, q[1] + tx * s * 4.6 - ty * 2.2];
    out.push(shape(sampleCurve([b1, [q[0] - ty * s * 3, q[1] + tx * s * 3], tip], 8).concat([b2]), '#8a5a4a')); }
  // 複葉（小葉5枚）を2本
  for (const [i, s] of [[22, -1], [34, 1]]) {
    const q = stem[i], [tx, ty] = tangentAt(stem, i), a = Math.atan2(ty, tx) + s * .9;
    const L = r.range(48, 58), end = [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L];
    const rach = sampleCurve([q, [q[0] + Math.cos(a - s * .2) * L * .5, q[1] + Math.sin(a - s * .2) * L * .5], end], 30);
    out.push(brush(rach.map((p, j) => [p[0], p[1], 1 - j / 40]), ROSE.stem, { size: 1.3, thinning: .3 }));
    const lfs = [[.35, -1], [.35, 1], [.65, -1], [.65, 1], [1, 0]];
    for (const [t, side] of lfs) {
      const j = Math.min(30, Math.floor(t * 30)), p = rach[j], [ux, uy] = tangentAt(rach, j), b = Math.atan2(uy, ux) + side * 1.0;
      const g = leafGeom(p, b, r.range(17, 22) * (side ? 1 : 1.12), r.range(8, 10) * .5 * 1.8 * .55, r, { kind: 'ovate', teeth: 10, tdepth: .1, bend: r.range(-.08, .08) });
      const col = mix(ROSE.mid, ROSE.front, r());
      out.push(...paintLeaf(g, r, { base: col, shade: ROSE.shade, light: ROSE.light, vein: ROSE.vein }, { veins: 3 }));
    }
  }
  // 萼と花
  const top = stem[stem.length - 1];
  for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + (k - 2) * .5; const g = leafGeom([top[0], top[1] + 2], a, r.range(10, 14), 2.6, r, { kind: 'lanceolate' }); out.push(shape(g.outline, '#4f8a62')); }
  out.push(...roseBloom([top[0], top[1] - 14], 34, r));
  // つぼみ
  const bq = stem[30], bud = [bq[0] + 30, bq[1] - 46];
  out.push(brush(sampleCurve([bq, [bq[0] + 20, bq[1] - 14], bud], 16).map((p, j) => [p[0], p[1], 1 - j / 22]), ROSE.stem, { size: 1.6, thinning: .3 }));
  const bd = shape(Array.from({ length: 30 }, (_, j) => { const t = j / 30 * 6.28; return [bud[0] + Math.cos(t) * 5.5, bud[1] - 5 + Math.sin(t) * 8 * (Math.sin(t) < 0 ? 1.15 : .8)]; }), '#d9677e');
  out.push(bd, crescent(bd, 1.6, '#b64d68', .7), glow(bd, .5, 1.6, '#f3a9b5', .6));
  for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + (k - 1) * .7 + Math.PI; const g = leafGeom([bud[0], bud[1] + 2], -a, 9, 2.2, r, { kind: 'lanceolate' }); out.push(shape(g.outline, '#4f8a62')); }
  return out.filter(Boolean);
}
