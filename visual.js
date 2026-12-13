/* VISUAL SCIENCE：論文ごとの図解。data/visual.json の構造化データを、決められた部品だけで描く。
   v2：「一番面白い発見」を大きなイラストで先頭に → 実験のしくみ → もう一歩深く。
   データは毎朝の更新で論文の要旨（Abstract）から作る。論文に無い数字・順位・仕組みは入れない決まり。 */
(() => {
  const VS = window.VisualScience = window.VisualScience || {};
  if (VS.colorAssets === undefined) VS.colorAssets = true;   // 本番はカラー版（本人のパレットに寄せた配色）を使う
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const IL = () => window.Illus;
  // 色は意味で選ぶ（天然＝緑・合成＝赤のような安全性を連想させる色分けはしない）
  const TINT = { teal:"#2f9c8f", blue:"#3a7fd0", violet:"#8a5cc8", amber:"#d08a2a", rose:"#c8487a", coral:"#d8664a", olive:"#7a9a3a", brown:"#8a5a3e", slate:"#8a88a0", sea:"#3a86c0" };
  const tint = t => TINT[t] || (/^#[0-9a-f]{6}$/i.test(t || "") ? t : TINT.violet);
  // 科学イラスト素材（data/sci_assets.json）。プロのイラスト（Servier Medical Art など）を基本の素材にし、
  // 強調・引き出し線・拡大図・数値などはコードで重ねる。素材が無いもの（精油の植物など）は illus.js のイラストを使う。
  let REG = { byId: {}, byOld: {} }, USED = null;
  const setAssets = d => { REG = { byId: {}, byOld: {} }; ((d && d.assets) || []).forEach(a => { REG.byId[a.id] = a; if (a.replaces && !REG.byOld[a.replaces]) REG.byOld[a.replaces] = a; }); };
  const asset = n => (VS.useAssets === false ? null : (REG.byId[n] || REG.byOld[n] || null));
  const one = (n, t, codeOnly) => {
    const a = codeOnly ? null : asset(n);
    if (a) { if (USED) USED.add(a.id); const src = VS.colorAssets ? a.file.replace("assets/sci/", "assets/sci-c/") : a.file;   // カラー版（パレットに寄せた配色）
      return `<img class="vz-art sci" src="${esc(src)}" alt="${esc(a.name)}" loading="lazy" decoding="async" style="aspect-ratio:${a.ratio}">`; }
    const L = IL(); return L ? L.ART(n, t ? tint(t) : undefined) : "";
  };
  const art = (names, t, cls = "") => {
    const list = (Array.isArray(names) ? names : [names]).filter(Boolean);
    if (!list.length) return "";
    // 並べる絵の画風をそろえる：素材が無いものが混ざるなら、全部コード描画にする（旧名でコード描画があるものだけ）
    const L = IL(), sl = list.slice(0, 3);
    const mixed = sl.length > 1 && sl.some(n => !asset(n)) && sl.every(n => !asset(n) || (L && L.names.includes(n)));
    return `<div class="vz-arts n${Math.min(sl.length, 3)} ${cls}">${sl.map(n => one(n, t, mixed)).join("")}</div>`;
  };
  const soft = (t, k = .86) => IL() ? IL().lt(tint(t), k) : "#f4f2fa";

  const EVI = {
    "試験管": "細胞・試験管の中での研究", "動物": "動物での研究", "人": "人を対象にした研究",
    "まとめ": "複数の研究をまとめた論文", "測定": "測定した研究",
  };
  const KIND = { seiyu: "エッセンシャルオイル", yugai: "化学物質" };

  /* ---------- メイン：一番面白い発見 ---------- */
  // pair：左右2つを並べる（変化なら矢印、比較なら区切り線）
  const pair = h => {
    const its = (h.items || []).slice(0, 2);
    if (its.length < 2) return "";
    const col = (it, i) => `
      <div class="vz-col" style="--t:${tint(it.tint)};--s:${soft(it.tint)}">
        ${art(it.art, it.artTint === false ? null : it.tint, "big")}
        <div class="vz-label">${esc(it.label)}</div>
        ${it.sub ? `<div class="vz-sub">${esc(it.sub)}</div>` : ""}
        ${it.value ? `<div class="vz-value ${it.muted ? "muted" : ""} ${String(it.value).length > 4 ? "long" : ""}">${esc(it.value)}</div>` : ""}
        ${it.valueNote ? `<div class="vz-vnote">${esc(it.valueNote)}</div>` : ""}
        ${it.winner ? `<div class="vz-win">${art(it.winner.art, it.winner.tint || null, "mid")}<div class="vz-win-name ${String(it.winner.name).length > 5 ? "long" : ""}">${esc(it.winner.name)}</div>${it.winner.note ? `<div class="vz-win-note">${esc(it.winner.note)}</div>` : ""}</div>` : ""}
      </div>`;
    const mid = h.layout === "change"
      ? `<div class="vz-mid arrow" aria-hidden="true"><svg viewBox="0 0 40 24"><path d="M2 12h30M24 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`
      : `<div class="vz-mid line" aria-hidden="true"></div>`;
    return `<div class="vz-stage pair ${h.layout === "change" ? "change" : "compare"} ${h.style === "open" ? "open" : ""}" style="--a:${soft(its[0].tint, .9)};--b:${soft(its[1].tint, .9)}">${col(its[0], 0)}${mid}${col(its[1], 1)}</div>`;
  };

  // bars：実際の数値だけで描く棒グラフ。
  //  ・正の値は右へ、負の値はゼロの線から左へ（マイナスがあるときは中央にゼロ線）
  //  ・value に [下, 上] を入れると幅（範囲）として描く
  //  ・ref で基準線を引ける。異なる単位・評価項目は1つのグラフに混ぜない（作る側の決まり）
  const bars = b => {
    const val = x => Array.isArray(x.value) ? x.value.map(Number) : [Math.min(0, +x.value), Math.max(0, +x.value)];
    const items = (b.items || []).filter(x => (Array.isArray(x.value) ? x.value.every(v => isFinite(+v)) : isFinite(+x.value)));
    if (items.length < 2) return "";
    const lo = Math.min(0, ...items.map(x => val(x)[0])), hi = Math.max(0, ...items.map(x => val(x)[1]), b.ref ? +b.ref.value : 0);
    const span = (hi - lo) || 1, P = v => ((v - lo) / span) * 100, zero = P(0);
    const hasNeg = lo < 0;
    return `<div class="vz-bars ${hasNeg ? "div" : ""}">
      ${b.title ? `<div class="vz-btitle">${esc(b.title)}${b.unit ? `<small>${esc(b.unit)}</small>` : ""}</div>` : ""}
      <div class="vz-bgrid">${items.map(x => {
        const ctl = x.role === "control", [v0, v1] = val(x), rng = Array.isArray(x.value);
        const left = P(rng ? v0 : Math.min(v0, v1)), width = Math.max(1.6, P(rng ? v1 : Math.max(v0, v1)) - left);
        return `<div class="vz-brow ${x.role || ""} ${!rng && +x.value < 0 ? "neg" : ""} ${rng ? "rng" : ""}" style="--t:${ctl ? TINT.slate : tint(x.tint || b.tint)}">
          <div class="vz-blabel">${x.art ? art(x.art, ctl ? "slate" : (x.tint || b.tint), "tiny") : ""}<span>${esc(x.label)}</span></div>
          <div class="vz-btrack">${hasNeg ? `<em style="left:${zero}%"></em>` : ""}<i style="left:${left}%;width:${width}%"></i>${b.ref ? `<b style="left:${P(+b.ref.value)}%"></b>` : ""}</div>
          <div class="vz-bval">${esc(x.display ?? (rng ? x.value.join("〜") : x.value))}</div>
        </div>`; }).join("")}</div>
      ${hasNeg && b.axis ? `<div class="vz-baxis"><span>← ${esc(b.axis[0])}</span><span>${esc(b.axis[1])} →</span></div>` : ""}
      ${b.ref ? `<div class="vz-bref"><span></span>${esc(b.ref.label)}</div>` : ""}
      ${b.note ? `<p class="vz-note">${esc(b.note)}</p>` : ""}
    </div>`;
  };

  /* ---------- 引き出し線つきの図（scene / cellmap / bodymap 共通） ----------
     左に大きなイラスト、右に短い見出し。点から見出しへ細い引き出し線を引く（科学図鑑の注釈の形）。
     ・位置は素材の anchors（部位名）か x,y（%）。
     ・status:"proposed"（論文が考えている可能性）は点線。
     ・zoom:{art,label} を付けた点は、右下に円形の拡大図を出し、点から線で結ぶ。
     細かい説明（値・注記）は図の下の番号つきリストに置く。 */
  const FW = 56;                       // 図の幅（全体を 100 としたとき）
  const ratioOf = n => { const a = asset(n); return a ? a.ratio : 1; };
  const callout = (figArt, figTint, pts, opt = {}) => {
    const r = Math.max(.45, Math.min(2.4, opt.ratio || ratioOf(figArt)));
    const n = pts.length, zp = pts.find(p => p.zoom), ZD = 34;
    const figH = FW / r;
    const H = Math.max(figH, n * 15 + (zp ? ZD + 6 : 0), 40);
    const top = (H - figH) / 2;
    const P = pts.map((p, i) => ({ ...p, i, X: p.X * FW / 100, Y: top + p.Y / 100 * figH }));
    // 見出しの縦位置：点の高さの順に並べ、重ならないように詰める
    const avail = H - (zp ? ZD + 6 : 0), gap = Math.min(15, avail / Math.max(n, 1));
    const ord = [...P].sort((a, b) => a.Y - b.Y);
    let y = -Infinity; ord.forEach(p => { p.LY = Math.max(p.Y, y + gap, gap / 2); y = p.LY; });
    const over = y - (avail - gap / 2); if (over > 0) ord.forEach(p => { p.LY -= over; });
    ord.forEach((p, k) => { if (k && p.LY < ord[k - 1].LY + gap) p.LY = ord[k - 1].LY + gap; });
    const pct = v => (v / H * 100).toFixed(2);
    const LX = 61;
    const lines = P.map(p => `<path d="M${p.X.toFixed(1)} ${p.Y.toFixed(1)} L${(FW + 2).toFixed(1)} ${p.LY.toFixed(1)} L${LX - 1} ${p.LY.toFixed(1)}" class="${p.status === "proposed" ? "maybe" : ""}" style="--t:${p._c}"/>`).join("");
    let zoom = "";
    if (zp) {
      const zp2 = P.find(p => p.zoom), cx = 100 - ZD / 2 - 1, cy = H - ZD / 2 - 1;
      zoom = `<div class="vz-zoom" style="left:${100 - ZD - 1}%;top:${pct(H - ZD - 1)}%;width:${ZD}%;--t:${zp2._c}">${one(zp2.zoom.art)}</div>
        ${zp2.zoom.label ? `<div class="vz-zlabel" style="left:${100 - ZD - 1}%;width:${ZD}%;top:${pct(H)}%">${esc(zp2.zoom.label)}</div>` : ""}`;
      zoom += `<svg class="vz-cl zl" viewBox="0 0 100 ${H.toFixed(1)}" preserveAspectRatio="none" aria-hidden="true"><path d="M${zp2.X.toFixed(1)} ${zp2.Y.toFixed(1)} L${cx - ZD / 2 * .72} ${cy - ZD / 2 * .7}" style="--t:${zp2._c}"/></svg>`;
    }
    const cap = opt.caption ? `<p class="vz-figcap"><span>${esc(opt.caption)}</span></p>` : "";
    return `${cap}<div class="vz-call ${zp && zp.zoom.label ? "zl-pad" : ""}" style="aspect-ratio:100/${H.toFixed(1)}">
      <div class="vz-cfig2" style="top:${pct(top)}%;width:${FW}%">${opt.figHTML || art(figArt, figTint, "fig")}${opt.figExtra || ""}</div>
      <svg class="vz-cl" viewBox="0 0 100 ${H.toFixed(1)}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      ${zoom}
      ${P.map(p => `<span class="vz-bdot sm ${p.status === "proposed" ? "maybe" : ""}" style="left:${p.X.toFixed(2)}%;top:${pct(p.Y)}%;--t:${p._c}">${p.i + 1}</span>`).join("")}
      ${P.map(p => `<div class="vz-clab ${p.status === "proposed" ? "maybe" : ""}" style="left:${LX}%;top:${pct(p.LY)}%;--t:${p._c}">${p.thumb ? `<span class="th">${one(p.thumb)}</span>` : ""}<b>${esc(p.label)}</b></div>`).join("")}
    </div>`;
  };
  const listOf = (pts, colorOf) => `<ol class="vz-blist">${pts.map((p, i) => `<li class="${p.status === "proposed" ? "maybe" : ""}" style="--t:${colorOf(p)}"><span class="n">${i + 1}</span><div><b>${esc(p.label)}</b>${p.at === "whole" ? `<small class="w">全身の指標</small>` : ""}${p.value ? `<em>${esc(p.value)}</em>` : ""}${p.note ? `<small>${esc(p.note)}</small>` : ""}</div></li>`).join("")}</ol>`;
  const legend = pts => pts.some(p => p.status === "proposed") ? `<div class="vz-legend"><span class="ok"><i></i>実験で観察された</span><span class="maybe"><i></i>論文が考えている可能性</span></div>` : "";

  // bodymap：人体のシルエットに、測った場所を引き出し線で示す。臓器の素材があれば見出しに小さく添える
  // 人体シルエット（illus.js の body / child / pregnant）上の位置（%）
  const BODY = { brain: [50, 8.5], head: [50, 12.5], eye: [46.5, 12], mouth: [50, 17], neck: [50, 22], chest: [50, 31], lung: [45, 32], heart: [53.5, 33], liver: [44.5, 40], stomach: [55.5, 40], kidney: [46.5, 43.5], gut: [50, 49.5], waist: [50, 47], abdomen: [50, 47], uterus: [50, 50.5], hip: [50, 53.5], arm: [65.5, 34], hand: [68, 54], skin: [35, 38], blood: [36, 35], leg: [54.5, 78], bone: [45.5, 80], whole: [50, 50] };
  // 子どもの全身（illus.js の childBody / child）：頭が大きく、首から下は縦に縮めてある
  const CHILD = (() => { const o = {}; for (const [k, [x, y]] of Object.entries(BODY)) { const Y = y / 100 * 120; o[k] = [x, (113 - (113 - Y) * .86) / 1.2]; } Object.assign(o, { brain: [50, 11], head: [50, 18], eye: [46, 18], mouth: [50, 24] }); return o; })();
  const ORGAN = { brain: "brain", eye: "eye", mouth: "mouth", lung: "lung", heart: "heart", liver: "liver", stomach: "stomach", kidney: "kidney", gut: "intestine", skin: "skin-layers", blood: "rbc", hand: "hand" };
  const bodymap = m => {
    const pts = (m.points || []).slice(0, 6);
    const c = p => tint(p.tint || m.tint || "rose");
    let w = 0;
    // 人体の土台は全身の形に統一（子どもは子どもの全身）。点の位置はその形に合わせた表から
    const isChild = /child|baby/.test(m.art || ""), POS = isChild ? CHILD : BODY, fig = isChild ? "childBody" : "body";
    const P = pts.map(p => { const [x, y] = p.at === "whole" ? [50, 30 + (w++) * 8] : (POS[p.at] || POS.whole); return { ...p, X: x, Y: y, _c: c(p), thumb: ORGAN[p.at] && asset(ORGAN[p.at]) ? ORGAN[p.at] : null }; });
    // 近すぎる番号の点（例：肝臓と腎臓）は、重なる分だけ互いに少し離す（重ならない点は動かさない）
    const MIN = 11;
    for (let it = 0; it < 30; it++) {
      let moved = false;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j]; let dx = b.X - a.X, dy = b.Y - a.Y, d = Math.hypot(dx, dy);
        if (d >= MIN) continue;
        if (d < .01) { dx = 0; dy = 1; d = 1; }
        const s = (MIN - d) / 2 / d; a.X -= dx * s; a.Y -= dy * s; b.X += dx * s; b.Y += dy * s; moved = true;
      }
      if (!moved) break;
    }
    const whole = pts.some(p => p.at === "whole") ? `<span class="vz-bwhole"></span>` : "";
    return `<div class="vz-body2">${callout(fig, m.tint || "slate", P, { ratio: 1, figExtra: whole, caption: m.caption })}${listOf(pts, c)}</div>`;
  };

  // cellmap：細胞のどこで何が観察されたか（observed=実線、proposed=点線）
  const CELLPOS = { membrane: [10, 50], nucleus: [52, 50], dna: [52, 50], mitochondria: [33, 33], cytoplasm: [70, 70], surface: [86, 30], protein: [72, 34], outside: [96, 92] };
  const anchorOf = (figArt, at, fallback) => { const a = asset(figArt); return (a && a.anchors && a.anchors[at]) || fallback; };
  const CELLTHUMB = { nucleus: "nucleus", dna: "dna", mitochondria: "mitochondria", membrane: "membrane", protein: "protein" };
  const CELLGEN = { cell: "細胞のイメージ（一般的な形）", cancerCell: "がん細胞のイメージ", immuneCell: "免疫の細胞のイメージ" };
  const cellmap = m => {
    const pts = (m.points || []).slice(0, 5), fa = m.art || "cell";
    const c = p => tint(p.tint || "blue");
    const P = pts.map(p => { const [x, y] = anchorOf(fa, p.at, CELLPOS[p.at] || CELLPOS.cytoplasm); return { ...p, X: x, Y: y, _c: c(p), thumb: CELLTHUMB[p.at] && asset(CELLTHUMB[p.at]) ? CELLTHUMB[p.at] : null }; });
    const add = P.filter(p => (p.at === "mitochondria" || p.at === "protein") && asset(p.at)).map(p => {
      const a = asset(p.at), src = VS.colorAssets ? a.file.replace("assets/sci/", "assets/sci-c/") : a.file, w = p.at === "mitochondria" ? 22 : 14;
      return `<img class="vz-ov" src="${esc(src)}" alt="" style="left:${p.X - w / 2}%;top:${p.Y}%;width:${w}%;transform:translateY(-50%)">`; }).join("");
    return `<div class="vz-cellmap2">${callout(fa, m.tint || null, P, { figExtra: add, caption: m.caption || CELLGEN[fa] })}${listOf(pts, c)}${legend(pts)}</div>`;
  };
  // pathway：遺伝子の発現・経路の変化。↑↓は論文に向きが書かれているときだけ
  const pathway = m => `<div class="vz-path">
      ${m.title ? `<div class="vz-btitle">${esc(m.title)}</div>` : ""}
      ${m.art ? art(m.art, m.tint || null, "small left") : ""}
      <div class="vz-chips">${(m.items || []).map(x => `<span class="vz-chip ${x.status === "proposed" ? "maybe" : ""} ${x.change || ""}">${x.change === "up" ? "<i>↑</i>" : x.change === "down" ? "<i>↓</i>" : x.change === "changed" ? "<i>↕</i>" : ""}${esc(x.name)}</span>`).join("")}</div>
      ${m.note ? `<p class="vz-note">${esc(m.note)}</p>` : ""}
    </div>`;

  // conditions：条件ごとの結果（濃さ・時間など）。何を測ったかを必ず添える
  const conditions = c => `<div class="vz-cond">
      ${c.title ? `<div class="vz-btitle">${esc(c.title)}${c.measure ? `<small>${esc(c.measure)}</small>` : ""}</div>` : ""}
      <div class="vz-crow">${(c.items || []).map(x => `<div class="vz-citem" style="--t:${tint(x.tint || c.tint || "blue")}">${x.art ? art(x.art, x.tint || null, "small") : ""}<small>${esc(x.condition)}</small><b>${esc(x.value)}</b>${x.label ? `<span>${esc(x.label)}</span>` : ""}</div>`).join("")}</div>
      ${c.note ? `<p class="vz-note">${esc(c.note)}</p>` : ""}
    </div>`;

  // scene：大きな1枚のイラストに、観察されたことを引き出し線で書き添える
  //  位置は points の at（素材の anchors の部位名）か x,y（%）
  const scene = s => {
    const pts = (s.points || []).slice(0, 6);
    const c = p => tint(p.tint || s.tint || "rose");
    const P = pts.map(p => { const [x, y] = p.at ? anchorOf(s.art, p.at, [p.x ?? 50, p.y ?? 50]) : [p.x ?? 50, p.y ?? 50]; return { ...p, X: x, Y: y, _c: c(p) }; });
    return `<div class="vz-scene2">${callout(s.art, s.tint || null, P, { caption: s.caption })}${listOf(pts, c)}${legend(pts)}</div>`;
  };

  // bignum：文字主体。1つの数をとても大きく（箱なし）
  const bignum = n => `<div class="vz-big" style="--t:${tint(n.tint || "violet")}">
      ${n.art ? art(n.art, n.tint || null, "mid") : ""}
      <div><b>${esc(n.value)}</b><span>${esc(n.label)}</span>${n.context ? `<small>${esc(n.context)}</small>` : ""}</div>
    </div>`;

  // ranking：数値が無く、順番だけ分かるときの並び（棒の長さは使わない）
  const ranking = r => `<div class="vz-rank">
      ${r.title ? `<div class="vz-btitle">${esc(r.title)}</div>` : ""}
      <div class="vz-rank-row">${(r.items || []).map((x, i) => `${i ? `<span class="vz-gt" aria-label="より強い">＞</span>` : ""}
        <div class="vz-rk ${i === 0 ? "first" : ""}" style="--t:${tint(x.tint)}">${art(x.art, null, i === 0 ? "mid" : "small")}<b>${esc(x.label)}</b></div>`).join("")}</div>
      ${r.note ? `<p class="vz-note">${esc(r.note)}</p>` : ""}
    </div>`;

  // route：体に入る道すじ。confirmed:false の矢印は点線＋「この研究では未確認」
  const route = r => `<div class="vz-route">
      ${r.title ? `<div class="vz-btitle">${esc(r.title)}</div>` : ""}
      <div class="vz-route-row">${(r.steps || []).map((s, i) => `${i ? `<div class="vz-rarr ${s.confirmed === false ? "dash" : ""}"><svg viewBox="0 0 40 16"><path d="M2 8h30M26 2l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" ${s.confirmed === false ? 'stroke-dasharray="4 4"' : ""}/></svg></div>` : ""}
        <div class="vz-rstep ${s.confirmed === false ? "unk" : ""}">${art(s.art, s.tint || null, "small")}<span>${esc(s.label)}</span>${s.value ? `<b>${esc(s.value)}</b>` : ""}</div>`).join("")}</div>
      ${r.stop ? `<p class="vz-note">${esc(r.stop)}</p>` : ""}
    </div>`;

  // cohort：人の研究。集団を並べる。関連の研究は矢印ではなく「＝」に近い線で結ぶ
  const cohort = c => `<div class="vz-stage cohort">
      <div class="vz-groups">${(c.groups || []).map((g, i) => `${i ? `<div class="vz-gvs">${c.relation === "association" ? "関連を比較" : "くらべた"}</div>` : ""}
        <div class="vz-group" style="--t:${tint(g.tint)};--s:${soft(g.tint)}">${art(g.art || "people", g.tint, "big")}<div class="vz-label">${esc(g.label)}</div>${g.n ? `<div class="vz-gn">${esc(g.n)}</div>` : ""}${g.text ? `<div class="vz-sub">${esc(g.text)}</div>` : ""}</div>`).join("")}</div>
      ${c.result ? `<div class="vz-cres" style="--t:${tint(c.result.tint)}"><div class="vz-value">${esc(c.result.value)}</div><div class="vz-vnote">${esc(c.result.label)}</div></div>` : ""}
      ${c.relation === "association" ? `<p class="vz-rel">関連が見られた研究です。原因と結果の関係までは確かめていません。</p>` : ""}
    </div>`;

  // review：研究のまとめ
  const review = r => `<div class="vz-stage review">
      <div class="vz-rv-top">${art(r.art || "papers", r.tint || "violet", "big")}
        <div><div class="vz-value">${esc(r.count)}</div><div class="vz-vnote">${esc(r.countLabel || "の研究をまとめた")}</div>${r.people ? `<div class="vz-gn">${esc(r.people)}</div>` : ""}</div></div>
      <div class="vz-rv-cols">
        ${r.consistent && r.consistent.length ? `<div class="vz-rv ok"><b>多くの研究で共通</b>${r.consistent.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
        ${r.mixed && r.mixed.length ? `<div class="vz-rv mixed"><b>はっきりしない・一致しない</b>${r.mixed.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
      </div>
    </div>`;

  // mechanism：確かめられたこと（実線）と、考えられている仕組み（点線）を分ける
  const mechanism = m => `<div class="vz-mech">
      ${m.title ? `<div class="vz-btitle">${esc(m.title)}</div>` : ""}
      <div class="vz-mech-body">${art(m.art || "cell", m.tint || null, "mid")}
        <ul>${(m.confirmed || []).map(x => `<li class="ok"><i></i>${esc(x)}</li>`).join("")}${(m.proposed || []).map(x => `<li class="maybe"><i></i>${esc(x)}</li>`).join("")}</ul></div>
      ${m.note ? `<p class="vz-note">${esc(m.note)}</p>` : ""}
      <div class="vz-legend">${(m.confirmed || []).length ? `<span class="ok"><i></i>実験で確かめられたこと</span>` : ""}${(m.proposed || []).length ? `<span class="maybe"><i></i>論文が考えている可能性</span>` : ""}</div>
    </div>`;

  // explainer：専門用語を絵で説明（一般的な模式図であることを明記）
  const explainer = e => `<div class="vz-expl">
      ${e.title ? `<div class="vz-btitle">${esc(e.title)}</div>` : ""}
      <div class="vz-expl-row">
        <div>${art(e.from.art, e.from.tint || null, "mid")}<span>${esc(e.from.label)}</span></div>
        <svg class="vz-earr" viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10h48M42 3l9 7-9 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div>${art(e.to.art, e.to.tint || null, "mid")}<span>${esc(e.to.label)}</span></div>
      </div>
      ${e.text ? `<p class="vz-etext">${esc(e.text)}</p>` : ""}
      <p class="vz-note">一般的な模式図です。この研究で撮影された実際の細胞の写真ではありません。</p>
    </div>`;

  // method：どんな実験？（イラスト→イラスト→イラストの横一列）
  const method = m => `<div class="vz-method">
      <div class="vz-btitle">${esc(m.title || "どんな実験？")}</div>
      <div class="vz-mrow">${(m.steps || []).map((s, i) => `${i ? `<svg class="vz-marr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ""}
        <div class="vz-mstep">${art(s.art, s.tint || null, "small")}<span>${esc(s.label)}</span></div>`).join("")}</div>
      ${m.note ? `<p class="vz-note">${esc(m.note)}</p>` : ""}
    </div>`;

  // highlight：1つの大事な数を強調し、横に「問題なかったもの」などを添える
  const highlight = h => `<div class="vz-hl">
      ${h.title ? `<div class="vz-btitle">${esc(h.title)}</div>` : ""}
      <div class="vz-hl-row">
        <div class="vz-hl-main" style="--t:${tint(h.tint || "coral")};--s:${soft(h.tint || "coral", .88)}"><small>${esc(h.label)}</small><b${String(h.value).length > 5 ? ' class="long"' : ""}>${esc(h.value)}</b><span>${esc(h.meaning)}</span></div>
        ${h.others && h.others.length ? `<div class="vz-hl-side"><ul>${h.others.map(o => `<li>${esc(o)}</li>`).join("")}</ul>${h.othersNote ? `<small>${esc(h.othersNote)}</small>` : ""}</div>` : ""}
      </div>
      ${h.note ? `<p class="vz-note">${esc(h.note)}</p>` : ""}
    </div>`;

  // scale：研究の規模（小さく横一列）
  const scale = s => `<div class="vz-scale">${(s.items || []).map(x => `<div><b>${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join("")}</div>`;

  const PART = { pair, bars, ranking, route, cohort, review, mechanism, explainer, method, highlight, scale, bodymap, cellmap, pathway, conditions, scene, bignum };
  const part = b => (b && PART[b.kind] ? PART[b.kind](b) : "");

  // クレジット：この図解で使った素材の作者とライセンス（CC BY は表示が条件）
  const credits = ids => {
    const by = {};
    [...ids].map(i => REG.byId[i]).filter(Boolean).forEach(a => { const k = a.source.author + "｜" + a.source.license; (by[k] = by[k] || { a, n: [] }).n.push(a.name); });
    return Object.values(by).map(({ a }) => ({ author: a.source.author, license: a.source.license, licenseUrl: a.source.licenseUrl, authorUrl: a.source.authorUrl }));
  };
  const creditHTML = list => list.length ? `<p class="vz-credit">イラスト：${list.map(c => `${esc(c.author)}（<a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a>）`).join("、")}。${VS.colorAssets ? "配色・余白を調整して使用" : "余白などを調整して使用"}。<a href="credits.html" target="_blank" rel="noopener">素材の一覧</a></p>` : "";

  const renderV2 = (v, e) => {
    USED = new Set();
    const hero = part(v.hero) && `<div class="vz-hero k-${esc(v.hero.kind)}">${part(v.hero)}</div>`;
    if (!hero) { USED = null; return ""; }
    const more = (v.blocks || []).map(part).filter(Boolean).map(h => `<div class="vz-sec">${h}</div>`).join("");
    const used = USED; USED = null;
    const src = [e && e.cite ? e.cite.split(")")[0] + ")" : "", v.source === "本文" ? "論文本文に基づく図解イメージ" : "要旨（Abstract）に基づく図解イメージ"].filter(Boolean).join("／");
    return `<div class="box vz">
      <div class="vz-kicker">VISUAL SCIENCE<span>・${esc(KIND[e && e._kind] || "")}</span></div>
      <h3 class="vz-title">${esc(v.headline)}</h3>
      <div class="vz-evi">${esc(EVI[v.evidence] || "")}</div>
      ${hero}
      ${v.heroNote ? `<p class="vz-hnote">${esc(v.heroNote)}</p>` : ""}
      ${more}
      <p class="vz-foot">${esc(src)}${v.caution ? `。${esc(v.caution)}` : ""}</p>
      ${creditHTML(credits(used))}
    </div>`;
  };

  /* ---------- v1（古い形）の簡易表示：作り直すまでの間だけ ---------- */
  const renderV1 = () => "";

  const render = (v, e) => (!v ? "" : v.v === 2 ? renderV2(v, e) : renderV1(v, e));
  // 使った素材の一覧（共有ページ・保存用の画像にクレジットを入れるとき用）
  Object.assign(VS, { render, setAssets, asset, credits: v => { const prev = VS.useAssets; const ids = new Set(); USED = ids; [v.hero, ...(v.blocks || [])].forEach(part); USED = null; return credits(ids); }, tints: Object.keys(TINT), parts: Object.keys(PART), ART: one });
})();
