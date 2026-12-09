/* ed3.js — 編集者ロジックの図解レンダラ（試作 v2）
   data/visual3.json を読み、研究ごとに必要なブロックだけを並べる。
   固定の見出しテンプレートにはせず、見出しは研究ごとに決める（省略も可）。
   図には根拠の種別（論文で確認／一般知識／研究者の仮説）を添える。 */
(function () {
  const ED = {};
  let ASSETS = null;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const asset = id => (ASSETS && ASSETS.byId[id]) || null;
  const srcOf = id => { const a = asset(id); return a ? a.file.replace("assets/sci/", "assets/sci-c/") : ""; };

  ED.load = async function () {
    if (ASSETS) return;
    const j = await (await fetch("data/sci_assets.json")).json();
    ASSETS = { byId: {} };
    (j.assets || []).forEach(a => { ASSETS.byId[a.id] = a; });
  };

  /* 根拠の種別。図が「論文の結果」なのか「説明のための模式図」なのかを混同させない */
  const BASIS = { result: "論文で確認された結果", general: "説明のための模式図（実際の組織像や測定値ではありません）", hypo: "研究者が提案している仮説" };
  const basis = b => b ? `<p class="e3-basis e3-basis-${esc(b)}">${esc(BASIS[b] || b)}</p>` : "";
  const note = n => n ? `<p class="e3-note">${esc(n)}</p>` : "";

  function art(id, mark, cls) {
    const a = asset(id); if (!a) return "";
    const img = `<img src="${esc(srcOf(id))}" alt="${esc(a.name || id)}" loading="lazy">`;
    const p = mark && a.anchors && a.anchors[mark];
    if (!p) return `<span class="e3-art ${cls || ""}">${img}</span>`;
    return `<span class="e3-art e3-art-mark ${cls || ""}">${img}<span class="e3-mark" style="left:${p[0]}%;top:${p[1]}%"></span></span>`;
  }

  /* ── 自前の図 ───────────────────────── */

  /* 小脳の中を拡大して、プルキンエ細胞層と「細胞密度」の意味を見せる模式図 */
  function cerebellumZoom() {
    const layer = (x, n, seed) => {
      let cells = "";
      for (let i = 0; i < n; i++) {
        const cx = x + 6 + (i + 0.5) * (76 / n) * 0.92 + ((i * seed) % 3) - 1;
        cells += `<circle cx="${cx.toFixed(1)}" cy="46" r="3.6" fill="#fff" stroke="#b05f76" stroke-width="1.5"/>
          <path d="M${cx.toFixed(1)} 42.4 v-7" stroke="#b05f76" stroke-width="1.1" fill="none"/>`;
      }
      return cells;
    };
    const panel = (x, n, seed, cap) => `
      <rect x="${x}" y="24" width="88" height="40" rx="4" fill="#fbf6f7" stroke="#e3cdd3" stroke-width="1.2"/>
      <rect x="${x}" y="24" width="88" height="14" fill="#f6edef"/>
      <rect x="${x}" y="52" width="88" height="12" fill="#f3e9ea"/>
      <text x="${x + 4}" y="33" font-size="4.4" fill="#9b7e86">分子層</text>
      <text x="${x + 4}" y="61" font-size="4.4" fill="#9b7e86">顆粒層</text>
      ${layer(x, n, seed)}
      <text x="${x + 44}" y="74" text-anchor="middle" font-size="5" fill="#5f5450">${cap}</text>`;
    return `<svg class="e3-draw" viewBox="0 0 200 86" role="img" aria-label="小脳のプルキンエ細胞層の模式図">
      <text x="100" y="12" text-anchor="middle" font-size="5.8" fill="#5f5450">小脳の皮質を拡大した模式図（プルキンエ細胞層）</text>
      <text x="100" y="20" text-anchor="middle" font-size="4.4" fill="#9b7e86">中央の一列がプルキンエ細胞の層。同じ面積あたりの細胞の数が「細胞密度」</text>
      ${panel(6, 8, 2, "密度が高いとき")}
      ${panel(106, 5, 5, "密度が低いとき")}
    </svg>`;
  }

  /* 卵巣の断面。正常な卵胞・閉鎖した卵胞・のう胞を描き分ける模式図 */
  function ovaryZoom() {
    const f = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#c98fa0" stroke-width="1.2"/>
      <circle cx="${x}" cy="${y}" r="${(r * 0.4).toFixed(1)}" fill="#c98fa0"/>`;
    const atretic = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f0e2e5" stroke="#b58795" stroke-width="1.2" stroke-dasharray="2.4 2"/>
      <path d="M${x - r * 0.45} ${y - r * 0.45} l${r * 0.9} ${r * 0.9} M${x + r * 0.45} ${y - r * 0.45} l${-r * 0.9} ${r * 0.9}" stroke="#b58795" stroke-width="1.1"/>`;
    const cyst = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e7eef2" stroke="#8aa5b4" stroke-width="1.4"/>`;
    return `<svg class="e3-draw" viewBox="0 0 160 104" role="img" aria-label="卵巣の断面の模式図">
      <ellipse cx="80" cy="48" rx="62" ry="38" fill="#f6eaec" stroke="#d9b9c0" stroke-width="1.5"/>
      ${f(45, 34, 8)}${f(62, 58, 7)}${atretic(96, 33, 8)}${atretic(72, 30, 6.5)}${cyst(108, 60, 11)}${f(38, 58, 6)}
      <g font-size="4.8" fill="#6b5a5f">
        <line x1="45" y1="24" x2="40" y2="14" stroke="#c0a7ad" stroke-width="0.9"/><text x="38" y="11" text-anchor="middle">育っている卵胞</text>
        <line x1="96" y1="23" x2="104" y2="13" stroke="#c0a7ad" stroke-width="0.9"/><text x="118" y="10" text-anchor="middle">閉鎖した卵胞</text>
        <line x1="119" y1="60" x2="134" y2="72" stroke="#c0a7ad" stroke-width="0.9"/><text x="134" y="82" text-anchor="middle">のう胞</text>
      </g>
      <text x="80" y="100" text-anchor="middle" font-size="5" fill="#5f5450">卵巣の断面（模式図）</text>
    </svg>`;
  }

  /* 行動試験の種類を説明する概念図（遊泳の軌跡ではない） */
  const TESTS = {
    novel: ['新しい水槽での探索', '<rect x="8" y="10" width="44" height="34" rx="2.5" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.4"/><line x1="8" y1="27" x2="52" y2="27" stroke="#b9ccd6" stroke-width="0.9" stroke-dasharray="2.5 2.5"/><g fill="#5b7f94"><path d="M22 34 q6 -4 12 0 q-6 4 -12 0z"/><path d="M34 34 l4 -3 v6z"/></g>'],
    social: ['仲間への接近', '<rect x="8" y="12" width="44" height="30" rx="2.5" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.4"/><line x1="34" y1="12" x2="34" y2="42" stroke="#b9ccd6" stroke-width="1.2" stroke-dasharray="2 2"/><g fill="#5b7f94"><path d="M16 28 q6 -4 12 0 q-6 4 -12 0z"/><path d="M28 28 l4 -3 v6z"/></g><g fill="#9bb3c0"><path d="M38 22 q5 -3.5 10 0 q-5 3.5 -10 0z"/><path d="M38 34 q5 -3.5 10 0 q-5 3.5 -10 0z"/></g>'],
    mirror: ['鏡に映る自分への反応', '<rect x="8" y="12" width="44" height="30" rx="2.5" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.4"/><line x1="42" y1="12" x2="42" y2="42" stroke="#8aa5b4" stroke-width="2"/><g fill="#5b7f94"><path d="M20 27 q6 -4 12 0 q-6 4 -12 0z"/><path d="M32 27 l4 -3 v6z"/></g><g fill="#c3d2db"><path d="M50 27 q-4 -4 -8 0 q4 4 8 0z"/></g>'],
    avoid: ['いやな経験を避ける学習', '<rect x="8" y="12" width="44" height="30" rx="2.5" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.4"/><rect x="38" y="12" width="14" height="30" fill="#f3e3e6"/><g fill="#5b7f94"><path d="M14 27 q6 -4 12 0 q-6 4 -12 0z"/><path d="M26 27 l4 -3 v6z"/></g><path d="M34 20 l-5 7 h4 l-4 7" stroke="#c2697f" stroke-width="1.3" fill="none"/>'],
  };
  function testsSvg(keys) {
    return `<div class="e3-tests">${keys.map(k => {
      const t = TESTS[k]; if (!t) return "";
      return `<div class="e3-test"><svg viewBox="0 0 60 50" role="img" aria-label="${esc(t[0])}">${t[1]}</svg><b>${esc(t[0])}</b></div>`;
    }).join("")}</div>`;
  }

  const DRAW = { "cerebellum-zoom": cerebellumZoom, "ovary-zoom": ovaryZoom };
  function fig(id, mark, cls) { return DRAW[id] ? `<span class="e3-art ${cls || ""}">${DRAW[id]()}</span>` : art(id, mark, cls); }

  /* ── ブロック ───────────────────────── */

  const B = {};

  B.glossary = b => `<ul class="e3-what">${b.items.map(w => `<li>
      ${w.art ? fig(w.art, w.mark, w.mark || DRAW[w.art] ? "e3-art-md" : "e3-art-sm") : ""}
      <div><b>${esc(w.term)}</b><p>${esc(w.text)}</p></div></li>`).join("")}</ul>`;

  B.design = b => {
    const groups = (b.groups || []).map(g => `<div class="e3-group e3-t-${esc(g.tint || "slate")}">
      <b>${esc(g.name)}</b>${g.sub ? `<span>${esc(g.sub)}</span>` : ""}</div>`).join("");
    const steps = (b.steps || []).map(s => `<li>${s.art ? fig(s.art, s.mark, "e3-art-sm") : ""}
      <b>${esc(s.label)}</b>${s.sub ? `<span>${esc(s.sub)}</span>` : ""}</li>`).join("");
    const m = (b.measure || []).length ? `<p class="e3-measure"><span>調べたこと</span>${b.measure.map(x => `<i>${esc(x)}</i>`).join("")}</p>` : "";
    return `${b.label ? `<p class="e3-dsg-label">${esc(b.label)}</p>` : ""}
      ${steps ? `<ol class="e3-flow">${steps}</ol>` : ""}${groups ? `<div class="e3-groups">${groups}</div>` : ""}${m}`;
  };

  B.bars = b => {
    const max = b.max || Math.max.apply(null, b.items.map(i => i.value)) * 1.15;
    const ticks = b.max === 100 ? `<div class="e3-ticks"><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>` : "";
    return `<div class="e3-bars">${b.items.map(i => `<div class="e3-bar-row">
        <span class="e3-bar-lab">${esc(i.label)}</span>
        <span class="e3-bar-track"><span class="e3-bar e3-t-${esc(i.tint || "slate")}" style="width:${(i.value / max * 100).toFixed(1)}%"></span></span>
        <span class="e3-bar-val">${esc(i.value)}${esc(b.unit || "")}</span></div>`).join("")}</div>${ticks}`;
  };

  B.sexes = b => `<div class="e3-sexes">${b.art ? fig(b.art, b.mark, "e3-art-wide") : ""}
      <div class="e3-sex-rows">
        <div class="e3-sex"><b>オス</b><p>${esc(b.male)}</p></div>
        <div class="e3-sex"><b>メス</b><p>${esc(b.female)}</p></div>
      </div></div>`;

  B.table = b => `<table class="e3-tbl"><thead><tr><th></th>${b.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${b.rows.map(r => `<tr><th>${esc(r.head)}</th>${r.cells.map(c =>
        `<td class="${/低下|減/.test(c) ? "e3-dn" : /増加|上昇/.test(c) ? "e3-up" : "e3-nc"}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  B.changes = b => `<div class="e3-chg">${b.art ? fig(b.art, null, "e3-art-md") : ""}
      <ul>${b.items.map(i => `<li class="${i.dir === "up" ? "e3-up" : "e3-dn"}">
        <span class="e3-arrow">${i.dir === "up" ? "↑" : "↓"}</span><span>${esc(i.label)}${i.where ? `<i>${esc(i.where)}</i>` : ""}</span></li>`).join("")}</ul></div>`;

  B.separate = b => `<div class="e3-sep">${b.title ? `<p class="e3-sep-h">${esc(b.title)}</p>` : ""}
      ${b.items.map(i => `<div class="e3-sep-item">${i.art ? fig(i.art, null, "e3-art-sm") : ""}
        <div><b>${esc(i.head)}</b><ul>${i.list.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`).join("")}</div>`;

  B.tests = b => testsSvg(b.items);
  B.point = b => `<p class="e3-point">${esc(b.text)}</p>`;
  B.text = b => `<p class="e3-text">${esc(b.text)}</p>`;
  B.zoom = b => `<div class="e3-zoom">${fig(b.art, b.mark, "")}</div>`;
  B.limits = b => `<ul class="e3-limits">${b.items.map(l => `<li>${esc(l)}</li>`).join("")}</ul>`;

  function block(b) {
    const body = (B[b.kind] || (() => ""))(b);
    if (!body) return "";
    return `<div class="e3-blk">${b.h ? `<h4 class="e3-bh">${esc(b.h)}</h4>` : ""}${body}${basis(b.basis)}${note(b.note)}</div>`;
  }

  function section(s) {
    return `<section class="e3-sec${s.tone ? " e3-sec-" + esc(s.tone) : ""}">
      ${s.h ? `<h3 class="e3-h">${esc(s.h)}</h3>` : ""}
      ${(s.blocks || []).map(block).join("")}</section>`;
  }

  ED.render = function (el, d) {
    const head = `<header class="e3-head">
      ${d.kicker ? `<p class="e3-kicker">${esc(d.kicker)}</p>` : ""}
      <h2 class="e3-title">${esc(d.title)}</h2>
      <p class="e3-lead">${esc(d.lead)}</p>
      ${d.evidence ? `<p class="e3-badge">${esc(d.evidence)}</p>` : ""}</header>`;
    const deep = (d.deep || []).length ? `<details class="e3-deep"><summary>さらに詳しく</summary>
      ${d.deep.map(x => `<div class="e3-deep-item"><b>${esc(x.h)}</b><p>${esc(x.p)}</p></div>`).join("")}</details>` : "";
    const srcLine = d.source ? `<p class="e3-src">${esc(d.source)}</p>` : "";
    el.innerHTML = `<article class="e3">${head}${(d.sections || []).map(section).join("")}${deep}${srcLine}</article>`;
  };

  window.Ed3 = ED;
})();
