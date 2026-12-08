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

// ローズマリー：木質の茎、裏が白っぽい針状の葉が密に、淡い青の小花
export function rosemary(seed = 33) {
  const r = rng(seed);
  const sts = structure(r, { n: 4, spread: .9, len: 160, base: [100, 192], sideRate: .5, bow: .7 });
  return grow(r, sts, { cols: DARK, leaf: 17, phyllo: 'dense', kinds: ['needle'], wr: .1, angle: [.45, .85], gap: .042, gapSide: .06, petiole: 0, underside: '#d3e3d8', stemW: 2.3, wood: '#8a6c58', woodTo: .65, bend: .15,
    sizeProfile: t => .75 + .25 * Math.sin(Math.PI * t) - t * .3,
    tip: (p, a, st, r) => { const o = []; for (let k = 0; k < (st.side ? 1 : 3); k++) { const tt = r.range(.55, .85), i = Math.floor(tt * (st.pts.length - 1)), q = st.pts[i]; const s = r() < .5 ? -1 : 1; const [tx, ty] = tangentAt(st.pts, i); o.push(...flower5([q[0] - ty * 5 * s, q[1] + tx * 5 * s], r.range(2.6, 3.4), r, ['#a9bde9', '#7f97cf', '#e8eefb'])); } return o; } });
}

// ティーツリー：細い線形の葉が密につく枝と、白いブラシ状の花穂
export function teaTree(seed = 34) {
  const r = rng(seed);
  const sts = structure(r, { n: 4, spread: .95, len: 158, base: [100, 192], sideRate: .6, bow: .7 });
  return grow(r, sts, { cols: TEA, leaf: 12.5, phyllo: 'dense', kinds: ['linear'], wr: .085, angle: [.35, .75], gap: .068, gapSide: .07, petiole: 0, stemW: 1.9, wood: '#8c7a62', woodTo: .5, end: .97,
    sizeProfile: t => .8 + .2 * Math.sin(Math.PI * t) - t * .25,
    tip: (p, a, st, r) => {
      if (st.side && r() < .5) return [];
      // ブラシ状の花：枝先の少し下に、白い雄しべの短い線をぐるりと
      const o = [], N = st.pts.length - 1, t0 = .66, t1 = .82;
      for (let k = 0; k < 70; k++) {
        const tt = r.range(t0, t1), i = Math.floor(tt * N), q = st.pts[i], [tx, ty] = tangentAt(st.pts, i);
        const L = r.range(3.5, 6.5), ang = Math.atan2(ty, tx) + (r() < .5 ? -1 : 1) * r.range(.5, 2.4);
        const e = [q[0] + Math.cos(ang) * L, q[1] + Math.sin(ang) * L];
        const col = mix('#ffffff', '#ece6d6', r());
        o.push(brush([[q[0], q[1], .5], [e[0], e[1], .3]], col, { size: .7, thinning: .3 }));
        o.push(shape(Array.from({ length: 8 }, (_, j) => { const t = j / 8 * 6.28; return [e[0] + Math.cos(t) * .6, e[1] + Math.sin(t) * .6]; }), '#efe3a8'));
      }
      return o;
    } });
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
