// 第1弾：ラベンダー、ペパーミント、ローズマリー、ティーツリー、ユーカリ
import { rng, mix, darken, lighten, shape, crescent, glow, brush, sampleCurve, tangentAt, structure, grow, spike, flower5, leafGeom, paintLeaf } from './botany.js';

const GREY = { back: '#6f9a8a', mid: '#8fb5a0', front: '#b4d1bb', shade: '#5d8576', light: '#d9eadb', stem: '#93ae8e' };
const MINT = { back: '#3f8a6e', mid: '#5aa57f', front: '#86c493', shade: '#367560', light: '#bfe3bf', stem: '#7a6688', vein: '#2f6f57' };
const DARK = { back: '#3d7566', mid: '#4f8a74', front: '#6ea58a', shade: '#335f55', light: '#a9cdb5', stem: '#7f8f6a' };
const TEA = { back: '#4f8f74', mid: '#6fae8a', front: '#97cc9f', shade: '#437a66', light: '#cfe9cc', stem: '#8c7a62' };
const EUC = { back: '#5f8f8c', mid: '#7fb0a8', front: '#a8cfc4', shade: '#527d7c', light: '#d5ece4', stem: '#b0697e', vein: '#6e9692' };

// ラベンダー：根元の細い灰緑の葉の株＋長い花茎の先の紫の花穂
export function lavender(seed = 31) {
  const r = rng(seed), out = [];
  const flowers = structure(r, { n: 7, spread: .75, len: 150, base: [100, 186], sideRate: 0, bow: .6 });
  out.push(...grow(r, flowers, { cols: GREY, leaf: 0, start: 2, stemW: 1.5, wood: '#93ae8e',
    tip: (p, a, st, r) => spike([p[0] - Math.cos(a) * 34, p[1] - Math.sin(a) * 34], a, r, { len: 36 * r.range(.85, 1.1), width: 3.4, fr: 2.6, whorls: 10, per: 4, crowd: .8, cols: ['#8e62c4', '#b892e0', '#6f4aa6'], axis: '#7f8a6e' }) }));
  const clump = structure(r, { n: 9, spread: 1.9, len: 52, base: [100, 190], sideRate: .4, bow: .9 });
  out.push(...grow(r, clump, { cols: GREY, leaf: 19, phyllo: 'opposite', kinds: ['linear'], wr: .11, angle: [.35, .7], gap: .2, petiole: 0, stemW: 1.3, wood: '#8a7a64' }));
  return out;
}

// ペパーミント：紫がかった四角い茎、鋸歯と葉脈のある葉が対生、先に淡い紫の花穂
export function peppermint(seed = 32) {
  const r = rng(seed);
  const sts = structure(r, { n: 2, spread: .45, len: 170, base: [100, 192], sideRate: .35 });
  return grow(r, sts, { cols: MINT, leaf: 28, phyllo: 'opposite', kinds: ['ovate', 'elliptic'], wr: .42, teeth: 9, tdepth: .08, veins: 4, gap: .19, gapSide: .34, angle: [.75, 1.15], petiole: 2.2, petioleW: 1.4, stemW: 2.6, wood: '#7a6688', woodTo: .05,
    sizeProfile: t => Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * .5),
    tip: (p, a, st, r) => st.side ? [] : spike([p[0] - Math.cos(a) * 4, p[1] - Math.sin(a) * 4], a, r, { len: 22, width: 3, fr: 1.7, whorls: 8, per: 5, crowd: .9, cols: ['#c39bd3', '#e6d0ec', '#9a73ad'], axis: '#7a6688' }) });
}

// ローズマリー：細くまっすぐな葉が、節ごとに角度と長さを変えてつく（向きをそろえない）。葉のつけ根に薄紫の小花
export function rosemary(seed = 33) {
  const r = rng(seed), out = [];
  const C = { a: '#3f7556', b: '#5b9068', c: '#7aa87c', under: '#c9dcc8' };
  const stems = [
    { ctrl: [[96, 196], [92, 150], [70, 100], [46, 52]], len: 160, depth: .3 },
    { ctrl: [[100, 196], [108, 140], [118, 80], [122, 14]], len: 190, depth: .7 },
  ];
  for (const st of stems) {
    const pts = sampleCurve(st.ctrl, 80), N = 80;
    out.push(brush(pts.map((q, i) => [q[0], q[1], 1 - i / N * .7]), mix('#8a6c58', '#6f8a5a', .55), { size: 1.4, thinning: .5, taperEnd: 16 }));
    // 葉は奥（茎の後ろ）と手前に分けて重ねる
    const back = [], front = [];
    let t = .06;
    while (t < .99) {
      const i = Math.floor(t * N), q = pts[i], [tx, ty] = tangentAt(pts, i), a0 = Math.atan2(ty, tx);
      const k = 2 + Math.floor(r() * 2);
      for (let j = 0; j < k; j++) {
        const s = r() < .5 ? -1 : 1;
        // 開く角度：上へ立つ葉から、横へ大きく開く葉まで
        const ang = a0 + s * r.range(.25, 1.45);
        const L = r.range(15, 26) * (1 - t * .4), W = L * r.range(.065, .085);
        const g = leafGeom(q, ang, L, W, r, { kind: 'needle', bend: r.range(-.05, .05), asym: .3, wobble: .01 });
        const col = mix(C.a, r() < .5 ? C.b : C.c, r.range(0, .7));
        (r() < .4 ? back : front).push([g, col]);
      }
      t += r.range(.026, .045) * (1.1 - t * .3);
    }
    const paint = ([g, col]) => paintLeaf(g, r, { base: col, shade: darken(col, .18), light: C.c, vein: darken(col, .3) }, { underside: C.under, glow: false, halfOpacity: .35 });
    out.splice(out.length - 1, 0, ...back.flatMap(paint));
    out.push(...front.flatMap(paint));
    // 葉のつけ根に咲く薄紫の小花（2〜4輪ずつ）
    for (let c = 0; c < 4; c++) {
      const i = Math.floor(r.range(.3, .85) * N), q = pts[i];
      for (let j = 0; j < 2 + Math.floor(r() * 3); j++) out.push(...flower5([q[0] + r.range(-5, 5), q[1] + r.range(-4, 3)], r.range(2.6, 3.4), r, ['#b7a3e6', '#9580d2', '#6f58b0']));
    }
  }
  return out.filter(Boolean);
}

// ティーツリー：細い線形の葉を、ローズマリーと同じく節ごとに角度・長さを変えてつける。枝先の少し下に白いブラシ状の花
export function teaTree(seed = 34) {
  const r = rng(seed), out = [];
  const C = { a: '#4f8f6c', b: '#6fae84', c: '#93c79a' };
  const stems = [
    { ctrl: [[98, 196], [90, 150], [64, 104], [34, 64]] }, { ctrl: [[100, 196], [104, 140], [112, 80], [104, 18]] },
    { ctrl: [[102, 196], [118, 156], [146, 112], [172, 76]] }, { ctrl: [[100, 170], [86, 140], [84, 110], [72, 74]] },
  ];
  for (const [si, st] of stems.entries()) {
    const pts = sampleCurve(st.ctrl, 80), N = 80;
    out.push(brush(pts.map((q, i) => [q[0], q[1], 1 - i / N * .7]), mix('#8c7a62', '#7f9466', .35), { size: 1.6, thinning: .5, taperEnd: 16 }));
    const back = [], front = [];
    let t = .12;
    while (t < .99) {
      const i = Math.floor(t * N), q = pts[i], [tx, ty] = tangentAt(pts, i), a0 = Math.atan2(ty, tx);
      for (let j = 0; j < 1 + Math.floor(r() * 2); j++) {
        const s = r() < .5 ? -1 : 1, ang = a0 + s * r.range(.2, 1.3);
        const L = r.range(17, 26) * (1 - t * .3), W = L * r.range(.055, .07);
        const g = leafGeom(q, ang, L, W, r, { kind: 'linear', bend: r.range(-.08, .08), asym: .3, wobble: .01 });
        (r() < .4 ? back : front).push([g, mix(C.a, r() < .5 ? C.b : C.c, r.range(0, .8))]);
      }
      t += r.range(.024, .04);
    }
    const paint = ([g, col]) => paintLeaf(g, r, { base: col, shade: darken(col, .15), light: C.c, vein: darken(col, .3) }, { glow: false, halfOpacity: .35 });
    out.splice(out.length - 1, 0, ...back.flatMap(paint));
    out.push(...front.flatMap(paint));
    // 白いブラシ状の花：雄しべの細い線を全方向に
    if (si !== 3 || r() < .5) {
      const t0 = r.range(.55, .65), t1 = t0 + r.range(.14, .2);
      for (let k = 0; k < 80; k++) {
        const tt = r.range(t0, t1), i = Math.floor(tt * N), q = pts[i], [tx, ty] = tangentAt(pts, i);
        const L = r.range(3.5, 6.5), ang = Math.atan2(ty, tx) + (r() < .5 ? -1 : 1) * r.range(.5, 2.5);
        const e = [q[0] + Math.cos(ang) * L, q[1] + Math.sin(ang) * L];
        out.push(brush([[q[0], q[1], .5], [e[0], e[1], .3]], mix('#ffffff', '#ece6d6', r()), { size: .7, thinning: .3 }));
        out.push(shape(Array.from({ length: 8 }, (_, j) => { const u = j / 8 * 6.28; return [e[0] + Math.cos(u) * .6, e[1] + Math.sin(u) * .6]; }), '#eadb98'));
      }
    }
  }
  return out.filter(Boolean);
}

// ユーカリ：赤みのある枝から垂れ下がる、鎌形で青緑の葉
export function eucalyptus(seed = 35) {
  const r = rng(seed);
  const stems = [
    { ctrl: [[40, 14], [96, 30], [132, 80], [150, 168]], depth: .6, len: 190 },
    { ctrl: [[78, 40], [70, 90], [72, 130], [60, 176]], depth: .25, len: 140 },
  ];
  const sts = structure(r, { stems, sideRate: .7 });
  return grow(r, sts, { cols: EUC, leaf: 46, phyllo: 'alternate', kinds: ['falcate', 'lanceolate'], wr: .19, angle: [.25, .55], gap: .09, gapSide: .16, petiole: 4, petioleW: 1.3, petioleCol: '#b0697e', stemW: 2.2, wood: '#a35e6f', woodTo: .2, bend: .22, veins: 0, start: .04,
    sizeProfile: t => .8 + .2 * Math.sin(Math.PI * t) - t * .2 });
}
