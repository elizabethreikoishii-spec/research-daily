/* ed3.js — 編集者ロジックの図解レンダラ（試作）
   data/visual3.json を読み、「5秒 → それは何 → どんな実験 → 何が分かった → どう受け止める → さらに詳しく」で描く。
   data/sci_assets.json の素材（カラー版 assets/sci-c）と、必要なところだけ自前のSVG図を使う。 */
(function () {
  const ED = {};
  let ASSETS = null, CREDITS = null;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const asset = id => (ASSETS && ASSETS.byId[id]) || null;
  const src = id => { const a = asset(id); return a ? a.file.replace("assets/sci/", "assets/sci-c/") : ""; };

  ED.load = async function () {
    if (ASSETS) return;
    const j = await (await fetch("data/sci_assets.json")).json();
    ASSETS = { byId: {} };
    (j.assets || []).forEach(a => { ASSETS.byId[a.id] = a; });
  };

  /* 素材の画像。mark があれば、その部位に印を重ねる（素材の anchors を使う） */
  function art(id, mark, cls) {
    const a = asset(id); if (!a) return "";
    const img = `<img src="${esc(src(id))}" alt="${esc(a.name || id)}" loading="lazy">`;
    const p = mark && a.anchors && a.anchors[mark];
    if (!p) return `<span class="e3-art ${cls || ""}">${img}</span>`;
    return `<span class="e3-art e3-art-mark ${cls || ""}">${img}` +
      `<span class="e3-mark" style="left:${p[0]}%;top:${p[1]}%"></span></span>`;
  }

  /* 自前の図：卵巣（卵胞といくつかののう胞）。素材に無いので描く */
  function ovarySvg() {
    const foll = [[34, 38, 7], [52, 30, 5.5], [66, 45, 6], [44, 58, 5], [60, 64, 4.5], [30, 55, 4]];
    return `<svg class="e3-draw" viewBox="0 0 100 86" role="img" aria-label="卵巣の断面の模式図">
      <ellipse cx="50" cy="44" rx="40" ry="31" fill="#f3e3e6"/>
      <ellipse cx="50" cy="44" rx="40" ry="31" fill="none" stroke="#d9b9c0" stroke-width="1.4"/>
      ${foll.map(f => `<circle cx="${f[0]}" cy="${f[1]}" r="${f[2]}" fill="#fff" stroke="#c98fa0" stroke-width="1.1"/>
        <circle cx="${f[0]}" cy="${f[1]}" r="${(f[2] * 0.42).toFixed(1)}" fill="#c98fa0"/>`).join("")}
      <text x="50" y="82" text-anchor="middle" font-size="7" fill="#8a6a72">卵巣の断面（模式図）</text>
    </svg>`;
  }
  /* 自前の図：新規水槽テスト。魚の居場所そのものが結果なので、位置を描き分ける */
  function tankSvg(fishes, label) {
    const fish = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 q7 -5 14 0 q-7 5 -14 0z" fill="#5b7f94"/>
      <path d="M14 0 l5 -3.5 v7z" fill="#5b7f94"/></g>`;
    return `<svg class="e3-draw" viewBox="0 0 100 92" role="img" aria-label="${esc(label)}">
      <rect x="12" y="6" width="76" height="66" rx="3" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.6"/>
      <line x1="12" y1="39" x2="88" y2="39" stroke="#b9ccd6" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="90" y="24" font-size="6" fill="#8ea3af" text-anchor="end">上</text>
      <text x="90" y="66" font-size="6" fill="#8ea3af" text-anchor="end">下</text>
      ${fishes.map(f => fish(f[0], f[1], 0.85)).join("")}
      <text x="50" y="86" text-anchor="middle" font-size="7" fill="#6d7f88">${esc(label)}</text>
    </svg>`;
  }
  const DRAW = {
    ovary: ovarySvg,
    "tank-anxious": () => tankSvg([[22, 56], [40, 62], [58, 57], [30, 66], [50, 68]], "下にとどまる"),
    "tank-calm": () => tankSvg([[20, 18], [46, 26], [64, 14], [28, 45], [54, 52], [40, 64]], "上下に広がる"),
  };
  function fig(id, mark, cls) { return DRAW[id] ? `<span class="e3-art ${cls || ""}">${DRAW[id]()}</span>` : art(id, mark, cls); }

  /* ── セクション ───────────────────────── */

  function head(d) {
    return `<header class="e3-head">
      ${d.kicker ? `<p class="e3-kicker">${esc(d.kicker)}</p>` : ""}
      <h2 class="e3-title">${esc(d.title)}</h2>
      ${d.evidence ? `<p class="e3-badge">${esc(d.evidence)}</p>` : ""}
      <div class="e3-five"><span class="e3-five-tag">5秒で分かる</span><p>${esc(d.five)}</p></div>
    </header>`;
  }

  function what(list) {
    if (!list || !list.length) return "";
    return `<section class="e3-sec"><h3 class="e3-h">それは何？</h3>
      <ul class="e3-what">${list.map(w => `<li>
        ${w.art ? fig(w.art, w.mark, w.mark ? "e3-art-md" : "e3-art-sm") : ""}
        <div><b>${esc(w.term)}</b><p>${esc(w.text)}</p></div></li>`).join("")}</ul></section>`;
  }

  function design(d, q) {
    if (!d && !q) return "";
    let body = "";
    if (d && d.kind === "people") {
      body = `<div class="e3-groups">${d.groups.map(g => `<div class="e3-group e3-t-${esc(g.tint || "slate")}">
        <b>${esc(g.name)}</b>${g.sub ? `<span>${esc(g.sub)}</span>` : ""}</div>`).join("")}</div>`;
    } else if (d && d.kind === "doses") {
      body = `${d.label ? `<p class="e3-dsg-label">${esc(d.label)}</p>` : ""}
        <div class="e3-groups">${d.groups.map(g => `<div class="e3-group e3-t-${esc(g.tint || "slate")}">
          <b>${esc(g.name)}</b>${g.sub ? `<span>${esc(g.sub)}</span>` : ""}</div>`).join("")}</div>`;
    } else if (d && d.kind === "flow") {
      body = `<ol class="e3-flow">${d.steps.map(s => `<li>
        ${s.art ? fig(s.art, s.mark, "e3-art-sm") : ""}
        <b>${esc(s.label)}</b>${s.sub ? `<span>${esc(s.sub)}</span>` : ""}</li>`).join("")}</ol>`;
    }
    const m = d && d.measure && d.measure.length
      ? `<p class="e3-measure"><span>調べたこと</span>${d.measure.map(x => `<i>${esc(x)}</i>`).join("")}</p>` : "";
    return `<section class="e3-sec"><h3 class="e3-h">どんな実験？</h3>
      ${q ? `<p class="e3-q">${esc(q)}</p>` : ""}${body}${m}
      ${d && d.note ? `<p class="e3-note">${esc(d.note)}</p>` : ""}</section>`;
  }

  function bars(r) {
    const max = r.max || Math.max.apply(null, r.items.map(i => i.value)) * 1.15;
    return `<figure class="e3-fig"><figcaption class="e3-cap">${esc(r.title)}</figcaption>
      <div class="e3-bars">${r.items.map(i => `<div class="e3-bar-row">
        <span class="e3-bar-lab">${esc(i.label)}</span>
        <span class="e3-bar-track"><span class="e3-bar e3-t-${esc(i.tint || "slate")}" style="width:${(i.value / max * 100).toFixed(1)}%"></span></span>
        <span class="e3-bar-val">${esc(i.value)}${esc(r.unit || "")}</span></div>`).join("")}</div>
      <p class="e3-scale">同じ目盛りで比べています（0〜${esc(r.max || "")}${esc(r.unit || "")}）</p>
      ${r.note ? `<p class="e3-note">${esc(r.note)}</p>` : ""}</figure>`;
  }

  function sexes(r) {
    return `<figure class="e3-fig"><figcaption class="e3-cap">${esc(r.title)}</figcaption>
      <div class="e3-sexes">${fig(r.art, r.mark, "e3-art-md")}
        <div class="e3-sex-rows">
          <div class="e3-sex"><b>オス</b><p>${esc(r.male)}</p></div>
          <div class="e3-sex"><b>メス</b><p>${esc(r.female)}</p></div>
        </div></div>
      ${r.note ? `<p class="e3-note">${esc(r.note)}</p>` : ""}</figure>`;
  }

  function behavior(r) {
    return `<figure class="e3-fig"><figcaption class="e3-cap">${esc(r.title)}</figcaption>
      <div class="e3-beh">${r.items.map(i => `<div class="e3-beh-item e3-t-${esc(i.tint || "slate")}">
        ${fig(i.art, null, "e3-art-md")}<b>${esc(i.label)}</b><p>${esc(i.text)}</p></div>`).join("")}</div>
      ${r.note ? `<p class="e3-note">${esc(r.note)}</p>` : ""}</figure>`;
  }

  function table(r) {
    return `<figure class="e3-fig"><figcaption class="e3-cap">${esc(r.title)}</figcaption>
      <table class="e3-tbl"><thead><tr><th></th>${r.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${r.rows.map(row => `<tr><th>${esc(row.head)}</th>${row.cells.map(c => `<td class="${/下がった|減/.test(c) ? "e3-dn" : /上がった|増/.test(c) ? "e3-up" : "e3-nc"}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      ${r.note ? `<p class="e3-note">${esc(r.note)}</p>` : ""}</figure>`;
  }

  function changes(r) {
    return `<figure class="e3-fig"><figcaption class="e3-cap">${esc(r.title)}</figcaption>
      <div class="e3-chg">${r.art ? fig(r.art, null, "e3-art-md") : ""}
        <ul>${r.items.map(i => `<li class="${i.dir === "up" ? "e3-up" : "e3-dn"}">
          <span class="e3-arrow">${i.dir === "up" ? "↑" : "↓"}</span>${esc(i.label)}</li>`).join("")}</ul></div>
      ${r.note ? `<p class="e3-note">${esc(r.note)}</p>` : ""}</figure>`;
  }

  function separate(r) {
    return `<div class="e3-sep"><p class="e3-sep-h">${esc(r.title)}</p>
      ${r.items.map(i => `<div class="e3-sep-item">${fig(i.art, null, "e3-art-sm")}
        <div><b>${esc(i.head)}</b><ul>${i.list.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`).join("")}
      ${r.note ? `<p class="e3-note">${esc(r.note)}</p>` : ""}</div>`;
  }

  const RES = { bars: bars, sexes: sexes, behavior: behavior, table: table, changes: changes, separate: separate,
    point: r => `<p class="e3-point">${esc(r.text)}</p>` };

  function results(list) {
    if (!list || !list.length) return "";
    return `<section class="e3-sec"><h3 class="e3-h">何が分かった？</h3>
      ${list.map(r => (RES[r.kind] || (() => ""))(r)).join("")}</section>`;
  }

  function meaning(d) {
    if (!d.meaning && !(d.limits || []).length) return "";
    return `<section class="e3-sec e3-mean"><h3 class="e3-h">どう受け止める？</h3>
      ${d.meaning ? `<p>${esc(d.meaning)}</p>` : ""}
      ${(d.limits || []).length ? `<ul class="e3-limits">${d.limits.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}</section>`;
  }

  function deep(list) {
    if (!list || !list.length) return "";
    return `<details class="e3-deep"><summary>さらに詳しく</summary>
      ${list.map(x => `<div class="e3-deep-item"><b>${esc(x.h)}</b><p>${esc(x.p)}</p></div>`).join("")}</details>`;
  }

  ED.render = function (el, d) {
    el.innerHTML = `<article class="e3">${head(d)}${what(d.what)}${design(d.design, d.question)}${results(d.results)}${meaning(d)}${deep(d.deep)}</article>`;
  };

  window.Ed3 = ED;
})();
