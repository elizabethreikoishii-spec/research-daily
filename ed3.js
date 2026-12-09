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

  /* 根拠（情報の出どころ）と表現形式（どう描いたか）は別々に持つ。
     画面には、読者が誤解しないために必要なひと言だけを出す。 */
  const CAPTION = {
    "result|schema": "論文で報告された所見を模式図で表したもの。実際の組織像ではありません。",
    "result|method": "論文に記載された実験手順の概念図。",
    "general|schema": "説明のための模式図。実際の組織像や測定値ではありません。",
    "general|structure": "構造を説明するための図。実際の組織像ではありません。",
    "general|method": "実験の種類を説明する概念図。実際の装置や記録の再現ではありません。",
    "hypo|schema": "研究者が提案しているしくみ。確かめられた因果ではありません。",
  };
  const basis = b => {
    const key = (b.basis || "") + "|" + (b.form || "");
    const c = CAPTION[key] || (b.basis === "hypo" ? CAPTION["hypo|schema"] : "");
    return c ? `<p class="e3-basis e3-basis-${esc(b.basis)}">${esc(c)}</p>` : "";
  };
  const note = n => n ? `<p class="e3-note">${esc(n)}</p>` : "";

  function art(id, mark, cls) {
    const a = asset(id); if (!a) return "";
    const img = `<img src="${esc(srcOf(id))}" alt="${esc(a.name || id)}" loading="lazy">`;
    const p = mark && a.anchors && a.anchors[mark];
    if (!p) return `<span class="e3-art ${cls || ""}">${img}</span>`;
    return `<span class="e3-art e3-art-mark ${cls || ""}">${img}<span class="e3-mark" style="left:${p[0]}%;top:${p[1]}%"></span></span>`;
  }

  /* ── 自前の図 ───────────────────────── */

  /* 小脳の皮質の3層構造。密度の話は混ぜない（細胞が減ったように見せない） */
  function cerebellumLayers() {
    let cells = "";
    for (let i = 0; i < 9; i++) {
      const cx = 16 + i * 18.5;
      cells += `<circle cx="${cx}" cy="46" r="4" fill="#fff" stroke="#b05f76" stroke-width="1.6"/>
        <path d="M${cx} 42 v-9 M${cx} 50 v7" stroke="#b05f76" stroke-width="1.1" fill="none"/>`;
    }
    return `<svg class="e3-draw" viewBox="0 0 184 76" role="img" aria-label="小脳の皮質の層の模式図">
      <rect x="6" y="20" width="172" height="44" rx="4" fill="#fbf6f7" stroke="#e3cdd3" stroke-width="1.2"/>
      <rect x="6" y="20" width="172" height="16" fill="#f6edef"/>
      <rect x="6" y="54" width="172" height="10" fill="#f3e9ea"/>
      <text x="10" y="30" font-size="5" fill="#9b7e86">分子層</text>
      <text x="10" y="61" font-size="5" fill="#9b7e86">顆粒層</text>
      <text x="92" y="14" text-anchor="middle" font-size="5.6" fill="#5f5450">小脳の皮質は層になっていて、中央の一列がプルキンエ細胞</text>
      ${cells}
      <line x1="178" y1="40" x2="186" y2="40" stroke="none"/>
    </svg>`;
  }

  /* 「細胞密度」という言葉の意味だけを説明する一般的な図（小脳とは切り離す） */
  function cellDensity() {
    const box = (x, cols, rows, cap) => {
      let d = "";
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        d += `<circle cx="${(x + 8 + i * (56 / cols)).toFixed(1)}" cy="${(16 + 6 + j * (40 / rows)).toFixed(1)}" r="2.6" fill="#8e9bab"/>`;
      }
      return `<rect x="${x}" y="16" width="72" height="48" rx="3" fill="#f4f6f8" stroke="#ccd5dd" stroke-width="1.2"/>${d}
        <text x="${x + 36}" y="72" text-anchor="middle" font-size="5.4" fill="#5f5450">${cap}</text>`;
    };
    return `<svg class="e3-draw" viewBox="0 0 168 78" role="img" aria-label="細胞密度の意味を説明する図">
      <text x="84" y="10" text-anchor="middle" font-size="5.6" fill="#5f5450">「細胞密度」＝同じ面積の中にある細胞の数</text>
      ${box(6, 5, 4, "密度が高い")}${box(90, 3, 3, "密度が低い")}
    </svg>`;
  }

  /* 卵巣の中で卵胞が育つ段階を示す構造図。閉鎖は正常にも起きるので「異常」とは描かない */
  function ovaryStages() {
    const f = (x, y, r, layers, cap) => {
      let g = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#c98fa0" stroke-width="1.3"/>`;
      for (let i = 1; i < layers; i++) g += `<circle cx="${x}" cy="${y}" r="${(r - i * 2.2).toFixed(1)}" fill="none" stroke="#e0b8c2" stroke-width="0.9"/>`;
      g += `<circle cx="${x}" cy="${y}" r="${(r * 0.32).toFixed(1)}" fill="#c98fa0"/>`;
      return g + `<text x="${x}" y="${y + r + 8}" text-anchor="middle" font-size="5" fill="#6b5a5f">${cap}</text>`;
    };
    return `<svg class="e3-draw" viewBox="0 0 184 72" role="img" aria-label="卵胞が育つ段階の模式図">
      <text x="92" y="10" text-anchor="middle" font-size="5.6" fill="#5f5450">卵巣の中で、卵胞はこの順に育つ</text>
      ${f(24, 34, 7, 1, "原始卵胞")}${f(66, 34, 10, 2, "一次卵胞")}${f(112, 34, 13, 3, "二次卵胞")}
      <g><circle cx="158" cy="34" r="16" fill="#fff" stroke="#c98fa0" stroke-width="1.3"/>
        <circle cx="158" cy="34" r="11" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1"/>
        <circle cx="152" cy="30" r="4" fill="#c98fa0"/>
        <text x="158" y="58" text-anchor="middle" font-size="5" fill="#6b5a5f">成熟卵胞</text></g>
      <text x="92" y="69" text-anchor="middle" font-size="4.6" fill="#9b8e92">途中で育つのをやめる卵胞（閉鎖卵胞）は、健康な卵巣にも一定数あります</text>
    </svg>`;
  }

  /* 比べ方の違いを示す図（別々の家族で比べる／同じ家族のきょうだいで比べる） */
  function siblingCompare() {
    const person = (x, y, c) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/><path d="M${x - 4.4} ${y + 11} q4.4 -7 8.8 0z" fill="${c}"/>`;
    return `<svg class="e3-draw" viewBox="0 0 176 92" role="img" aria-label="比べ方の違いの図">
      <rect x="4" y="16" width="80" height="58" rx="5" fill="#f7f5f2" stroke="#ddd3cd" stroke-width="1.2"/>
      <text x="44" y="12" text-anchor="middle" font-size="5.4" fill="#5f5450">別々の家族どうしで比べる</text>
      ${person(26, 34, "#b58795")}${person(62, 34, "#8c9aa6")}
      <text x="26" y="56" text-anchor="middle" font-size="4.6" fill="#6b5a5f">使った家</text>
      <text x="62" y="56" text-anchor="middle" font-size="4.6" fill="#6b5a5f">使わない家</text>
      <text x="44" y="68" text-anchor="middle" font-size="4.6" fill="#9b8e92">家ごとの違いが混ざる</text>
      <rect x="92" y="16" width="80" height="58" rx="5" fill="#f3f6f4" stroke="#cdd8d1" stroke-width="1.2"/>
      <text x="132" y="12" text-anchor="middle" font-size="5.4" fill="#5f5450">同じ家のきょうだいで比べる</text>
      <rect x="100" y="24" width="64" height="30" rx="4" fill="#fff" stroke="#cdd8d1" stroke-width="1"/>
      ${person(116, 36, "#b58795")}${person(148, 36, "#8c9aa6")}
      <text x="132" y="62" text-anchor="middle" font-size="4.6" fill="#6b5a5f">同じ家族・同じ環境</text>
      <text x="132" y="70" text-anchor="middle" font-size="4.6" fill="#9b8e92">家ごとの違いを取り除ける</text>
      <text x="88" y="88" text-anchor="middle" font-size="4.8" fill="#5f5450">この研究では、きょうだいで比べると関連は消えた</text>
    </svg>`;
  }

  /* 阻止円（ディスク拡散法）の模式図。輪の直径が効き目の目安 */
  function discZone() {
    const dish = (x, r, zone, cap) => `<circle cx="${x}" cy="40" r="${r}" fill="#f4f1ec" stroke="#cfc5bb" stroke-width="1.3"/>
      <circle cx="${x}" cy="40" r="${r - 2}" fill="#e7e2d6"/>
      ${zone ? `<circle cx="${x}" cy="40" r="${zone}" fill="#fbfaf7"/>` : ""}
      <circle cx="${x}" cy="40" r="3.4" fill="#fff" stroke="#b0a79c" stroke-width="1"/>
      <text x="${x}" y="${40 + r + 9}" text-anchor="middle" font-size="5.2" fill="#5f5450">${cap}</text>`;
    return `<svg class="e3-draw" viewBox="0 0 170 76" role="img" aria-label="阻止円の模式図">
      <text x="85" y="9" text-anchor="middle" font-size="5.4" fill="#5f5450">菌を塗った皿に精油の紙を置き、菌が育たない輪の大きさを見る</text>
      ${dish(32, 21, 0, "輪ができない＝効いていない")}
      ${dish(85, 21, 10, "小さい輪")}
      ${dish(138, 21, 17, "大きい輪＝よく効いた")}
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

  const DRAW = { "cerebellum-layers": cerebellumLayers, "cell-density": cellDensity, "ovary-stages": ovaryStages, "disc-zone": discZone, "sibling-compare": siblingCompare };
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

  const CELL = {
    "低下": "dn", "減少": "dn", "増加": "up", "上昇": "up", "あり": "up",
    "有意差なし": "nc", "変化なし": "nc", "—": "na", "記載なし": "na", "測定なし": "na",
  };
  B.table = b => {
    const hasNA = b.rows.some(r => r.cells.some(c => c === "—" || c === "記載なし"));
    return `<table class="e3-tbl"><thead><tr><th></th>${b.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${b.rows.map(r => `<tr><th>${esc(r.head)}</th>${r.cells.map(c =>
        `<td class="e3-${CELL[c] || "nc"}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      ${hasNA ? `<p class="e3-legend">「—」は、参照した論文情報に記載がない項目です。「変化がなかった」という意味ではありません。</p>` : ""}`;
  };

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
    return `<div class="e3-blk">${b.h ? `<h4 class="e3-bh">${esc(b.h)}</h4>` : ""}${body}${basis(b)}${note(b.note)}</div>`;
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
