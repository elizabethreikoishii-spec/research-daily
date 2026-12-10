(() => {
  const CAT_COLOR = {
    "菌・ウイルス":"#2e8b57","子ども・妊娠":"#c47a1e","肝臓・腎臓":"#8a5a3a","からだ全般":"#3c7a6a",
    "おなか":"#9a8222","ホルモン":"#7a52a8","肌":"#c47a3c","脳・記憶":"#4a5ab2","心臓・血管":"#b83a4a",
    "がん細胞":"#7a5a9a","免疫・炎症":"#c8820f","呼吸":"#2a7ab2","安全性":"#4a7a5a","こころ・気分":"#c25278",
    "女性のからだ":"#b04a7a","ねむり":"#5a4ab2","痛み":"#c24438"
  };
  const STUDY = {"人":"人で調べた研究","動物":"動物で調べた研究","試験管":"細胞・試験管で調べた研究","まとめ":"研究をまとめた論文"};
  const KIND = {
    seiyu:{file:"data/seiyu.json", item:"oils", itemLabel:"オイル別", catLabel:"効果別", hero:"今日の精油レポート"},
    yugai:{file:"data/yugai.json", item:"ingredients", itemLabel:"成分別", catLabel:"影響別", hero:"今日の有害性レポート"}
  };
  const GROUP_ORDER = ["PFAS(有機フッ素)","ビスフェノール","フタル酸・可塑剤","プラスチック粒子","食品・添加物","くすり","化粧品・日用品","その他"];
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmtDate = d => { const [y,m,dd] = d.split("-").map(Number); const w="日月火水木金土"[new Date(y,m-1,dd).getDay()]; return `${y}年${m}月${dd}日（${w}）`; };
  const short = d => { const [,m,dd] = d.split("-").map(Number); return `${m}/${dd}`; };

  const state = { kind:"seiyu", view:"date", filter:null, q:"", data:{}, bottles:{} };
  let io;

  const load = async () => {
    const [s,y,b,pr] = await Promise.all([KIND.seiyu.file, KIND.yugai.file, "data/bottles.json", "data/products.json"]
      .map(u => fetch(u + "?v=" + Date.now().toString().slice(0,-5)).then(r => r.ok ? r.json() : null).catch(() => null)));
    state.data.seiyu = s; state.data.yugai = y; state.bottles = b; state.products = pr || {};
    const latest = [s[0]?.date, y[0]?.date].filter(Boolean).sort().pop();
    if (latest && $("#updated")) $("#updated").textContent = `毎朝更新・最終更新 ${short(latest)}`;
    const h = location.hash.replace("#","");
    if (h === "yugai") state.kind = "yugai";
    // ほかのページからのリンク：?card=<id> でそのカードを開く、?q=<言葉> で検索した状態にする
    const P = new URLSearchParams(location.search), cardId = P.get("card"), q0 = P.get("q");
    if (cardId) state.kind = y.some(e => e.id === cardId) ? "yugai" : "seiyu";
    if (q0) { state.q = q0; const qi = $("#q"); if (qi) qi.value = q0; }
    renderAll(false);
    if (cardId && state.data[state.kind].some(e => e.id === cardId)) setTimeout(() => openModal(cardId), 300);
    if (q0) setTimeout(() => document.querySelector(".library")?.scrollIntoView({ behavior: "smooth" }), 400);
    loadVisual();
    sharePill();
  };

  // VISUAL SCIENCE：図解データは別ファイル。最初に開いたときに1回だけ読み込む
  let visual = null, visualLoading = null;
  const vsHTML = (e, kind) => (visual && visual[e.id] && window.VisualScience) ? window.VisualScience.render(visual[e.id], {...e, _kind: kind || (state.data.yugai.includes(e) ? "yugai" : "seiyu")}) : "";
  const ver = Date.now().toString().slice(0,-5);
  const loadVisual = () => visualLoading || (visualLoading = Promise.all([
      fetch("data/visual.json?v=" + ver).then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch("data/sci_assets.json?v=" + ver).then(r => r.ok ? r.json() : null).catch(() => null),  // 科学イラスト素材の台帳
    ]).then(([v, reg]) => {
      try { CONN = window.ResearchConnection ? window.ResearchConnection.build(state.data.seiyu, state.data.yugai) : null; } catch (err) { console.error(err); }   // RESEARCH CONNECTION（ブラウザで計算）
      document.querySelectorAll(".conn-slot").forEach(el => { if (!el.innerHTML.trim()) el.innerHTML = connHTML(el.dataset.id); });
      if (reg && window.VisualScience && window.VisualScience.setAssets) window.VisualScience.setAssets(reg);
      visual = v;
      document.querySelectorAll(".vs-slot").forEach(el => { if (!el.innerHTML.trim()) { const e = [...state.data.seiyu, ...state.data.yugai].find(x => x.id === el.dataset.id); if (e) el.innerHTML = vsHTML(e); } });
    }));

  // RESEARCH CONNECTION：同じ体の仕組みを調べた、反対側（精油⇔化学物質）の研究
  let CONN = null;
  const kindOf = id => state.data.seiyu.some(x => x.id === id) ? "seiyu" : "yugai";
  const connHTML = id => {
    if (!CONN) return "";
    const me = kindOf(id), other = me === "seiyu" ? "yugai" : "seiyu";
    const row = (eid, kind, label) => {
      const e = state.data[kind].find(x => x.id === eid); if (!e) return "";
      return `<button class="conn-item" data-conn="${e.id}" data-kind="${kind}">
        <img src="${e.image}" alt="" loading="lazy"><span class="conn-txt"><em>${esc(label)}</em><b>${esc(e.title || e.topic)}</b></span><i aria-hidden="true">›</i></button>`;
    };
    let out = "";
    // ① 同じ場面の研究（同じ側）
    const S = CONN.similar && CONN.similar[id];
    if (S && S.length) {
      const rows = S.map(l => row(l.id, me, (CONN.settings[l.set[0]] || {}).name || "")).join("");
      if (rows) out += `<div class="box conn"><h3>似たテーマの研究<small>${me === "seiyu" ? "エッセンシャルオイル" : "身近な化学物質"}の研究から</small></h3>
        <p class="conn-lead">同じような場面を調べた研究です。良い結果のものも、そうでないものも並べています。</p>
        <div class="conn-list">${rows}</div></div>`;
    }
    // ② 同じ体の仕組みを調べた、反対側の研究
    const L = CONN.links[id];
    if (L && L.length) {
      const rows = L.map(l => row(l.id, other, (CONN.mechanisms[l.mech[0]] || {}).name || "")).join("");
      const mechs = [...new Set(L.map(l => l.mech[0]))].map(k => CONN.mechanisms[k]).filter(Boolean);
      if (rows) out += `<div class="box conn"><h3>つながる研究<small>${other === "yugai" ? "身近な化学物質" : "エッセンシャルオイル"}の研究から</small></h3>
        <p class="conn-lead">同じ体の仕組みを調べた研究です。${mechs.map(m => `<span title="${esc(m.desc)}">${esc(m.name)}</span>`).join("・")}</p>
        <div class="conn-list">${rows}</div>
        <p class="conn-note">同じ仕組みを調べた研究を並べたもので、精油が化学物質の影響を打ち消すといった関係を示すものではありません。</p></div>`;
    }
    return out;
  };

  const items = e => e[KIND[state.kind].item] || [];
  const titleOf = e => e.title || `${items(e).join("・")} ×「${e.topic}」`;

  const bottleHTML = (name, big) => {
    const src = state.bottles[name];
    if (src) return `<img src="${src}" alt="" loading="lazy">`;
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
    return `<div class="gen-bottle" style="--lab:hsl(${h} 45% 62%)"><i></i></div>`;
  };

  const renderStats = () => {
    const list = state.data[state.kind]; if (!list.length || !$("#stats")) return;
    const latest = list[0].date, today = list.filter(e => e.date === latest).length;
    const kinds = new Set(list.flatMap(items)).size;
    const [,m,d] = latest.split("-").map(Number);
    $("#todayBadge").textContent = `${m}月${d}日の論文を${today}本追加しました`;
    const tgt = [["論文の数", list.length, `+${today} 今日`], [state.kind==="seiyu"?"オイルの種類":"成分の種類", kinds, ""], ["解説つき", list.filter(e=>e.summary).length, "毎日ふえます"]];
    $("#stats").innerHTML = tgt.map(([l,v,e]) => `<div class="stat"><small>${l}</small><strong data-to="${v}">0</strong>${e?`<em>${e}</em>`:""}</div>`).join("");
    $("#stats").querySelectorAll("strong").forEach(el => {
      const to = +el.dataset.to, t0 = performance.now();
      const step = t => { const p = Math.min(1,(t-t0)/1100); el.textContent = Math.round(to*(1-Math.pow(1-p,3))); if (p<1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  };

  const sinceText = list => {
    const first = list[list.length-1].date, [y,m,d] = first.split("-").map(Number);
    return `${y}年${m}月${d}日から毎朝記録中・これまで<b>${list.length}本</b>の論文`;
  };
  /* ---------- hero ---------- */
  const renderHero = () => {
    renderStats();
    const list = state.data[state.kind];
    const hero = list[0];
    if (!hero) { $("#hero").innerHTML = ""; return; }
    const sameDay = list.filter(e => e.date === hero.date && e !== hero);
    $("#hero").innerHTML = `
      <div>
        <div class="hero-label"><span class="dot"></span><span class="grad">TODAY'S REPORT</span></div>
        <p class="since">${sinceText(list)}</p>
        <div class="flip" id="flip">
          <div class="flip-inner">
            <div class="face front"><img src="${hero.image}" alt="${esc(titleOf(hero))}"><button class="zoom-btn zoomable" data-full="${hero.full||hero.image}" aria-label="画像を大きく見る" alt="${esc(titleOf(hero))}"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>拡大</button></div>
            <div class="face back">
              <h3>ひとことで言うと</h3>
              <p>${esc(hero.summary || "わかりやすい要約はただいま準備中です。カードの「わかったこと」を見てね。")}</p>
              <p class="hint">もう一度タップでカードに戻る</p>
            </div>
          </div>
        </div>
        <div class="tap-hint"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M17 2v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>カードをタップすると裏返るよ・保存は「拡大」から</span></div>
      </div>
      <div class="hero-body">${bodyHTML(hero, true)}</div>`;
    const flip = $("#flip");
    flip.addEventListener("click", ev => { if (!ev.target.closest(".zoomable")) flip.classList.toggle("flipped"); });
    bindBody($("#hero"));
    const sd = $("#sameday");
    if (sameDay.length) {
      sd.hidden = false;
      $("#strip").innerHTML = sameDay.map(tileHTML).join("");
      // 横に並ぶ「この日のほかの論文」は、画面の外のカードも最初から同じ高さ・大きさで並べる
      $("#strip").querySelectorAll(".tile").forEach(t => t.classList.add("in"));
      observe($("#strip"));
    } else sd.hidden = true;
  };

  const bodyHTML = (e, isHero) => {
    const cat = e.category ? `<span class="chip cat" style="background:${CAT_COLOR[e.category]||"#888"}">${esc(e.category)}</span>` : "";
    const its = items(e).map(n => state.kind === "seiyu"
      ? `<button class="chip js-item" data-v="${esc(n)}">${state.bottles[n] ? `<img src="${state.bottles[n]}" alt="">` : ""}${esc(n)}</button>`
      : `<button class="chip js-item" data-v="${esc(n)}">${esc(n)}</button>`).join("");
    const st = e.study ? `<span class="chip">${esc(STUDY[e.study]||e.study)}</span>` : "";
    const sum = e.summary
      ? `<div class="box"><h3>要約</h3><p>${esc(e.summary)}</p></div>`
      : `<div class="box"><h3>要約</h3><p class="pending">わかりやすい要約は順番に追加しています。まずはカードの内容をチェックしてね。</p></div>`;
    const det = e.detail
      ? `<div class="box"><button class="more" aria-expanded="false">もう少し詳しく<i>▾</i></button><div class="collapse"><div><p>${esc(e.detail)}</p></div></div></div>` : "";
    const link = e.doi ? `<a class="btn" href="https://doi.org/${esc(e.doi)}" target="_blank" rel="noopener">論文を読む<span aria-hidden="true">↗</span></a>` : "";
    return `
      <div class="date-big">${fmtDate(e.date)}${isHero ? " の日報" : ""}</div>
      <h2 class="hero-title" ${isHero ? "" : 'id="mTitle"'}>${esc(titleOf(e))}</h2>
      <div class="meta">${cat}${its}${st}</div>
      ${sum}<div class="vs-slot" data-id="${e.id}">${vsHTML(e)}</div>${det}<div class="conn-slot" data-id="${e.id}">${connHTML(e.id)}</div>
      <div class="share-row">${link}<button class="share-add ${inDraft(e.id) ? "on" : ""}" data-share="${e.id}">${shareLabel(e.id)}</button></div>
      ${e.cite ? `<p class="cite">${esc(e.cite)}${e.doi ? `<br>doi: ${esc(e.doi)}` : ""}</p>` : ""}`;
  };

  // 研究のおすそ分け：この端末の下書き（letter.html と共通）
  const draftGet = () => { try { return JSON.parse(localStorage.getItem("letterDraft")) || { cards: [] }; } catch { return { cards: [] }; } };
  const draftSet = d => { try { localStorage.setItem("letterDraft", JSON.stringify(d)); } catch {} };
  const inDraft = id => (draftGet().cards || []).includes(id);
  const shareLabel = id => inDraft(id) ? "✓ おすそ分けに入れました" : "＋ おすそ分けに入れる";
  const sharePill = () => {
    let p = $("#sharePill");
    if (!p) { p = document.createElement("a"); p.id = "sharePill"; p.className = "share-pill"; p.href = "letter.html?new"; document.body.appendChild(p); }
    const n = (draftGet().cards || []).length;
    p.innerHTML = `<b>${n}</b>本をおすそ分けする<span aria-hidden="true">→</span>`;
    p.hidden = !n;
  };

  const bindBody = root => {
    root.querySelectorAll(".conn-item").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.conn, k = b.dataset.kind;
      const go = () => { if (state.kind !== k) document.querySelector(`.tabs button[data-kind="${k}"]`).click(); setTimeout(() => openModal(id), state.kind === k ? 0 : 450); };
      if (!$("#modal").hidden) { closeModal(true); setTimeout(go, 60); } else go();
    }));
    root.querySelectorAll(".share-add").forEach(b => b.addEventListener("click", () => {
      const d = draftGet(); d.cards = d.cards || [];
      const id = b.dataset.share;
      if (d.cards.includes(id)) d.cards = d.cards.filter(x => x !== id);
      else { if (d.cards.length >= 6) { alert("おすそ分けに入れられるのは6本までです"); return; } d.cards.push(id); }
      draftSet(d);
      document.querySelectorAll(`.share-add[data-share="${id}"]`).forEach(x => { x.classList.toggle("on", inDraft(id)); x.textContent = shareLabel(id); });
      sharePill();
    }));
    root.querySelectorAll(".more").forEach(b => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", open);
      b.nextElementSibling.classList.toggle("open", open);
    }));
    root.querySelectorAll(".js-item").forEach(b => b.addEventListener("click", ev => {
      ev.stopPropagation();
      closeModal(true);
      setView("item"); state.filter = {type:"item", v:b.dataset.v}; renderLibrary();
      document.querySelector(".library").scrollIntoView({behavior:"smooth"});
    }));
  };

  /* ---------- library ---------- */
  const tileHTML = e => {
    const color = CAT_COLOR[e.category] || "#999";
    return `<button class="tile" data-id="${e.id}" aria-label="${esc(titleOf(e))}">
      <div class="t-img"><img src="${e.image}" alt="" loading="lazy" decoding="async"></div>
      <div class="t-cap"><span class="c" style="background:${color}"></span><span class="t-txt">${esc(items(e).slice(0,2).join("・"))}｜${esc(e.topic)}</span></div>
    </button>`;
  };

  /* 「柔軟剤」のような製品名で探されたとき、その製品に入っている成分の名前で探す。
     研究は製品名ではなく成分名で書かれているため。 */
  const productOf = q => {
    const t = (q || "").trim();
    if (!t) return null;
    for (const [name, p] of Object.entries(state.products || {}))
      if (name === t || (p.aliases || []).some(a => a === t)) return { name, ...p };
    return null;
  };

  const matches = e => {
    const f = state.filter;
    if (f) {
      if (f.type === "item" && !items(e).includes(f.v)) return false;
      if (f.type === "cat" && e.category !== f.v) return false;
      if (f.type === "group" && !(e.groups||[]).includes(f.v)) return false;
    }
    if (state.q) {
      const hay = [e.topic, e.category, e.summary, e.detail, e.title, e.cite, e.search, ...items(e), ...(e.groups||[])].join(" ").toLowerCase();
      const prod = productOf(state.q);
      if (prod) { if (!prod.terms.some(t => hay.includes(t.toLowerCase()))) return false; }
      else if (!state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
    }
    return true;
  };

  const renderFilters = () => {
    const list = state.data[state.kind];
    const el = $("#filters");
    if (state.view === "item") {
      const count = {};
      list.forEach(e => items(e).forEach(n => count[n] = (count[n]||0) + 1));
      const names = Object.keys(count).sort((a,b) => count[b]-count[a]);
      if (state.kind === "seiyu") {
        el.innerHTML = `<div class="bottles">${names.map(n => `
          <button class="bottle ${state.filter?.v===n?"on":""}" data-type="item" data-v="${esc(n)}">
            <div class="b-img">${bottleHTML(n)}</div><span>${esc(n)}</span><small>${count[n]}件</small></button>`).join("")}</div>`;
      } else {
        const gc = {};
        list.forEach(e => (e.groups||[]).forEach(g => gc[g]=(gc[g]||0)+1));
        el.innerHTML = `<div class="group-title">成分のグループ</div><div class="chips">${GROUP_ORDER.filter(g=>gc[g]).map(g =>
          `<button class="chip ${state.filter?.v===g?"on":""}" data-type="group" data-v="${esc(g)}">${esc(g)} <b>${gc[g]}</b></button>`).join("")}</div>
          <div class="group-title">成分</div><div class="chips">${names.filter(n=>count[n]>=2).map(n =>
          `<button class="chip ${state.filter?.v===n?"on":""}" data-type="item" data-v="${esc(n)}">${esc(n)} <b>${count[n]}</b></button>`).join("")}</div>`;
      }
    } else if (state.view === "cat") {
      const count = {};
      list.forEach(e => e.category && (count[e.category]=(count[e.category]||0)+1));
      el.innerHTML = `<div class="chips">${Object.keys(count).sort((a,b)=>count[b]-count[a]).map(c =>
        `<button class="chip ${state.filter?.v===c?"on":""}" data-type="cat" data-v="${esc(c)}" style="${state.filter?.v===c?`background:${CAT_COLOR[c]};border-color:${CAT_COLOR[c]}`:`border-color:${CAT_COLOR[c]}55;color:${CAT_COLOR[c]}`}">${esc(c)} <b>${count[c]}</b></button>`).join("")}</div>`;
    } else el.innerHTML = "";
    el.querySelectorAll("[data-type]").forEach(b => b.addEventListener("click", () => {
      const same = state.filter && state.filter.v === b.dataset.v;
      state.filter = same ? null : {type:b.dataset.type, v:b.dataset.v};
      renderLibrary(true);
    }));
  };

  const renderLibrary = (keepScroll) => {
    renderFilters();
    const list = state.data[state.kind].filter(matches);
    $("#count").textContent = `${list.length}件`;
    { const all = state.data[state.kind], f = all[all.length-1].date.split("-").map(Number); const r = $("#range"); if (r) r.textContent = `${f[0]}年${f[1]}月${f[2]}日〜`; }
    // 製品名で探されたときの説明（研究は成分名で載っているため）
    const pn = $("#prodnote"), prod = productOf(state.q);
    if (pn) {
      if (prod) {
        const counts = prod.terms.map(t => {
          const n = state.data[state.kind].filter(e => [e.topic,e.category,e.summary,e.detail,e.title,e.cite,e.search].join(" ").toLowerCase().includes(t.toLowerCase())).length;
          return { t, n };
        }).filter(x => x.n).sort((a, b) => b.n - a.n);
        pn.hidden = false;
        pn.innerHTML = `<p><b>「${esc(prod.name)}」そのものを調べた研究は、ほとんどありません。</b>
          製品の配合は公開されないため、研究は入っている成分ごとに行われています。ここでは、その成分の研究を出しています。</p>
          <div class="prod-chips">${counts.map(c => `<button data-t="${esc(c.t)}">${esc(c.t)} <b>${c.n}</b></button>`).join("")}</div>`;
        pn.querySelectorAll("button").forEach(b => b.onclick = () => { state.q = b.dataset.t; const qi = $("#q"); if (qi) qi.value = b.dataset.t; renderLibrary(true); });
      } else pn.hidden = true;
    }
    const act = $("#active");
    if (state.filter) { act.hidden = false; act.innerHTML = `しぼりこみ中：<button aria-label="解除">${esc(state.filter.v)} ×</button>`; act.querySelector("button").onclick = () => { state.filter = null; renderLibrary(true); }; }
    else act.hidden = true;
    $("#empty").hidden = list.length > 0;
    const groups = [];
    list.forEach(e => { const g = groups[groups.length-1]; if (g && g.date === e.date) g.items.push(e); else groups.push({date:e.date, items:[e]}); });
    $("#grid").innerHTML = groups.map(g => `<div class="day"><h3>${fmtDate(g.date)}<span style="color:var(--muted);font-weight:500;font-size:.8rem">${g.items.length}件</span></h3><div class="tiles">${g.items.map(tileHTML).join("")}</div></div>`).join("");
    observe($("#grid"));
  };

  const observe = root => {
    if (!io) io = new IntersectionObserver(ents => ents.forEach(en => {
      if (en.isIntersecting) { const t = en.target; const i = [...t.parentNode.children].indexOf(t); t.style.transitionDelay = (i % 8) * 45 + "ms"; t.classList.add("in"); setTimeout(() => { t.style.transitionDelay = ""; }, 1200); io.unobserve(t); }
    }), {rootMargin:"0px 0px -30px 0px"});
    root.querySelectorAll(".tile:not(.in)").forEach(t => io.observe(t));
    root.querySelectorAll(".tile").forEach(t => t.onclick = () => openPeek(t.dataset.id, t));
  };

  /* ---------- modal (FLIP + flip) ---------- */
  let lastTile = null;
  const openModal = (id, tile) => {
    const e = state.data[state.kind].find(x => x.id === id); if (!e) return;
    lastTile = tile;
    // 今日のカードと同じく、タップで裏返して「ひとことで言うと」を見られるようにする
    $("#sheet").innerHTML = `<div class="m-col"><div class="flip m-flip" id="mFlip"><div class="flip-inner">
        <div class="face front"><img src="${e.full||e.image}" alt="${esc(titleOf(e))}"><button class="zoom-btn zoomable" data-full="${e.full||e.image}" alt="${esc(titleOf(e))}" aria-label="画像を大きく見る"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>拡大・保存</button></div>
        <div class="face back"><h3>ひとことで言うと</h3><p>${esc(e.summary || "わかりやすい要約は順番に追加しています。まずはカードの「わかったこと」を見てね。")}</p><p class="hint">もう一度タップでカードに戻る</p></div>
      </div></div>
      <div class="tap-hint"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M17 2v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>カードをタップすると裏返るよ・保存は「拡大・保存」から</span></div></div><div>${bodyHTML(e, false)}</div>`;
    const mf = $("#mFlip");
    mf.addEventListener("click", ev => { if (!ev.target.closest(".zoomable")) mf.classList.toggle("flipped"); });
    bindBody($("#sheet"));
    const m = $("#modal"); m.hidden = false; document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      m.classList.add("show");
      m.querySelector(".sheet").animate([
        {transform:"translateY(70px) scale(.96)", opacity:0},
        {transform:"none", opacity:1}
      ], {duration:560, easing:"cubic-bezier(.22,1,.36,1)"});
      m.querySelector(".sheet-scroll").scrollTop = 0;
    });
  };
  const closeModal = (instant) => {
    const m = $("#modal"); if (m.hidden) return;
    const sheet = m.querySelector(".sheet");
    m.classList.remove("show");
    const done = () => { m.hidden = true; document.body.style.overflow = ""; lastTile?.focus({preventScroll:true}); };
    if (instant) return done();
    sheet.animate([{transform:"none",opacity:1},{transform:"translateY(50px) scale(.97)",opacity:0}], {duration:320, easing:"cubic-bezier(.4,0,.6,1)"}).onfinish = done;
  };
  document.addEventListener("click", ev => {
    const z = ev.target.closest(".zoomable");
    if (z) { ev.stopPropagation(); openLB(z.dataset.full, z.getAttribute("alt")); return; }
    if (ev.target.closest("[data-close]")) closeModal();
  });
  /* ---------- lightbox ---------- */
  // ページ（HTML）が古いまま残っていても動くように、拡大表示の部品はここで用意する
  let lb = $("#lb");
  if (!lb) { lb = document.createElement("div"); lb.id = "lb"; lb.className = "lightbox"; lb.hidden = true; document.body.appendChild(lb); }
  if (!$("#lbDots")) lb.innerHTML = `<button class="lb-close" aria-label="閉じる">×</button><div class="lb-count" id="lbCount" hidden></div><div class="lb-dots" id="lbDots" hidden></div><button class="lb-nav lb-prev" id="lbPrev" aria-label="前の論文" hidden>‹</button><button class="lb-nav lb-next" id="lbNext" aria-label="次の論文" hidden>›</button><figure class="lb-fig"><div class="lb-inner"><img id="lbImg" alt="" draggable="false"><div class="lb-back" id="lbBack"><h3>ひとことで言うと</h3><p id="lbSum"></p><p class="hint">もう一度タップでカードに戻る</p></div></div></figure><div class="lb-bar"><button class="lb-more" id="lbMore">詳しく見る<span aria-hidden="true">→</span></button><a class="lb-dl" id="lbDl" download role="button">保存する</a></div><p class="lb-hint" id="lbHint">下にスワイプで閉じる・保存はボタンから</p>`;
  // 保存：スマホでは共有シート（「画像を保存」が選べる）を開く。
  // ホーム画面のアプリでリンクで画像を開くと、戻るボタンの無い画面になって戻れなくなるため。
  const toPngFile = async (src, name) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    return new File([blob], name, { type: "image/png" });
  };
  const isTouch = matchMedia("(pointer: coarse)").matches;
  lb.addEventListener("click", async ev => {
    const a = ev.target.closest("#lbDl"); if (!a) return;
    if (!isTouch && !navigator.standalone && !matchMedia("(display-mode: standalone)").matches) return; // パソコンはそのまま保存
    ev.preventDefault(); ev.stopPropagation();
    const name = a.getAttribute("download") || "card.png";
    try {
      const file = await toPngFile(a.href, name);
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
      throw new Error("no share");  // 共有できない端末では、リンクで開かず長押しの案内を出す
    } catch (e) {
      if (e && e.name === "AbortError") return; // 共有シートを閉じただけ
      const h = $("#lbHint"); if (h) h.textContent = "うまく保存できませんでした。もう一度「保存する」を押してね";
    }
  }, true);
  let peekId = null;
  // 拡大表示の中身を入れかえる（同じ日のほかの論文へ横にスワイプしたときも使う）
  let peekList = [], peekIdx = 0;
  const setLB = (src, alt, entry) => {
    const img = $("#lbImg"); img.alt = alt || "";
    peekId = entry ? entry.id : null;
    $("#lbMore").hidden = !entry;
    // 過去のカードも、タップでくるっと裏返して「ひとことで言うと」を見られるようにする
    const fig0 = lb.querySelector(".lb-fig");
    fig0.classList.remove("flipped"); fig0.classList.toggle("can-flip", !!entry);
    $("#lbSum").textContent = entry ? (entry.summary || "わかりやすい要約は順番に追加しています。まずはカードの「わかったこと」を見てね。") : "";
    peekList = entry ? state.data[state.kind].filter(x => x.date === entry.date) : [];
    peekIdx = entry ? peekList.findIndex(x => x.id === entry.id) : 0;
    const many = peekList.length > 1;
    $("#lbCount").hidden = !many; $("#lbPrev").hidden = $("#lbNext").hidden = !many;
    lb.classList.toggle("multi", many);
    const dots = $("#lbDots"); dots.hidden = !many || peekList.length > 12;
    if (many) dots.innerHTML = peekList.map((_, i) => `<i class="${i === peekIdx ? "on" : ""}"></i>`).join("");
    if (many) { $("#lbCount").textContent = `${peekIdx + 1} / ${peekList.length}`; $("#lbPrev").disabled = peekIdx === 0; $("#lbNext").disabled = peekIdx === peekList.length - 1; }
    $("#lbHint").textContent = !entry ? "下にスワイプで閉じる・保存はボタンから" : many ? "左右にスワイプで同じ日の論文へ・タップで裏返る" : "カードをタップで裏返る・下にスワイプで閉じる・保存はボタンから";
    if (entry) { img.src = entry.image; const hi = new Image(); hi.onload = () => { if (peekId === entry.id) img.src = src; }; hi.src = src; }
    else img.src = src;
    const dl = $("#lbDl"); dl.href = src; dl.setAttribute("download", (alt || "card").slice(0,40) + ".png");
  };
  // ---- 横スワイプ：指に合わせて今のカードが横へ流れ、となりのカードが画面の端から入ってくる ----
  const GAP = 16;
  let R = null, dragAxis = null, sx = 0, sy = 0, st = 0, cdx = 0, cdy = 0, moved = false, busy = false, nudged = false;
  const figEl = () => lb.querySelector(".lb-fig");
  // 横に動かすのは外枠（.lb-slide）。裏返し用の立体のしかけ（.lb-fig）は動かさない（iPhoneで絵が残るのを防ぐ）
  { const f = figEl(); if (f && !f.parentElement.classList.contains("lb-slide")) { const w = document.createElement("div"); w.className = "lb-slide"; f.parentNode.insertBefore(w, f); w.appendChild(f); } }
  const slideEl = () => lb.querySelector(".lb-slide");
  const flat = on => { lb.classList.toggle("dragging", on); if (on) figEl().classList.remove("flipped"); };
  const ghosts = { "-1": document.createElement("img"), "1": document.createElement("img") };
  Object.entries(ghosts).forEach(([k, g]) => { g.className = "lb-ghost"; g.alt = ""; g.draggable = false; g.hidden = true; g.dataset.side = k; lb.appendChild(g); });
  { const im = $("#lbImg"); if (im) im.draggable = false; }
  lb.addEventListener("dragstart", e => e.preventDefault());
  const nb = d => peekList[peekIdx + d];
  const W = () => (R ? R.width : 300) + GAP;
  const ghostT = (d, dx) => {
    const p = Math.max(0, Math.min(1, (-d * dx) / W()));
    return `translateX(${d * W() + dx}px) scale(${0.9 + 0.1 * p})`;
  };
  const ghostO = (d, dx) => String(0.7 + 0.3 * Math.max(0, Math.min(1, (-d * dx) / W())));
  const setT = (el, t, o, ms) => { el.style.transition = ms ? `transform ${ms}ms cubic-bezier(.22,1,.36,1), opacity ${ms}ms` : "none"; el.style.transform = t; if (o != null) el.style.opacity = o; };
  // iPhone（Safari・Chrome）は、隠しただけの絵を最後の位置に残すことがあるので、絵を外し・画面の外へ・透明にしてから隠す
  const hideGhost = g => {
    g.style.transition = "none"; g.style.transform = "translateX(-300vw)"; g.style.opacity = "0"; g.style.visibility = "hidden";
    g.removeAttribute("src"); delete g.dataset.id; g.style.display = "none"; g.hidden = true;
  };
  const setRest = () => {
    const sl = slideEl(); setT(sl, "", "", 0); flat(false);
    if (lb.hidden) return;
    R = sl.getBoundingClientRect();
    for (const d of [-1, 1]) {
      const g = ghosts[d], e = nb(d);
      if (!e || peekList.length < 2) { hideGhost(g); continue; }
      if (g.dataset.id !== e.id) { g.src = e.image; g.dataset.id = e.id; }
      Object.assign(g.style, { left: R.left + "px", top: R.top + "px", width: R.width + "px", height: R.height + "px", display: "", visibility: "" });
      g.hidden = false; setT(g, ghostT(d, 0), ghostO(d, 0), 0);
    }
  };
  const drawX = (dx, ms) => {
    flat(true);
    setT(slideEl(), `translateX(${dx}px) scale(${1 - 0.08 * Math.min(1, Math.abs(dx) / W())})`, null, ms);
    for (const d of [-1, 1]) if (!ghosts[d].hidden) setT(ghosts[d], ghostT(d, dx), ghostO(d, dx), ms);
  };
  const commit = d => {
    const e = nb(d);
    if (!e) { drawX(-d * 26, 160); setTimeout(() => drawX(0, 260), 170); setTimeout(setRest, 450); return; }
    busy = true; drawX(-d * W(), 300);
    setTimeout(() => { setLB(e.full || e.image, titleOf(e), e); setRest(); busy = false; }, 310);
  };
  const stepPeek = d => { if (!busy && peekList.length > 1) { if (!R) setRest(); commit(d); } };
  const nudge = () => { if (nudged || peekList.length < 2 || !nb(1)) return; nudged = true; drawX(-46, 420); setTimeout(() => drawX(0, 520), 520); setTimeout(() => { if (!busy) setRest(); }, 1080); };
  lb.addEventListener("touchstart", e => {
    // ボタンを押すときは、前にスワイプした記録を消す（残っていると「詳しく見る」が押せなくなる）
    if (busy || e.target.closest(".lb-bar") || e.touches.length > 1) { dragAxis = "none"; moved = false; delete lb.dataset.noclick; return; }
    dragAxis = null; moved = false; cdx = cdy = 0; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    if (!R) setRest();
  }, { passive: true });
  lb.addEventListener("touchmove", e => {
    if (dragAxis === "none") return;
    const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
    if (!dragAxis) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; dragAxis = (Math.abs(dx) > Math.abs(dy) && peekList.length > 1) ? "x" : (dy > 0 ? "y" : "none"); }
    moved = true; if (e.cancelable) e.preventDefault();
    if (dragAxis === "x") { cdx = dx; if (!nb(dx < 0 ? 1 : -1)) cdx = dx * 0.3; drawX(cdx, 0); }
    else if (dragAxis === "y") { cdy = Math.max(0, dy); flat(true); setT(slideEl(), `translateY(${cdy}px) scale(${1 - Math.min(cdy, 400) / 2500})`, null, 0); for (const d of [-1, 1]) ghosts[d].style.opacity = String(Math.max(0, 0.55 - cdy / 200)); }
  }, { passive: false });
  lb.addEventListener("touchend", () => {
    const ax = dragAxis; dragAxis = null;
    if (ax === "x") {
      const v = Math.abs(cdx) / Math.max(1, Date.now() - st), d = cdx < 0 ? 1 : -1;
      if (nb(d) && (Math.abs(cdx) > W() * 0.22 || (v > 0.45 && Math.abs(cdx) > 30))) commit(d); else { drawX(0, 320); setTimeout(() => { if (!busy) setRest(); }, 340); }
    } else if (ax === "y") {
      if (cdy > 110) { const f = slideEl(); setT(f, `translateY(${innerHeight}px)`, "0", 280); setTimeout(() => { closeLB(); setT(f, "", "", 0); flat(false); }, 280); }
      else { setT(slideEl(), "", null, 380); setTimeout(() => flat(false), 400); for (const d of [-1, 1]) if (!ghosts[d].hidden) setT(ghosts[d], ghostT(d, 0), ghostO(d, 0), 380); }
    }
    if (moved) { lb.dataset.noclick = "1"; setTimeout(() => { delete lb.dataset.noclick; }, 350); }
  });
  lb.addEventListener("click", ev => { if (lb.dataset.noclick) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  addEventListener("resize", () => { if (!lb.hidden) setRest(); });
  const openLB = (src, alt, from, entry) => {
    setLB(src, alt, entry);
    lb.hidden = false; document.body.style.overflow = "hidden";
    const fig = lb.querySelector(".lb-fig");
    requestAnimationFrame(() => {
      lb.classList.add("show");
      if (from) {
        const a = from.getBoundingClientRect(), b = fig.getBoundingClientRect();
        const dx = (a.left + a.width/2) - (b.left + b.width/2), dy = (a.top + a.height/2) - (b.top + b.height/2), sc = a.width / b.width;
        fig.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc})`, opacity:1},{transform:"none", opacity:1}], {duration:620, easing:"cubic-bezier(.34,1.3,.64,1)"});
      } else fig.animate([{transform:"scale(.88)",opacity:0},{transform:"none",opacity:1}], {duration:450, easing:"cubic-bezier(.22,1,.36,1)"});
      Object.values(ghosts).forEach(hideGhost);
      setTimeout(() => { if (!lb.hidden) { setRest(); setTimeout(nudge, 250); } }, 660);
    });
  };
  const closeLB = (keepScroll) => {
    if (lb.hidden) return false;
    lb.classList.remove("show"); Object.values(ghosts).forEach(hideGhost); R = null;
    lb.querySelector(".lb-fig").animate([{transform:"none",opacity:1},{transform:"scale(.92)",opacity:0}], {duration:300, easing:"cubic-bezier(.4,0,.6,1)", fill:"forwards"});
    setTimeout(() => { lb.hidden = true; lb.querySelector(".lb-fig").getAnimations().forEach(a => a.cancel()); if ($("#modal").hidden && !keepScroll) document.body.style.overflow = ""; }, 320);
    return true;
  };
  const openPeek = (id, tile) => {
    const e = state.data[state.kind].find(x => x.id === id); if (!e) return;
    lastTile = tile;
    openLB(e.full || e.image, titleOf(e), tile.querySelector(".t-img"), e);
  };
  lb.addEventListener("click", ev => {
    if (ev.target.closest("#lbPrev")) { stepPeek(-1); return; }
    if (ev.target.closest("#lbNext")) { stepPeek(1); return; }
    if (ev.target.closest("#lbMore")) { const id = peekId; closeLB(true); setTimeout(() => openModal(id, lastTile), 180); return; }
    const fg = ev.target.closest(".lb-fig.can-flip");
    if (fg) { fg.classList.toggle("flipped"); return; }
    if (ev.target === lb || ev.target.closest(".lb-close")) closeLB();
  });
  document.addEventListener("keydown", ev => {
    if (!lb.hidden && peekList.length > 1 && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) { stepPeek(ev.key === "ArrowRight" ? 1 : -1); return; }
    if (ev.key === "Escape" && !closeLB()) closeModal();
  });

  /* ---------- 下にスワイプで閉じる ---------- */
  const swipeDown = (area, target, canStart, onClose, bg) => {
    let y0 = null, dy = 0, x0 = 0;
    area.addEventListener("touchstart", e => { if (!canStart(e)) { y0 = null; return; } y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; target().style.transition = "none"; }, {passive:true});
    area.addEventListener("touchmove", e => {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (dy < 0 || Math.abs(e.touches[0].clientX - x0) > Math.abs(dy) + 10) { dy = 0; target().style.transform = ""; return; }
      if (e.cancelable) e.preventDefault();
      target().style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 400) / 2500})`;
      if (bg()) bg().style.opacity = String(1 - Math.min(dy, 300) / 380);
    }, {passive:false});
    area.addEventListener("touchend", () => {
      if (y0 === null) return; y0 = null;
      const t = target();
      if (dy > 110) {
        t.style.transition = "transform .28s cubic-bezier(.4,0,1,1), opacity .28s";
        t.style.transform = `translateY(${innerHeight}px)`; t.style.opacity = "0";
        setTimeout(() => { t.style.transition = t.style.transform = t.style.opacity = ""; if (bg()) bg().style.opacity = ""; onClose(true); }, 280);
      } else {
        t.style.transition = "transform .45s cubic-bezier(.34,1.56,.64,1)"; t.style.transform = "";
        if (bg()) bg().style.opacity = "";
        setTimeout(() => { t.style.transition = ""; }, 460);
      }
      dy = 0;
    });
  };
  { const m = $("#modal"), sc = m.querySelector(".sheet-scroll");
    swipeDown(m, () => m.querySelector(".sheet"), () => sc.scrollTop <= 0, () => closeModal(true), () => m.querySelector(".modal-bg")); }

  /* ---------- tabs / seg ---------- */
  const movePill = (pill, btn) => { pill.style.width = btn.offsetWidth + "px"; pill.style.transform = `translateX(${btn.offsetLeft - 4}px)`; };
  const setView = v => {
    state.view = v; state.filter = null;
    document.querySelectorAll("#seg button").forEach(b => b.classList.toggle("on", b.dataset.view === v));
    movePill($(".seg-pill"), document.querySelector(`#seg button[data-view="${v}"]`));
  };
  const renderAll = (animate) => {
    document.body.dataset.kind = state.kind; document.querySelector("meta[name=theme-color]").content = state.kind==="seiyu"?"#ffffff":"#08070d";
    document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.kind === state.kind));
    movePill($(".tab-pill"), document.querySelector(`.tabs button[data-kind="${state.kind}"]`));
    $("#segItem").textContent = KIND[state.kind].itemLabel; $("#segCat").textContent = KIND[state.kind].catLabel;
    setView(state.view);
    $("#q").placeholder = state.kind === "seiyu" ? "キーワードでさがす（例：睡眠、ラベンダー）" : "成分でも、製品でも（例：PFAS、柔軟剤、フライパン）";
    // タブを切り替えたら、前のタブでスクロールした位置を引き継がず、いちばん上から見せる
    const go = () => { if (animate) window.scrollTo({top:0, left:0, behavior:"instant"}); renderHero(); renderLibrary(); if (animate) ["#hero",".library"].forEach(s => { const el=$(s); el.classList.remove("swap-out"); el.classList.add("swap-in"); setTimeout(()=>el.classList.remove("swap-in"),700); }); };
    if (animate) { ["#hero",".library"].forEach(s => $(s).classList.add("swap-out")); setTimeout(go, 300); } else go();
  };
  document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.kind === state.kind) return;
    state.kind = b.dataset.kind; state.filter = null; state.q = ""; $("#q").value = "";
    history.replaceState(null, "", "#" + state.kind);
    renderAll(true);
  }));
  document.querySelectorAll("#seg button").forEach(b => b.addEventListener("click", () => { setView(b.dataset.view); renderLibrary(); }));
  let t; $("#q").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value.trim(); renderLibrary(); }, 180); });
  addEventListener("resize", () => { movePill($(".tab-pill"), document.querySelector(`.tabs button[aria-selected="true"]`)); movePill($(".seg-pill"), document.querySelector("#seg button.on")); });

  load().catch(err => { $("#hero").innerHTML = `<p>読み込みに失敗しました。ページを再読み込みしてね。</p>`; console.error(err); });
})();
