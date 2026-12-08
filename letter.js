// 研究のおすそ分けカード（RESEARCH LETTER）
// 表示：/l/<id> または letter.html?id=<id> … 届いた人が読む「小さな科学誌」
// 作成：letter.html?new … ライブラリで選んだ論文（この端末の下書き）から作る
// 編集：letter.html?edit=<id>#k=<鍵> … 鍵はこの端末に保存。鍵を持つ人だけが直せる
// 一覧：letter.html … この端末で作ったおすそ分け
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = s => esc(s).replace(/\n/g, "<br>");
  const app = $("#app");
  const THEMES = { lavender: "ラベンダー", mint: "ミント", rose: "ローズ", sun: "サンライト" };
  const STUDY = { "人": "人で調べた研究", "動物": "動物で調べた研究", "試験管": "細胞・試験管で調べた研究", "まとめ": "研究をまとめた論文" };
  const MAX = 6;

  // ---- この端末の保存（下書き・作ったおすそ分け）。使えない環境でも止まらないように ----
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const draft = () => store.get("letterDraft", { cards: [], to: "", from: store.get("letterFrom", ""), message: "", notes: {}, theme: "lavender" });
  const saveDraft = d => store.set("letterDraft", d);
  const mine = () => store.get("myLetters", []);
  const saveMine = l => store.set("myLetters", l);

  // ---- データ ----
  let ALL = null, VIS = {};
  const loadData = async () => {
    if (ALL) return ALL;
    const v = Date.now().toString().slice(0, -5);
    const [s, y, vis, reg] = await Promise.all([
      fetch("data/seiyu.json?v=" + v).then(r => r.json()),
      fetch("data/yugai.json?v=" + v).then(r => r.json()),
      fetch("data/visual.json?v=" + v).then(r => r.ok ? r.json() : {}).catch(() => ({})),
      fetch("data/sci_assets.json?v=" + v).then(r => r.ok ? r.json() : null).catch(() => null),
    ]);
    if (reg && window.VisualScience?.setAssets) window.VisualScience.setAssets(reg);
    VIS = vis;
    ALL = new Map([...s.map(e => ({ ...e, _kind: "seiyu" })), ...y.map(e => ({ ...e, _kind: "yugai" }))].map(e => [e.id, e]));
    return ALL;
  };
  const items = e => (e._kind === "yugai" ? e.ingredients : e.oils) || [];
  const titleOf = e => e.title || `${items(e).join("・")} ×「${e.topic}」`;
  const fmt = t => { const d = new Date(t); return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`; };
  const api = async (method, q, body) => {
    const r = await fetch("api/letter" + q, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "うまくいきませんでした（" + r.status + "）");
    return j;
  };
  const shareUrl = id => `${location.origin}/l/${id}`;
  const editUrl = (id, key) => `${location.origin}/letter.html?edit=${id}#k=${key}`;

  // ================= 読む：小さな科学誌 =================
  function viewHTML(L, preview) {
    const cards = L.cards.map(id => ALL.get(id)).filter(Boolean);
    const toc = cards.map((e, i) => `<li><a href="#a${i + 1}"><b>No.${i + 1}</b>${esc(titleOf(e))}</a></li>`).join("");
    const arts = cards.map((e, i) => {
      const fig = VIS[e.id] && window.VisualScience ? window.VisualScience.render(VIS[e.id], e) : "";
      const note = (L.notes || {})[e.id];
      return `<article class="lt-art" id="a${i + 1}">
        <div class="lt-no"><span>No.${i + 1}</span><em>${e._kind === "yugai" ? "身近な化学物質" : "エッセンシャルオイル"}${e.category ? "・" + esc(e.category) : ""}</em></div>
        <h2 class="lt-h">${esc(titleOf(e))}</h2>
        <p class="lt-study">${esc(STUDY[e.study] || e.study || "")}${items(e).length ? "｜" + esc(items(e).join("・")) : ""}</p>
        ${note ? `<p class="lt-note"><span>${esc(L.from || "送り主")}さんのひとこと</span>${nl(note)}</p>` : ""}
        <img class="lt-card" src="${esc(e.image)}" alt="${esc(titleOf(e))}" loading="lazy">
        ${e.summary ? `<p class="lt-sum">${esc(e.summary)}</p>` : ""}
        ${fig ? `<div class="lt-fig">${fig}</div>` : ""}
        ${e.detail ? `<details class="lt-more"><summary>もう少し詳しく</summary><p>${nl(e.detail)}</p></details>` : ""}
        ${e.doi ? `<a class="lt-doi" href="https://doi.org/${esc(e.doi)}" target="_blank" rel="noopener">論文を読む ↗</a>` : ""}
        ${e.cite ? `<p class="lt-cite">${esc(e.cite)}</p>` : ""}
      </article>`;
    }).join("");
    return `<div class="lt-mag">
      <header class="lt-cover">
        <p class="lt-mast">RESEARCH LETTER</p>
        <p class="lt-issue">研究のおすそ分け・${fmt(L.updated || L.created || Date.now())}</p>
        ${L.to ? `<p class="lt-to">${esc(L.to)}さんへ</p>` : ""}
        ${L.message ? `<div class="lt-msg">${nl(L.message)}</div>` : ""}
        ${L.from ? `<p class="lt-from">${esc(L.from)}より</p>` : ""}
        <nav class="lt-toc"><p>この号の研究（${cards.length}本）</p><ol>${toc}</ol></nav>
      </header>
      ${arts}
      <footer class="lt-foot">
        <p>研究カードは「毎日の最新研究ライブラリ」から。論文の要旨（Abstract）をもとに、わかりやすく紹介しています。病気の診断や治療の代わりにはなりません。</p>
        ${preview ? "" : `<a class="lt-btn" href="index.html">ライブラリを見る</a><a class="lt-btn ghost" href="letter.html?new">あなたも研究をおすそ分けする</a>`}
      </footer>
    </div>`;
  }

  async function showLetter(id) {
    await loadData();
    let L;
    try { L = await api("GET", "?id=" + encodeURIComponent(id)); }
    catch (e) { app.innerHTML = `<div class="lt-box lt-center"><h1 class="lt-title">おすそ分けが見つかりません</h1><p>${esc(e.message)}</p><a class="lt-btn" href="index.html">ライブラリを見る</a></div>`; return; }
    document.body.dataset.theme = L.theme;
    document.title = `${L.from ? L.from + "さんから" : ""}研究のおすそ分け`;
    const own = mine().find(m => m.id === id);
    app.innerHTML = viewHTML(L) + (own ? `<div class="lt-owner">あなたが作ったおすそ分けです <a href="${esc(editUrl(own.id, own.key))}">編集する</a></div>` : "");
  }

  // ================= 作る・直す =================
  let D = null, editing = null;   // editing = {id, key}
  const card = id => ALL.get(id);

  function editorHTML() {
    const chosen = D.cards.map(card).filter(Boolean);
    return `<div class="lt-box">
      <p class="lt-mast small">RESEARCH LETTER</p>
      <h1 class="lt-title">${editing ? "おすそ分けを直す" : "研究をおすそ分けする"}</h1>
      <p class="lt-lead">選んだ研究を、メッセージを添えた小さな科学誌にして届けます。ログインは不要です。</p>

      <section class="lt-sec"><h2>1．届ける研究（${chosen.length}／${MAX}本）</h2>
        ${chosen.length ? `<ol class="lt-pick">${chosen.map((e, i) => `<li>
          <img src="${esc(e.image)}" alt="">
          <div><b>${esc(titleOf(e))}</b>
            <textarea class="lt-in note" data-id="${e.id}" maxlength="140" rows="2" placeholder="この研究へのひとこと（なくてもOK）">${esc((D.notes || {})[e.id] || "")}</textarea>
            <div class="lt-row"><button class="lt-mini" data-up="${i}" ${i ? "" : "disabled"}>↑</button><button class="lt-mini" data-down="${i}" ${i < chosen.length - 1 ? "" : "disabled"}>↓</button><button class="lt-mini danger" data-rm="${e.id}">外す</button></div>
          </div></li>`).join("")}</ol>` : `<p class="lt-empty">まだ研究が選ばれていません。下でさがすか、ライブラリの各カードの「おすそ分けに入れる」から選べます。</p>`}
        ${chosen.length < MAX ? `<label class="lt-search"><input class="lt-in" id="ltQ" type="search" placeholder="研究をさがして追加（例：睡眠、ラベンダー、PFAS）"></label><div id="ltHits" class="lt-hits"></div>` : ""}
      </section>

      <section class="lt-sec"><h2>2．メッセージ</h2>
        <label class="lt-lab">だれへ<input class="lt-in" id="ltTo" maxlength="30" placeholder="例：みゆきちゃん（「さん」は自動でつきます）" value="${esc(D.to)}"></label>
        <label class="lt-lab">メッセージ<textarea class="lt-in" id="ltMsg" maxlength="600" rows="5" placeholder="例：この前話してた睡眠の研究、まとめてみたよ！">${esc(D.message)}</textarea><small id="ltCount">${(D.message || "").length}／600</small></label>
        <label class="lt-lab">差出人<input class="lt-in" id="ltFrom" maxlength="30" placeholder="あなたの名前" value="${esc(D.from)}"></label>
      </section>

      <section class="lt-sec"><h2>3．色</h2>
        <div class="lt-themes">${Object.entries(THEMES).map(([k, v]) => `<button class="lt-theme ${D.theme === k ? "on" : ""}" data-theme="${k}"><i></i>${v}</button>`).join("")}</div>
      </section>

      <div class="lt-actions">
        <button class="lt-btn ghost" id="ltPreview" ${chosen.length ? "" : "disabled"}>プレビュー</button>
        <button class="lt-btn" id="ltSave" ${chosen.length ? "" : "disabled"}>${editing ? "直した内容を保存" : "作って送る"}</button>
      </div>
      <p class="lt-fine">届いた人は、リンクを開くだけで読めます。リンクを知っている人なら誰でも読めるので、ほかの人に知られたくないことは書かないでください。保存期間は約1年です。</p>
      ${editing ? `<button class="lt-link danger" id="ltDelete">このおすそ分けを削除する</button>` : ""}
    </div>
    ${myListHTML()}`;
  }

  function myListHTML() {
    const L = mine();
    if (!L.length) return "";
    return `<div class="lt-box"><h2 class="lt-sub">この端末で作ったおすそ分け</h2><ul class="lt-mine">${L.map(m => `<li>
      <div><b>${esc(m.title || "おすそ分け")}</b><small>${fmt(m.created)}</small></div>
      <div class="lt-row"><a class="lt-mini" href="l/${esc(m.id)}">見る</a><a class="lt-mini" href="${esc(editUrl(m.id, m.key))}">直す</a><button class="lt-mini" data-share="${esc(m.id)}">送る</button></div></li>`).join("")}</ul>
      <p class="lt-fine">編集用の鍵はこの端末のブラウザにだけ保存されています。ブラウザのデータを消すと直せなくなります（読むためのリンクはそのまま使えます）。</p></div>`;
  }

  function sync() {
    D.to = $("#ltTo")?.value ?? D.to; D.from = $("#ltFrom")?.value ?? D.from; D.message = $("#ltMsg")?.value ?? D.message;
    document.querySelectorAll(".note").forEach(t => { D.notes = D.notes || {}; if (t.value.trim()) D.notes[t.dataset.id] = t.value; else delete D.notes[t.dataset.id]; });
    if (!editing) saveDraft(D);
    store.set("letterFrom", D.from);
  }

  function renderEditor() {
    document.body.dataset.theme = D.theme;
    app.innerHTML = editorHTML();
    bindEditor();
  }

  function bindEditor() {
    const re = () => { sync(); renderEditor(); };
    app.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { sync(); D.cards = D.cards.filter(x => x !== b.dataset.rm); renderEditor(); });
    app.querySelectorAll("[data-up]").forEach(b => b.onclick = () => { sync(); const i = +b.dataset.up; [D.cards[i - 1], D.cards[i]] = [D.cards[i], D.cards[i - 1]]; renderEditor(); });
    app.querySelectorAll("[data-down]").forEach(b => b.onclick = () => { sync(); const i = +b.dataset.down; [D.cards[i + 1], D.cards[i]] = [D.cards[i], D.cards[i + 1]]; renderEditor(); });
    app.querySelectorAll(".lt-theme").forEach(b => b.onclick = () => { D.theme = b.dataset.theme; re(); });
    app.querySelectorAll("#ltTo,#ltFrom,#ltMsg,.note").forEach(i => i.addEventListener("input", () => { sync(); if (i.id === "ltMsg") $("#ltCount").textContent = `${i.value.length}／600`; }));
    app.querySelectorAll("[data-share]").forEach(b => b.onclick = () => { const m = mine().find(x => x.id === b.dataset.share); if (m) showShare(m); });
    const q = $("#ltQ");
    if (q) q.addEventListener("input", () => {
      const s = q.value.trim(); const box = $("#ltHits");
      if (s.length < 1) { box.innerHTML = ""; return; }
      const hits = [...ALL.values()].filter(e => !D.cards.includes(e.id) && [titleOf(e), e.topic, e.summary, ...(items(e))].join(" ").includes(s)).slice(0, 8);
      box.innerHTML = hits.length ? hits.map(e => `<button class="lt-hit" data-add="${e.id}"><img src="${esc(e.image)}" alt=""><span>${esc(titleOf(e))}</span><b>＋</b></button>`).join("") : `<p class="lt-empty">見つかりませんでした</p>`;
      box.querySelectorAll("[data-add]").forEach(b => b.onclick = () => { sync(); if (D.cards.length < MAX) D.cards.push(b.dataset.add); renderEditor(); setTimeout(() => $("#ltQ")?.focus(), 0); });
    });
    $("#ltPreview")?.addEventListener("click", () => { sync(); showPreview(); });
    $("#ltSave")?.addEventListener("click", save);
    $("#ltDelete")?.addEventListener("click", async () => {
      if (!confirm("このおすそ分けを削除します。送ったリンクも開けなくなります。元に戻せません。削除しますか？")) return;
      try { await api("DELETE", "?id=" + editing.id, { key: editing.key }); saveMine(mine().filter(m => m.id !== editing.id)); location.href = "letter.html"; }
      catch (e) { alert(e.message); }
    });
  }

  function showPreview() {
    app.innerHTML = `<div class="lt-bar"><button class="lt-btn ghost" id="ltBack">← 戻って直す</button><span>プレビュー（届く人にはこう見えます）</span></div>` + viewHTML({ ...D, created: Date.now() }, true);
    window.scrollTo(0, 0);
    $("#ltBack").onclick = () => { renderEditor(); window.scrollTo(0, 0); };
  }

  async function save() {
    sync();
    const btn = $("#ltSave"); btn.disabled = true; btn.textContent = "保存しています…";
    const body = { cards: D.cards, to: D.to, from: D.from, message: D.message, notes: D.notes, theme: D.theme };
    const title = `${D.to ? D.to + "さんへ・" : ""}${titleOf(card(D.cards[0]))}${D.cards.length > 1 ? ` ほか${D.cards.length - 1}本` : ""}`;
    try {
      if (editing) {
        await api("PUT", "?id=" + editing.id, { ...body, key: editing.key });
        saveMine(mine().map(m => m.id === editing.id ? { ...m, title } : m));
        showShare({ id: editing.id, key: editing.key, title }, true);
      } else {
        const r = await api("POST", "", body);
        const m = { id: r.id, key: r.key, title, created: Date.now() };
        saveMine([m, ...mine()]);
        saveDraft({ cards: [], to: "", from: D.from, message: "", notes: {}, theme: D.theme });
        showShare(m);
      }
    } catch (e) { alert(e.message); btn.disabled = false; btn.textContent = editing ? "直した内容を保存" : "作って送る"; }
  }

  function showShare(m, updated) {
    const url = shareUrl(m.id);
    const text = `研究のおすそ分けを送ります📚\n${url}`;
    app.innerHTML = `<div class="lt-box lt-center">
      <p class="lt-mast small">RESEARCH LETTER</p>
      <h1 class="lt-title">${updated ? "直した内容を保存しました" : "おすそ分けができました"}</h1>
      <p class="lt-lead">${updated ? "送ったリンクはそのまま。開くと新しい内容が見えます。" : "LINE で送るか、リンクをコピーして届けてください。"}</p>
      <a class="lt-btn line" href="https://line.me/R/msg/text/?${encodeURIComponent(text)}">LINE で送る</a>
      ${navigator.share ? `<button class="lt-btn ghost" id="ltNative">ほかのアプリで送る</button>` : ""}
      <div class="lt-copy"><input class="lt-in" readonly value="${esc(url)}"><button class="lt-mini" data-copy="${esc(url)}">コピー</button></div>
      <a class="lt-link" href="l/${esc(m.id)}">届く人と同じ画面で見る</a>
      <details class="lt-secret"><summary>編集用のリンク（人には送らないでください）</summary>
        <p>この端末では「この端末で作ったおすそ分け」からいつでも直せます。別のスマホで直したいときは、このリンクを自分だけのメモに保存してください。</p>
        <div class="lt-copy"><input class="lt-in" readonly value="${esc(editUrl(m.id, m.key))}"><button class="lt-mini" data-copy="${esc(editUrl(m.id, m.key))}">コピー</button></div>
      </details>
      <a class="lt-link" href="letter.html">おすそ分けの一覧へ</a><a class="lt-link" href="index.html">ライブラリへ戻る</a>
    </div>`;
    window.scrollTo(0, 0);
    app.querySelectorAll("[data-copy]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "コピーしました"; } catch { b.previousElementSibling.select(); } });
    $("#ltNative")?.addEventListener("click", () => navigator.share({ title: "研究のおすそ分け", text: "研究のおすそ分けを送ります📚", url }).catch(() => {}));
  }

  // ================= 入口 =================
  (async () => {
    const p = new URLSearchParams(location.search);
    const m = location.pathname.match(/^\/l\/([A-Za-z0-9]+)/);
    const id = m ? m[1] : p.get("id");
    try {
      if (id) return await showLetter(id);
      await loadData();
      if (p.get("edit")) {
        const key = new URLSearchParams(location.hash.slice(1)).get("k") || (mine().find(x => x.id === p.get("edit")) || {}).key;
        const L = await api("GET", "?id=" + encodeURIComponent(p.get("edit")));
        editing = { id: L.id, key };
        if (!key) throw new Error("編集用の鍵がありません。作った端末で開くか、編集用のリンクから開いてください。");
        if (!mine().some(x => x.id === L.id)) saveMine([{ id: L.id, key, title: "おすそ分け", created: L.created }, ...mine()]);   // 別の端末で開いたときも、ここから直せるように
        D = { cards: L.cards, to: L.to, from: L.from, message: L.message, notes: L.notes || {}, theme: L.theme };
      } else D = draft();
      renderEditor();
    } catch (e) { app.innerHTML = `<div class="lt-box lt-center"><h1 class="lt-title">開けませんでした</h1><p>${esc(e.message)}</p><a class="lt-btn" href="letter.html">おすそ分けの一覧へ</a></div>`; }
  })();
})();
