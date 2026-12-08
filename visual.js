/* VISUAL SCIENCE：論文ごとの「図で見る」。data/visual.json の構造化データを SVG / HTML で描く。
   データは毎朝の更新で要旨（抄録）から作る。論文に無い数字は入れない決まり。 */
(() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // ---------- アイコン（40×40、色は c） ----------
  const I = {
    bacteria: c => `<rect x="7" y="13" width="26" height="14" rx="7" fill="${c}"/><circle cx="14" cy="20" r="2" fill="#fff" opacity=".7"/><circle cx="22" cy="18" r="1.5" fill="#fff" opacity=".7"/><path d="M33 20c3 0 3-3 5-3M7 20c-3 0-3 3-5 3" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    virus: c => `<circle cx="20" cy="20" r="9" fill="${c}"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180,x1=20+9*Math.cos(r),y1=20+9*Math.sin(r),x2=20+15*Math.cos(r),y2=20+15*Math.sin(r);return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="2" fill="${c}"/>`}).join("")}`,
    fungus: c => `<circle cx="14" cy="22" r="7" fill="${c}"/><circle cx="25" cy="17" r="6" fill="${c}" opacity=".8"/><circle cx="29" cy="27" r="4.5" fill="${c}" opacity=".6"/>`,
    cell: c => `<circle cx="20" cy="20" r="15" fill="${c}" opacity=".25" stroke="${c}" stroke-width="2"/><circle cx="20" cy="20" r="6" fill="${c}"/>`,
    cancer: c => `<path d="M20 5l4 5 6-1 1 6 5 4-4 5 1 6-6 1-3 5-5-3-6 2-1-6-5-4 4-5-2-6 6-1z" fill="${c}" opacity=".3" stroke="${c}" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="${c}"/>`,
    skin: c => `<path d="M4 16c6-4 10 4 16 0s10-4 16 0v18H4z" fill="${c}" opacity=".35"/><path d="M4 16c6-4 10 4 16 0s10-4 16 0" stroke="${c}" stroke-width="2.5" fill="none"/><path d="M4 24h32M4 30h32" stroke="${c}" stroke-width="1.5" opacity=".5"/>`,
    brain: c => `<path d="M20 8c-4-3-10-1-11 4-4 1-5 7-2 10-2 4 1 9 6 9 2 3 6 3 7 0V8z" fill="${c}" opacity=".85"/><path d="M20 8c4-3 10-1 11 4 4 1 5 7 2 10 2 4-1 9-6 9-2 3-6 3-7 0z" fill="${c}" opacity=".55"/>`,
    lung: c => `<path d="M20 6v14" stroke="${c}" stroke-width="2.5"/><path d="M18 14c-6 0-11 6-11 14 0 5 4 6 7 4 3-2 4-6 4-10z" fill="${c}"/><path d="M22 14c6 0 11 6 11 14 0 5-4 6-7 4-3-2-4-6-4-10z" fill="${c}" opacity=".7"/>`,
    gut: c => `<path d="M10 8h20v6H14v5h14v6H14v5h16v4H10z" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"/>`,
    liver: c => `<path d="M5 15c4-6 22-7 30-3 3 2 1 7-3 9-6 4-13 9-19 9-7 0-10-9-8-15z" fill="${c}"/>`,
    kidney: c => `<path d="M14 6c-7 0-10 8-9 15 1 8 7 13 12 11 3-1 3-5 1-8-2-2-2-5 0-7 2-3 2-11-4-11z" fill="${c}"/><path d="M26 6c7 0 10 8 9 15-1 8-7 13-12 11-3-1-3-5-1-8 2-2 2-5 0-7-2-3-2-11 4-11z" fill="${c}" opacity=".7"/>`,
    heart: c => `<path d="M20 34S5 25 5 15c0-5 4-9 8-9 3 0 6 2 7 5 1-3 4-5 7-5 4 0 8 4 8 9 0 10-15 19-15 19z" fill="${c}"/>`,
    blood: c => `<path d="M20 4s-11 13-11 21a11 11 0 0 0 22 0C31 17 20 4 20 4z" fill="${c}"/><path d="M15 26a5 5 0 0 0 5 5" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,
    hormone: c => `<path d="M20 5l13 7.5v15L20 35 7 27.5v-15z" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="20" cy="20" r="5" fill="${c}"/>`,
    baby: c => `<circle cx="20" cy="15" r="9" fill="${c}"/><path d="M8 36c1-7 6-10 12-10s11 3 12 10z" fill="${c}" opacity=".6"/><circle cx="17" cy="15" r="1.2" fill="#fff"/><circle cx="23" cy="15" r="1.2" fill="#fff"/>`,
    pregnant: c => `<circle cx="18" cy="8" r="5" fill="${c}"/><path d="M14 14h8c0 4 7 6 7 12s-5 6-8 6h-5l-1 6h-4l1-12c-2-3-1-9 2-12z" fill="${c}" opacity=".75"/>`,
    person: c => `<circle cx="20" cy="12" r="6.5" fill="${c}"/><path d="M7 36c1-9 6-13 13-13s12 4 13 13z" fill="${c}" opacity=".75"/>`,
    people: c => `<circle cx="13" cy="13" r="5" fill="${c}" opacity=".7"/><circle cx="27" cy="13" r="5" fill="${c}"/><path d="M3 34c1-7 5-10 10-10s9 3 10 10zM17 34c1-7 5-10 10-10s9 3 10 10z" fill="${c}" opacity=".7"/>`,
    mouse: c => `<ellipse cx="21" cy="23" rx="12" ry="8" fill="${c}"/><circle cx="12" cy="15" r="5" fill="${c}" opacity=".7"/><circle cx="10" cy="22" r="1.4" fill="#fff"/><path d="M33 24c4 0 5 4 3 7" stroke="${c}" stroke-width="2" fill="none"/>`,
    dish: c => `<ellipse cx="20" cy="22" rx="16" ry="8" fill="${c}" opacity=".2" stroke="${c}" stroke-width="2"/><ellipse cx="20" cy="20" rx="16" ry="8" fill="none" stroke="${c}" stroke-width="2"/><circle cx="15" cy="20" r="2" fill="${c}"/><circle cx="23" cy="18" r="1.6" fill="${c}"/><circle cx="24" cy="23" r="1.3" fill="${c}"/>`,
    tube: c => `<path d="M15 4h10M17 4v24a3 3 0 0 0 6 0V4" stroke="${c}" stroke-width="2.5" fill="none"/><path d="M17 18h6v10a3 3 0 0 1-6 0z" fill="${c}"/>`,
    droplet: c => `<path d="M20 5s-10 12-10 19a10 10 0 0 0 20 0C30 17 20 5 20 5z" fill="${c}"/><ellipse cx="16" cy="24" rx="2.2" ry="4" fill="#fff" opacity=".5"/>`,
    bottle: c => `<rect x="15" y="4" width="10" height="7" rx="1.5" fill="#333"/><rect x="11" y="11" width="18" height="25" rx="4" fill="${c}"/><rect x="14" y="18" width="12" height="10" rx="2" fill="#fff" opacity=".6"/>`,
    nose: c => `<path d="M8 20c4 0 6-4 10-4M8 26c5 0 8-3 12-3M8 14c3 0 5-2 8-2" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M26 6c0 10 6 14 6 20 0 4-4 6-8 4" stroke="${c}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    mouth: c => `<path d="M5 18c8-6 22-6 30 0-8 12-22 12-30 0z" fill="${c}"/><path d="M9 18h22" stroke="#fff" stroke-width="2" opacity=".7"/>`,
    tooth: c => `<path d="M10 6c4-2 7 1 10 1s6-3 10-1c4 3 2 12 0 16-1 4-2 13-5 13-2 0-2-8-5-8s-3 8-5 8c-3 0-4-9-5-13-2-4-4-13 0-16z" fill="${c}"/>`,
    moon: c => `<path d="M26 6A14 14 0 1 0 34 26 11 11 0 0 1 26 6z" fill="${c}"/>`,
    pill: c => `<rect x="5" y="14" width="30" height="12" rx="6" fill="${c}" transform="rotate(-30 20 20)"/><path d="M20 11v18" stroke="#fff" stroke-width="2" transform="rotate(-30 20 20)"/>`,
    plastic: c => `<path d="M14 4h12v5l4 4v23H10V13l4-4z" fill="${c}" opacity=".35" stroke="${c}" stroke-width="2"/><circle cx="17" cy="24" r="1.6" fill="${c}"/><circle cx="24" cy="21" r="1.2" fill="${c}"/><circle cx="22" cy="29" r="1.4" fill="${c}"/>`,
    food: c => `<path d="M6 22h28a14 14 0 0 1-28 0z" fill="${c}"/><path d="M14 18c0-4 3-4 3-8M21 18c0-4 3-4 3-8" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`,
    water: c => `<path d="M11 6h18l-3 28H14z" fill="${c}" opacity=".25" stroke="${c}" stroke-width="2"/><path d="M12.5 17h15l-2 17h-11z" fill="${c}"/>`,
    air: c => `<path d="M4 14h20a4 4 0 1 0-4-4M4 21h28a4 4 0 1 1-4 4M4 28h14" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    spray: c => `<rect x="12" y="14" width="14" height="22" rx="3" fill="${c}"/><rect x="15" y="8" width="8" height="6" fill="${c}" opacity=".7"/><path d="M23 9h5" stroke="${c}" stroke-width="2"/><circle cx="32" cy="7" r="1.2" fill="${c}"/><circle cx="34" cy="11" r="1.2" fill="${c}"/><circle cx="31" cy="12" r="1" fill="${c}"/>`,
    cream: c => `<rect x="9" y="16" width="22" height="18" rx="4" fill="${c}"/><rect x="7" y="10" width="26" height="7" rx="3" fill="${c}" opacity=".6"/>`,
    bone: c => `<path d="M12 10a4 4 0 1 0-4 5l17 17a4 4 0 1 0 5-4L13 11z" fill="${c}"/>`,
    eye: c => `<path d="M3 20s7-10 17-10 17 10 17 10-7 10-17 10S3 20 3 20z" fill="${c}" opacity=".3" stroke="${c}" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="${c}"/>`,
    ear: c => `<path d="M14 30c0-5-4-6-4-14a10 10 0 0 1 20 0c0 6-6 7-6 12 0 4-2 6-5 6s-5-2-5-4" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
    shield: c => `<path d="M20 4l13 5v10c0 9-6 15-13 17C13 34 7 28 7 19V9z" fill="${c}"/>`,
    flame: c => `<path d="M20 4c2 7 10 10 10 19a10 10 0 0 1-20 0c0-5 3-7 4-11 1 3 3 4 4 4 0-5-1-8 2-12z" fill="${c}"/>`,
    leaf: c => `<path d="M8 32C8 14 20 6 34 6c0 16-9 26-24 26z" fill="${c}"/><path d="M8 32L26 14" stroke="#fff" stroke-width="2" opacity=".6"/>`,
    pain: c => `<path d="M22 3L9 23h9l-3 14 15-21h-9z" fill="${c}"/>`,
    smile: c => `<circle cx="20" cy="20" r="15" fill="${c}"/><circle cx="15" cy="17" r="1.8" fill="#fff"/><circle cx="25" cy="17" r="1.8" fill="#fff"/><path d="M13 23c4 5 10 5 14 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    chart: c => `<path d="M6 34h30" stroke="${c}" stroke-width="2"/><rect x="9" y="20" width="6" height="14" rx="1.5" fill="${c}" opacity=".5"/><rect x="18" y="12" width="6" height="22" rx="1.5" fill="${c}"/><rect x="27" y="24" width="6" height="10" rx="1.5" fill="${c}" opacity=".7"/>`,
    book: c => `<path d="M5 9c5-2 10-2 15 1v24c-5-3-10-3-15-1zM35 9c-5-2-10-2-15 1v24c5-3 10-3 15-1z" fill="${c}" opacity=".8"/>`,
    search: c => `<circle cx="17" cy="17" r="10" fill="none" stroke="${c}" stroke-width="3"/><path d="M25 25l9 9" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`,
    wave: c => `<path d="M3 20h6l3-9 5 18 5-14 3 8 3-3h9" stroke="${c}" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`,
  };
  const PAL = ["#18a57a","#2f8be0","#8a5cf0","#e0782f","#d1477a","#2aa6a6","#c39a12"];
  const icon = (name, color, size = 40) => `<svg class="vs-ic" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">${(I[name] || I.cell)(color)}</svg>`;

  const EVI = {
    "試験管": ["dish", "細胞・試験管の中の結果", "#2aa6a6"],
    "動物": ["mouse", "動物での結果", "#c39a12"],
    "人": ["person", "人で調べた結果", "#d1477a"],
    "まとめ": ["book", "複数の研究をまとめた結果", "#8a5cf0"],
    "測定": ["search", "測って調べた結果", "#2f8be0"],
  };

  // ---------- ブロック ----------
  const flow = (b) => `<div class="vs-flow">${b.steps.map((s, i) => `
      <div class="vs-step" style="--c:${PAL[i % PAL.length]}">
        <div class="vs-step-ic">${icon(s.icon, PAL[i % PAL.length], 34)}<span>${i + 1}</span></div>
        <div><b>${esc(s.label)}</b>${s.text ? `<p>${esc(s.text)}</p>` : ""}</div>
      </div>`).join("")}</div>`;

  const bars = (b) => {
    const vals = b.items.map(x => +x.value).filter(v => isFinite(v));
    const max = Math.max(...vals, 0) || 1;
    return `<div class="vs-bars">
      ${b.label ? `<div class="vs-cap">${esc(b.label)}${b.unit ? `<small>（${esc(b.unit)}）</small>` : ""}</div>` : ""}
      ${b.items.map((x, i) => {
        const ctl = x.group === "control";
        const col = ctl ? "#b9b5c8" : PAL[i % PAL.length];
        const w = Math.max(3, (+x.value / max) * 100);
        return `<div class="vs-bar"><span class="vs-bl">${esc(x.label)}</span>
          <span class="vs-track"><i style="width:${w}%;background:${col}"></i></span>
          <span class="vs-bv">${esc(x.display ?? x.value)}</span></div>`;
      }).join("")}
      ${b.note ? `<p class="vs-note">${esc(b.note)}</p>` : ""}
    </div>`;
  };

  const change = (b) => `<div class="vs-change">
      ${b.label ? `<div class="vs-cap">${esc(b.label)}</div>` : ""}
      <div class="vs-ch-row">
        <div class="vs-ch"><small>${esc(b.from.label)}</small><b>${esc(b.from.value)}</b></div>
        <svg viewBox="0 0 60 24" class="vs-arrow" aria-hidden="true"><path d="M2 12h50M42 3l11 9-11 9" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="vs-ch to"><small>${esc(b.to.label)}</small><b>${esc(b.to.value)}</b></div>
      </div>
      ${b.unit ? `<div class="vs-unit">${esc(b.unit)}</div>` : ""}
      ${b.note ? `<p class="vs-note">${esc(b.note)}</p>` : ""}
    </div>`;

  const stats = (b) => `<div class="vs-stats">${b.items.map((x, i) => `
      <div class="vs-stat" style="--c:${PAL[(i + 1) % PAL.length]}">${x.icon ? icon(x.icon, PAL[(i + 1) % PAL.length], 26) : ""}<b>${esc(x.value)}</b><small>${esc(x.label)}</small></div>`).join("")}</div>`;

  const route = (b) => `<div class="vs-route">
      ${b.label ? `<div class="vs-cap">${esc(b.label)}</div>` : ""}
      <div class="vs-route-row">${b.steps.map((s, i) => `${i ? `<svg viewBox="0 0 24 24" class="vs-rarr" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>` : ""}
        <div class="vs-node">${icon(s.icon, PAL[(i + 3) % PAL.length], 36)}<span>${esc(s.label)}</span></div>`).join("")}</div>
      ${b.note ? `<p class="vs-note">${esc(b.note)}</p>` : ""}
    </div>`;

  const compare = (b) => `<div class="vs-compare">
      ${b.sides.map((s, i) => `<div class="vs-side ${s.group === "control" ? "ctl" : ""}">
        ${icon(s.icon, s.group === "control" ? "#a7a3b8" : PAL[i % PAL.length], 34)}
        <b>${esc(s.label)}</b><p>${esc(s.text)}</p></div>`).join(`<div class="vs-vs">vs</div>`)}
      ${b.note ? `<p class="vs-note full">${esc(b.note)}</p>` : ""}
    </div>`;

  const mechanism = (b) => `<div class="vs-mech">
      <div class="vs-mech-tag">${b.proven ? "論文で確かめられた仕組み" : "論文が考えている仕組み（まだ確かめられていない）"}</div>
      <p>${esc(b.text)}</p>
    </div>`;

  const R = { flow, bars, change, stats, route, compare, mechanism };

  const render = (v) => {
    if (!v || !v.blocks || !v.blocks.length) return "";
    const [ic, lab, col] = EVI[v.evidence] || EVI["測定"];
    const blocks = v.blocks.filter(b => R[b.type]).map(b => `
      <section class="vs-block">${b.title ? `<h4>${esc(b.title)}</h4>` : ""}${R[b.type](b)}</section>`).join("");
    if (!blocks) return "";
    return `<div class="box vs">
      <div class="vs-head">
        <h3>図で見る</h3>
        <span class="vs-evi" style="--c:${col}">${icon(ic, col, 18)}${lab}</span>
      </div>
      ${v.subject ? `<div class="vs-subject">${icon(v.subject.icon, "#8a5cf0", 46)}<div><small>調べた対象</small><b>${esc(v.subject.label)}</b></div></div>` : ""}
      ${blocks}
      ${v.caution ? `<div class="vs-caution"><b>読むときの注意</b>${esc(v.caution)}</div>` : ""}
      <p class="vs-basis">模式図は論文の要旨をもとに作成したイラストで、実際の写真や論文の図ではありません。数字はすべて要旨に書かれた値です。</p>
    </div>`;
  };

  window.VisualScience = { render, icons: Object.keys(I) };
})();
