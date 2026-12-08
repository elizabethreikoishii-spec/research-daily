/* VISUAL SCIENCE：論文ごとの図解。data/visual.json の構造化データを、決められた部品だけで描く。
   v2：「一番面白い発見」を大きなイラストで先頭に → 実験のしくみ → もう一歩深く。
   データは毎朝の更新で論文の要旨（Abstract）から作る。論文に無い数字・順位・仕組みは入れない決まり。 */
(() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const IL = () => window.Illus;
  // 色は意味で選ぶ（天然＝緑・合成＝赤のような安全性を連想させる色分けはしない）
  const TINT = { teal:"#2f9c8f", blue:"#3a7fd0", violet:"#8a5cc8", amber:"#d08a2a", rose:"#c8487a", coral:"#d8664a", olive:"#7a9a3a", brown:"#8a5a3e", slate:"#8a88a0", sea:"#3a86c0" };
  const tint = t => TINT[t] || (/^#[0-9a-f]{6}$/i.test(t || "") ? t : TINT.violet);
  const art = (names, t, cls = "") => {
    const L = IL(); if (!L) return "";
    const list = Array.isArray(names) ? names : [names];
    return `<div class="vz-arts n${Math.min(list.length, 3)} ${cls}">${list.slice(0, 3).map(n => L.ART(n, t ? tint(t) : undefined)).join("")}</div>`;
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
        ${it.value ? `<div class="vz-value ${it.muted ? "muted" : ""} ${String(it.value).length > 5 ? "long" : ""}">${esc(it.value)}</div>` : ""}
        ${it.valueNote ? `<div class="vz-vnote">${esc(it.valueNote)}</div>` : ""}
        ${it.winner ? `<div class="vz-win">${art(it.winner.art, it.winner.tint || null, "mid")}<div class="vz-win-name ${String(it.winner.name).length > 5 ? "long" : ""}">${esc(it.winner.name)}</div>${it.winner.note ? `<div class="vz-win-note">${esc(it.winner.note)}</div>` : ""}</div>` : ""}
      </div>`;
    const mid = h.layout === "change"
      ? `<div class="vz-mid arrow" aria-hidden="true"><svg viewBox="0 0 40 24"><path d="M2 12h30M24 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`
      : `<div class="vz-mid line" aria-hidden="true"></div>`;
    return `<div class="vz-stage pair ${h.layout === "change" ? "change" : "compare"}" style="--a:${soft(its[0].tint, .9)};--b:${soft(its[1].tint, .9)}">${col(its[0], 0)}${mid}${col(its[1], 1)}</div>`;
  };

  // bars：実際の数値だけで描く棒グラフ。基準線（ref）を引ける
  const bars = b => {
    const items = (b.items || []).filter(x => isFinite(+x.value));
    if (items.length < 2) return "";
    // マイナスの値（例：記憶の点数が下がった）は、棒の長さを絶対値で描き、色を変える
    const max = Math.max(...items.map(x => Math.abs(+x.value)), b.ref ? Math.abs(+b.ref.value) : 0) || 1;
    const refPos = b.ref && isFinite(+b.ref.value) ? (+b.ref.value / max) * 100 : null;
    return `<div class="vz-bars">
      ${b.title ? `<div class="vz-btitle">${esc(b.title)}${b.unit ? `<small>単位：${esc(b.unit)}</small>` : ""}</div>` : ""}
      <div class="vz-bgrid">${items.map(x => {
        const ctl = x.role === "control";
        const w = Math.max(2.5, (Math.abs(+x.value) / max) * 100);
        return `<div class="vz-brow ${x.role || ""} ${+x.value < 0 ? "neg" : ""}" style="--t:${ctl ? TINT.slate : tint(x.tint || b.tint)}">
          <div class="vz-blabel">${x.art ? art(x.art, ctl ? "slate" : (x.tint || b.tint), "tiny") : ""}<span>${esc(x.label)}</span></div>
          <div class="vz-btrack"><i style="width:${w}%"></i>${refPos != null ? `<b style="left:${refPos}%"></b>` : ""}</div>
          <div class="vz-bval">${esc(x.display ?? x.value)}</div>
        </div>`; }).join("")}</div>
      ${refPos != null ? `<div class="vz-bref"><span></span>${esc(b.ref.label)}</div>` : ""}
      ${b.note ? `<p class="vz-note">${esc(b.note)}</p>` : ""}
    </div>`;
  };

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
        <div class="vz-hl-main" style="--t:${tint(h.tint || "coral")};--s:${soft(h.tint || "coral", .88)}"><small>${esc(h.label)}</small><b>${esc(h.value)}</b><span>${esc(h.meaning)}</span></div>
        ${h.others && h.others.length ? `<div class="vz-hl-side"><ul>${h.others.map(o => `<li>${esc(o)}</li>`).join("")}</ul>${h.othersNote ? `<small>${esc(h.othersNote)}</small>` : ""}</div>` : ""}
      </div>
      ${h.note ? `<p class="vz-note">${esc(h.note)}</p>` : ""}
    </div>`;

  // scale：研究の規模（小さく横一列）
  const scale = s => `<div class="vz-scale">${(s.items || []).map(x => `<div><b>${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join("")}</div>`;

  const PART = { pair, bars, ranking, route, cohort, review, mechanism, explainer, method, highlight, scale };
  const part = b => (b && PART[b.kind] ? PART[b.kind](b) : "");

  const renderV2 = (v, e) => {
    const hero = part(v.hero);
    if (!hero) return "";
    const more = (v.blocks || []).map(part).filter(Boolean).map(h => `<div class="vz-sec">${h}</div>`).join("");
    const src = [e && e.cite ? e.cite.split(")")[0] + ")" : "", v.source === "本文" ? "論文本文に基づく図解イメージ" : "要旨（Abstract）に基づく図解イメージ"].filter(Boolean).join("／");
    return `<div class="box vz">
      <div class="vz-kicker">VISUAL SCIENCE<span>・${esc(KIND[e && e._kind] || "")}</span></div>
      <h3 class="vz-title">${esc(v.headline)}</h3>
      <div class="vz-evi">${esc(EVI[v.evidence] || "")}</div>
      ${hero}
      ${v.heroNote ? `<p class="vz-hnote">${esc(v.heroNote)}</p>` : ""}
      ${more}
      <p class="vz-foot">${esc(src)}${v.caution ? `。${esc(v.caution)}` : ""}</p>
    </div>`;
  };

  /* ---------- v1（古い形）の簡易表示：作り直すまでの間だけ ---------- */
  const renderV1 = () => "";

  const render = (v, e) => (!v ? "" : v.v === 2 ? renderV2(v, e) : renderV1(v, e));
  window.VisualScience = { render, tints: Object.keys(TINT), parts: Object.keys(PART) };
})();
