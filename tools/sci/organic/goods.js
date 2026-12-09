// 身近な製品（化学物質が入っているものの例）。座標は 200×200 基準、輪郭線なし。
import { P, rng, mix, darken, lighten, V, shape, crescent, glow, brush } from './organic.js';

const poly = (...p) => p;
const rect = (x, y, w, h, r = 0) => {
  if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const k = r, pts = [];
  const corner = (cx, cy, a0) => { for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * Math.PI / 2; pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); } };
  corner(x + w - k, y + k, -Math.PI / 2); corner(x + w - k, y + h - k, 0);
  corner(x + k, y + h - k, Math.PI / 2); corner(x + k, y + k, Math.PI);
  return pts;
};
// 直線のかたい形（人工物は角を丸めない）
const hard = (pts, color) => { const p = new P.Path({ segments: pts.map(v => V(v[0], v[1])), closed: true }); if (color) p.fillColor = color; return p; };
// 左右のグラデーション（円筒の丸みを出す）
const grad = (path, stops, x0, x1, y0, y1) => { path.fillColor = { gradient: { stops: stops.map(([c, t]) => [c, t]) }, origin: V(x0, y0 ?? 100), destination: V(x1, y1 ?? 100) }; return path; };
const ell = (cx, cy, rx, ry, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

/* ---------------- レシート（感熱紙） ---------------- */
export function receipt() {
  const r = rng(7), o = [];
  const paper = '#f8f4ec', shade = '#ddd3c2', ink = '#9aa0ab', inkD = '#7a818d';
  const L = 66, R = 136, T = 24, B = 150;
  const pts = [[L, T], [R, T]];
  for (let i = 1; i <= 8; i++) pts.push([R + Math.sin(i * .8) * 1.8, T + (B - T) * i / 8]);   // 右端はわずかに波打つ
  for (let i = 0; i <= 8; i++) pts.push([R - (R - L) * i / 8, B + (i % 2 ? 5 : 0)]);          // 下端はミシン目のぎざぎざ
  for (let i = 7; i >= 1; i--) pts.push([L - Math.sin(i * .7) * 1.6, T + (B - T) * i / 8]);
  const body = shape(pts, paper, { tol: .05 });
  o.push(body, crescent(body, 2.4, shade, .5));
  for (let i = 0; i < 9; i++) {
    const y = 40 + i * 11.5 + r.range(-.8, .8);
    const w = (i === 0 ? .6 : r.range(.32, .84)) * (R - L - 16);
    const x0 = L + 8 + (i === 0 ? (R - L - 16 - w) / 2 : 0);
    const b = brush([[x0, y, .7], [x0 + w * .5, y + r.range(-.4, .4), .9], [x0 + w, y, .6]], i === 0 ? inkD : ink,
      { size: i === 0 ? 3.6 : 2.2, thinning: .4, taperStart: 3, taperEnd: 3, opacity: i === 0 ? .8 : .5 });
    if (b) o.push(b);
  }
  o.push(glow(body, .92, 3, '#fffdf8', .45));
  return o;
}

/* ---------------- 発泡スチロールの食品トレー ---------------- */
export function foamTray() {
  const o = [];
  // 角の丸い浅いトレーを斜め上から。奥行きは浅く、ふちは厚い
  const topO = (w, h, cy, k) => {   // 角丸の長方形を遠近つきで
    const pts = [];
    const corner = (cx2, cy2, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * Math.PI / 2; pts.push([cx2 + Math.cos(a) * k, cy2 + Math.sin(a) * k * .55]); } };
    corner(100 + w / 2 - k, cy - h / 2 + k * .55, -Math.PI / 2);
    corner(100 + w / 2 - k + 6, cy + h / 2 - k * .55, 0);
    corner(100 - w / 2 + k - 6, cy + h / 2 - k * .55, Math.PI / 2);
    corner(100 - w / 2 + k, cy - h / 2 + k * .55, Math.PI);
    return pts;
  };
  const outer = topO(116, 44, 86, 14);
  const depth = 15;
  const wallPts = [...outer.map(p => [p[0], p[1]]), ...outer.slice().reverse().map(p => [p[0], p[1] + depth])];
  const wall = hard(outer.map(p => [p[0], p[1] + depth]));
  grad(wall, [['#efece6', 0], ['#ddd8cd', .55], ['#cbc5b8', 1]], 40, 160);
  o.push(wall);
  // 側面（上ふちと下ふちをつなぐ帯）
  const band = hard([...outer, ...outer.slice().reverse().map(p => [p[0], p[1] + depth])]);
  grad(band, [['#eae6de', 0], ['#dbd6cb', .5], ['#c9c3b6', 1]], 40, 160); o.push(band);
  const lip = hard(outer);
  grad(lip, [['#f7f5f0', 0], ['#ece9e2', .6], ['#ded9d0', 1]], 40, 160);
  o.push(lip);
  const well = hard(topO(88, 26, 88, 10));
  grad(well, [['#e9e5dd', 0], ['#f8f7f4', .5], ['#efece5', 1]], 50, 150);
  o.push(well, crescent(well, 2.2, '#dcd7cd', .5));
  const sheen = brush([[52, 76, .7], [148, 72, .7]], '#ffffff', { size: 4, thinning: .4, taperStart: 14, taperEnd: 14, opacity: .5 });
  if (sheen) o.push(sheen);
  return o;
}

/* ---------------- 缶詰（内側のコーティング） ---------------- */
export function canLining() {
  const o = [];
  const cx = 100, rx = 31, ry = 8.5, top = 58, bot = 144, N = 28;
  const arc = (y, a0, a1) => Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / N; return [cx + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  // 胴の輪郭：左側面 → 底の手前の弧 → 右側面 → 上面の奥の弧
  const body = hard([[cx - rx, top], [cx - rx, bot], ...arc(bot, Math.PI, 0), [cx + rx, top], ...arc(top, 0, -Math.PI)]);
  grad(body, [['#f2f5f7', 0], ['#ccd2d6', .32], ['#a4aab0', .74], ['#dde2e5', 1]], cx - rx, cx + rx);
  o.push(body);
  // 底：手前の縁だけを暗くする（内側が透けて見えないように、面でふさぐ）
  const bottomBand = hard([...arc(bot - 11, Math.PI, 0), ...arc(bot, 0, Math.PI)]);
  grad(bottomBand, [['#e4e9ec', 0], ['#bfc6cb', .33], ['#969ca2', .75], ['#cfd5d9', 1]], cx - rx, cx + rx);
  o.push(bottomBand);
  const edge = hard([...arc(bot, Math.PI, 0), ...arc(bot - 3.5, 0, Math.PI)]);
  edge.fillColor = '#7f868c'; edge.opacity = .45; o.push(edge);
  // 巻き締めのリブ（上だけ。下は底の縁が兼ねる）
  const rib = hard([...arc(top + 11, Math.PI, 0), ...arc(top + 6.5, 0, Math.PI)]);
  rib.fillColor = '#8f969c'; rib.opacity = .3; o.push(rib);
  // 口：金属のふちと、内側のコーティング
  const mouth = shape(ell(cx, top, rx, ry), '#e8ecee'); o.push(mouth);
  const inside = shape(ell(cx, top + 1.4, rx - 4.5, ry - 2.2), '#d9974a');
  grad(inside, [['#eeba74', 0], ['#d0903f', .6], ['#b2752f', 1]], cx - rx, cx + rx);
  o.push(inside, crescent(inside, 1.3, '#a96e2c', .4));
  const hl = brush([[cx - 15, top + 20, .9], [cx - 15, bot - 24, .7]], '#ffffff', { size: 5, thinning: .5, taperStart: 12, taperEnd: 16, opacity: .34 });
  if (hl) o.push(hl);
  return o;
}

/* ---------------- フッ素加工のフライパン ---------------- */
export function nonstickPan() {
  const o = [];
  const outer = '#6f6b68', coat = '#3f3b39', coatL = '#5b5653', handle = '#4a4542', hl = '#8d8784';
  const cx = 86, cy = 102, rx = 56, ry = 30;
  const handleShape = hard([[cx + rx - 4, cy - 6], [184, cy - 12], [190, cy - 5], [186, cy + 3], [cx + rx - 4, cy + 7]], handle);
  o.push(handleShape, crescent(handleShape, 2.2, '#332f2d', .5));
  const rim = shape(ell(cx, cy, rx, ry), outer);
  o.push(rim, crescent(rim, 4, '#4f4b48', .5));
  const inside = shape(ell(cx, cy + 1, rx - 7, ry - 6), coat);
  o.push(inside);
  o.push(glow(inside, .82, 5, coatL, .55));
  const s = brush([[cx - 30, cy - 12, .8], [cx - 6, cy - 17, .9], [cx + 18, cy - 13, .6]], hl, { size: 5, thinning: .6, taperStart: 10, taperEnd: 14, opacity: .5 });
  if (s) o.push(s);
  return o;
}

/* ---------------- ビニールの床材 ---------------- */
export function floorVinyl() {
  const o = [];
  const base = hard([[18, 72], [182, 72], [196, 148], [4, 148]]);
  grad(base, [['#efe7dc', 0], ['#e0d5c6', .5], ['#cfc3b1', 1]], 4, 196, 72, 148);
  o.push(base);
  // 板の継ぎ目（手前ほど広がる）
  for (const t of [.22, .45, .68]) {
    const x0 = 18 + 164 * t, x1 = 4 + 192 * t;
    const b = brush([[x0, 72, .7], [x1, 148, .7]], '#b9ab96', { size: 1.8, thinning: .3, opacity: .5 });
    if (b) o.push(b);
  }
  for (const y of [96, 122]) {
    const k = (y - 72) / 76, xl = 18 - 14 * k, xr = 182 + 14 * k;
    const b = brush([[xl, y, .7], [xr, y, .7]], '#b9ab96', { size: 1.6, thinning: .2, opacity: .4 });
    if (b) o.push(b);
  }
  const sheen = brush([[40, 86, .6], [150, 82, .6]], '#ffffff', { size: 7, thinning: .6, taperStart: 20, taperEnd: 24, opacity: .35 });
  if (sheen) o.push(sheen);
  return o;
}

/* ---------------- 古い塗料（はがれかけた壁） ---------------- */
export function oldPaint() {
  const o = [];
  const wall = hard([[36, 36], [164, 36], [164, 150], [36, 150]]);
  grad(wall, [['#e7dfd0', 0], ['#d4c9b5', 1]], 36, 164);
  o.push(wall);
  // 上に塗られた色。下側がはがれて、下地が出ている
  const tear = [[36, 36], [164, 36], [164, 96]];
  for (let i = 0; i <= 8; i++) { const x = 164 - 128 * i / 8; tear.push([x, 96 + (i % 2 ? 16 : 4) + Math.sin(i * 1.7) * 5]); }
  tear.push([36, 96]);
  const paint = hard(tear);
  grad(paint, [['#b7c9d1', 0], ['#93a9b4', .55], ['#7b919d', 1]], 36, 164);
  o.push(paint);
  const edge = hard(tear.slice(2).concat([[36, 92]]));
  edge.fillColor = '#6b818d'; edge.opacity = .25; o.push(edge);
  // 落ちた破片
  for (const [x, y, r, rot] of [[56, 128, 8, .3], [98, 140, 6, -.4], [128, 126, 7, .6], [146, 142, 5, -.2]]) {
    const pts = [[-r, 0], [-r * .4, -r * .75], [r * .6, -r * .5], [r, r * .25], [0, r * .65]]
      .map(([px, py]) => [x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]);
    const f = hard(pts); f.fillColor = '#9db2bc'; o.push(f, crescent(f, 1.2, '#7b919d', .5));
  }
  return o;
}

/* ---------------- 古い水道管 ---------------- */
export function oldPipe() {
  const o = [];
  const pipe = (x0, x1, cy, r) => {
    const N = 20;
    const arcY = (x, s) => cy + s * r;
    const p = hard([[x0, cy - r], [x1, cy - r], [x1, cy + r], [x0, cy + r]]);
    grad(p, [['#dfdcd4', 0], ['#b6b1a6', .4], ['#8d887c', .8], ['#c6c2b8', 1]], 0, 0, cy - r, cy + r);
    return p;
  };
  o.push(pipe(10, 76, 100, 15));
  o.push(pipe(124, 190, 100, 15));
  const joint = hard(rect(70, 78, 60, 44, 3));
  grad(joint, [['#e4e1d9', 0], ['#bcb7ab', .4], ['#948f83', .82], ['#cdc9bf', 1]], 0, 0, 78, 122);
  o.push(joint);
  for (const x of [78, 122]) {
    const r = hard(rect(x - 4, 76, 8, 48, 2));
    grad(r, [['#d8d4cb', 0], ['#a9a498', .5], ['#c2bdb2', 1]], 0, 0, 76, 124);
    o.push(r);
  }
  // さびの染み
  for (const [x, y, w] of [[36, 108, 18], [150, 96, 14], [96, 114, 12]]) {
    const b = brush([[x, y, .8], [x + w, y + 2, .5]], '#9a6a44', { size: 5, thinning: .6, taperStart: 6, taperEnd: 10, opacity: .35 });
    if (b) o.push(b);
  }
  return o;
}

/* ---------------- 防水・撥水加工の衣類 ---------------- */
export function waterproof() {
  const o = [];
  const body = shape([[100, 34], [128, 44], [160, 62], [150, 88], [134, 80], [134, 158], [66, 158], [66, 80], [50, 88], [40, 62], [72, 44]], '#8fa9b8', { tol: .12 });
  grad(body, [['#a8c0cd', 0], ['#7e98a8', .62], ['#67828f', 1]], 40, 160);
  o.push(body, crescent(body, 3.4, '#5e7886', .35));
  // フード
  const hood = shape([[80, 36], [100, 28], [120, 36], [116, 52], [100, 58], [84, 52]], '#7e98a8', { tol: .12 });
  o.push(hood, crescent(hood, 2.4, '#5e7886', .4));
  // ファスナー
  const z = brush([[100, 58, .8], [100, 152, .8]], '#4f6672', { size: 2.4, thinning: .2, opacity: .7 });
  if (z) o.push(z);
  // はじいた水玉
  for (const [x, y, r] of [[80, 100, 5], [118, 116, 4], [92, 130, 3.4], [124, 94, 3]]) {
    const d = shape(ell(x, y, r, r * 1.05), '#e8f2f6'); d.opacity = .8; o.push(d);
    const g = shape(ell(x - r * .3, y - r * .35, r * .35, r * .35), '#ffffff'); g.opacity = .9; o.push(g);
  }
  return o;
}

/* ---------------- 耐油紙・食品の包み紙 ---------------- */
export function greasePaper() {
  const o = [];
  // 角のある紙。右下の角だけめくれている
  const sheet = hard([[34, 44], [168, 50], [162, 136], [120, 148], [38, 142]]);
  grad(sheet, [['#faf6ec', 0], ['#ece5d4', .6], ['#dcd3bd', 1]], 34, 168);
  o.push(sheet);
  const curl = hard([[120, 148], [162, 136], [138, 130]]);
  curl.fillColor = '#d3c9b1'; o.push(curl);
  // 折り目
  for (const [x0, x1] of [[66, 72], [134, 128]]) {
    const b2 = brush([[x0, 46, .7], [x1, 144, .7]], '#d9cfb8', { size: 2, thinning: .3, opacity: .55 });
    if (b2) o.push(b2);
  }
  const h = brush([[36, 90, .7], [166, 92, .7]], '#d9cfb8', { size: 1.8, thinning: .2, opacity: .45 });
  if (h) o.push(h);
  // 油のしみ
  const stain = shape(ell(104, 100, 24, 17), '#e0c486'); stain.opacity = .42; o.push(stain);
  const stain2 = shape(ell(118, 88, 11, 8), '#e0c486'); stain2.opacity = .3; o.push(stain2);
  return o;
}

/* ---------------- 化粧品・香料入りの製品 ---------------- */
export function cosmetics() {
  const o = [];
  const body = hard(rect(70, 70, 60, 92, 10));
  grad(body, [['#f6e9ec', 0], ['#e4cdd4', .45], ['#cdaeb8', .85], ['#eedde2', 1]], 70, 130);
  o.push(body);
  const neck = hard(rect(90, 54, 20, 18, 3));
  grad(neck, [['#e9d7dd', 0], ['#cfb0bb', 1]], 90, 110);
  o.push(neck);
  const pump = hard([[86, 42], [108, 42], [108, 50], [120, 50], [120, 56], [86, 56]]);
  pump.fillColor = '#b9939f'; o.push(pump);
  const label = hard(rect(78, 100, 44, 32, 2));
  label.fillColor = '#fdf8f9'; label.opacity = .9; o.push(label);
  for (const y of [110, 118, 126]) {
    const b = brush([[84, y, .7], [y === 126 ? 104 : 116, y, .7]], '#c7a7b1', { size: 2, thinning: .2, opacity: .7 });
    if (b) o.push(b);
  }
  const hl = brush([[80, 82, .9], [80, 150, .6]], '#ffffff', { size: 5, thinning: .5, taperStart: 10, taperEnd: 16, opacity: .45 });
  if (hl) o.push(hl);
  return o;
}

/* ---------------- 菓子・清涼飲料（着色料） ---------------- */
export function sweets() {
  const o = [];
  // ひねり包みのキャンディ
  const wrap = shape(ell(100, 104, 34, 26), '#f2c14e');
  grad(wrap, [['#f8d87c', 0], ['#eab83f', .55], ['#d79c2a', 1]], 66, 134);
  o.push(wrap, crescent(wrap, 3, '#c98c1f', .3));
  const twist = (dir) => {
    const x = 100 + dir * 34;
    const p = shape([[x, 96], [x + dir * 26, 82], [x + dir * 20, 104], [x + dir * 28, 126], [x, 112]], '#f2c14e', { tol: .1 });
    grad(p, [['#f6d06a', 0], ['#dca52d', 1]], x, x + dir * 28);
    return p;
  };
  o.push(twist(1), twist(-1));
  const hl = shape(ell(88, 94, 12, 7), '#ffffff'); hl.opacity = .45; o.push(hl);
  return o;
}

/* ---------------- 食品の包装・ラップ ---------------- */
export function foodWrap() {
  const o = [];
  // 透明フィルムで包んだトレー
  const tray = hard([[46, 110], [154, 110], [146, 142], [54, 142]]);
  grad(tray, [['#efece6', 0], ['#d9d4c9', 1]], 46, 154);
  o.push(tray);
  const film = shape([[42, 64], [100, 52], [158, 66], [162, 112], [38, 112]], '#dceaf0', { tol: .12 });
  film.opacity = .78;
  grad(film, [['#eaf4f8', 0], ['#cbe0e8', .6], ['#b5d0da', 1]], 38, 162);
  o.push(film);
  // フィルムのしわ
  for (const [x0, x1] of [[62, 74], [96, 104], [128, 138]]) {
    const b = brush([[x0, 68, .7], [x1, 108, .5]], '#ffffff', { size: 3.4, thinning: .6, taperStart: 8, taperEnd: 14, opacity: .6 });
    if (b) o.push(b);
  }
  return o;
}

/* ---------------- 緩衝材（気泡の入ったシート） ---------------- */
export function cushioning() {
  const o = [];
  const sheet = hard([[26, 54], [174, 48], [178, 146], [30, 152]]);
  grad(sheet, [['#eef3f5', 0], ['#dde6ea', .6], ['#cad7dd', 1]], 26, 178);
  sheet.opacity = .95; o.push(sheet);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    const x = 42 + c * 24 + (r % 2 ? 10 : 0), y = 68 + r * 22;
    if (x > 166) continue;
    const bub = shape(ell(x, y, 9, 8.6), '#ffffff'); bub.opacity = .8; o.push(bub);
    o.push(crescent(bub, 2, '#b6c8d1', .45));
    const g = shape(ell(x - 3, y - 3, 3, 2.6), '#ffffff'); g.opacity = .95; o.push(g);
  }
  return o;
}

/* ---------------- 使い捨てカップのふた ---------------- */
export function cupLid() {
  const o = [];
  const cx = 100;
  // カップ（下すぼまり）
  const cup = hard([[66, 92], [134, 92], [124, 158], [76, 158]]);
  grad(cup, [['#f4f2ee', 0], ['#e1ddd4', .5], ['#cbc6ba', 1]], 66, 134);
  o.push(cup);
  // ふた（ドーム）
  const dome = shape([[62, 92], [66, 74], [80, 64], [100, 60], [120, 64], [134, 74], [138, 92]], '#e9ece f'.replace(' ', ''), { tol: .1 });
  grad(dome, [['#f3f6f8', 0], ['#dde3e7', .55], ['#c4ccd2', 1]], 62, 138);
  o.push(dome);
  const rim = hard([[60, 92], [140, 92], [140, 100], [60, 100]]);
  grad(rim, [['#eef1f3', 0], ['#d2d8dd', .5], ['#bcc3c9', 1]], 60, 140);
  o.push(rim);
  // 飲み口
  const hole = shape(ell(118, 74, 7, 4.6), '#9aa3aa'); hole.opacity = .75; o.push(hole);
  const hl = brush([[78, 78, .8], [92, 68, .6]], '#ffffff', { size: 5, thinning: .6, taperStart: 6, taperEnd: 10, opacity: .6 });
  if (hl) o.push(hl);
  return o;
}

/* ---------------- 漬物（たくあん） ---------------- */
export function pickles() {
  const o = [];
  const dish = shape(ell(100, 120, 56, 22), '#e8e4dc');
  grad(dish, [['#f4f1ea', 0], ['#ddd8ce', .6], ['#c9c3b6', 1]], 44, 156);
  o.push(dish);
  const well = shape(ell(100, 116, 46, 16), '#f6f3ed'); o.push(well);
  // 黄色い輪切りを少しずつ重ねて並べる（卵に見えないよう、薄く・多く）
  for (const [x, y, r] of [[72, 112, 15], [86, 109, 15], [100, 107, 15], [114, 109, 15], [128, 112, 15]]) {
    const s2 = shape(ell(x, y, r, r * .42), '#edc24e');
    grad(s2, [['#f7db7c', 0], ['#e8bb43', .55], ['#cf9e2c', 1]], x - r, x + r);
    o.push(s2, crescent(s2, 1.6, '#c8942a', .35));
    const rim = shape(ell(x, y, r * .82, r * .3), '#f6dd87'); rim.opacity = .5; o.push(rim);
  }
  return o;
}

/* ---------------- 土やほこり ---------------- */
export function soilDust() {
  const o = [];
  const mound = shape([[24, 140], [48, 116], [74, 126], [100, 104], [128, 120], [152, 112], [176, 140]], '#c9b89c', { tol: .15 });
  grad(mound, [['#d9c9ae', 0], ['#c2ae8e', .6], ['#a89473', 1]], 24, 176);
  o.push(mound, crescent(mound, 3, '#9b8767', .3));
  const ground = hard([[14, 140], [186, 140], [186, 152], [14, 152]]);
  grad(ground, [['#c2b193', 0], ['#a89473', 1]], 14, 186); o.push(ground);
  // 舞い上がるほこり
  for (const [x, y, r, op] of [[62, 86, 5, .5], [92, 70, 3.4, .42], [120, 84, 4.2, .46], [142, 68, 2.8, .36], [76, 102, 3, .4]]) {
    const d = shape(ell(x, y, r, r * .9), '#c9b89c'); d.opacity = op; o.push(d);
  }
  return o;
}

/* ---------------- 飲み水（蛇口とコップ） ---------------- */
export function tapWater() {
  const o = [];
  const pipe = hard([[40, 36], [56, 36], [56, 70], [104, 70], [104, 86], [40, 86]]);
  grad(pipe, [['#e4e8ea', 0], ['#bfc6ca', .5], ['#9aa2a8', 1]], 40, 104);
  o.push(pipe);
  const spout = hard([[96, 82], [112, 82], [110, 100], [98, 100]]);
  grad(spout, [['#dde2e5', 0], ['#a8b0b6', 1]], 96, 112); o.push(spout);
  // 水の流れ
  const flow = hard([[100, 100], [108, 100], [110, 128], [98, 128]]);
  grad(flow, [['#dff0f7', 0], ['#a8d6e8', .6], ['#86c2d8', 1]], 98, 110);
  flow.opacity = .85; o.push(flow);
  // コップ
  const glass = hard([[76, 124], [132, 124], [124, 166], [84, 166]]);
  grad(glass, [['#eef6f9', 0], ['#d4e7ef', .55], ['#bcd9e4', 1]], 76, 132);
  glass.opacity = .9; o.push(glass);
  const water = hard([[80, 140], [128, 140], [123, 164], [85, 164]]);
  grad(water, [['#cfe9f3', 0], ['#a2d2e4', .6], ['#8cc4da', 1]], 80, 128);
  o.push(water);
  const hl = brush([[86, 132, .8], [88, 160, .5]], '#ffffff', { size: 4, thinning: .6, taperStart: 6, taperEnd: 12, opacity: .55 });
  if (hl) o.push(hl);
  return o;
}

/* ---------------- カップ麺などの容器 ---------------- */
export function instantNoodle() {
  const o = [];
  const cup = hard([[62, 62], [138, 62], [126, 156], [74, 156]]);
  grad(cup, [['#f5f2ec', 0], ['#e4dfd4', .5], ['#cdc7b8', 1]], 62, 138);
  o.push(cup);
  const band = hard([[66, 92], [134, 92], [130, 122], [70, 122]]);
  grad(band, [['#e8b9a0', 0], ['#d79475', .6], ['#bd7656', 1]], 66, 134);
  band.opacity = .9; o.push(band);
  // ふち
  const rim = shape(ell(100, 62, 38, 9), '#eeeae2');
  grad(rim, [['#f6f3ed', 0], ['#ddd7cb', 1]], 62, 138);
  o.push(rim);
  // めくれたふた
  const lid = shape([[70, 60], [100, 50], [136, 56], [128, 40], [92, 34], [66, 48]], '#e7e2d6', { tol: .12 });
  grad(lid, [['#f2eee5', 0], ['#d9d3c5', 1]], 66, 136);
  o.push(lid, crescent(lid, 2.4, '#c3bcab', .35));
  return o;
}

/* ---------------- 絵付けの食器（一部の輸入品） ---------------- */
export function paintedPlate() {
  const o = [];
  const plate = shape(ell(100, 104, 62, 44), '#f2efe8');
  grad(plate, [['#faf8f3', 0], ['#e9e5db', .6], ['#d3cec1', 1]], 38, 162);
  o.push(plate, crescent(plate, 4, '#c0bbad', .3));
  const well = shape(ell(100, 102, 44, 30), '#fbfaf6'); o.push(well);
  // 絵付け（ふちの模様）
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const x = 100 + Math.cos(a) * 52, y = 104 + Math.sin(a) * 37;
    const d = shape(ell(x, y, 4.6, 3.4), '#b06a5c'); d.opacity = .85; o.push(d);
  }
  const ring = shape(ell(100, 102, 30, 20), '#c98f7f'); ring.opacity = .0; o.push(ring);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + .3;
    const x = 100 + Math.cos(a) * 24, y = 102 + Math.sin(a) * 16;
    const petal = shape(ell(x, y, 7, 5), '#cf8d7c'); petal.opacity = .7; o.push(petal);
  }
  const c = shape(ell(100, 102, 6, 4.4), '#b06a5c'); c.opacity = .85; o.push(c);
  return o;
}

/* ---------------- かたい透明なプラスチック容器 ---------------- */
export function polyBottle() {
  const o = [];
  const body = hard([[72, 72], [128, 72], [132, 150], [68, 150]]);
  grad(body, [['#e8f2f6', 0], ['#cbe2ea', .5], ['#aacedb', .85], ['#dff0f5', 1]], 68, 132);
  body.opacity = .92; o.push(body);
  const shoulder = shape([[72, 72], [78, 56], [92, 48], [108, 48], [122, 56], [128, 72]], '#cfe6ee', { tol: .1 });
  grad(shoulder, [['#e4f1f6', 0], ['#bcdae5', 1]], 72, 128);
  o.push(shoulder);
  const neck = hard(rect(90, 36, 20, 14, 2));
  grad(neck, [['#dcebf1', 0], ['#b2d2de', 1]], 90, 110); o.push(neck);
  const cap = hard(rect(86, 24, 28, 14, 3));
  grad(cap, [['#9fb7c2', 0], ['#7d9aa7', .6], ['#6a8793', 1]], 86, 114); o.push(cap);
  const hl = brush([[82, 80, .9], [82, 142, .6]], '#ffffff', { size: 6, thinning: .5, taperStart: 10, taperEnd: 16, opacity: .55 });
  if (hl) o.push(hl);
  const hl2 = brush([[120, 86, .7], [122, 136, .4]], '#ffffff', { size: 3, thinning: .5, taperStart: 8, taperEnd: 12, opacity: .35 });
  if (hl2) o.push(hl2);
  return o;
}
