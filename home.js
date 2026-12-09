// SCIENCE AT HOME：日用品・食品・くすりの成分表示から、関係する研究カードを探す。
// 入り口は2つ：①スマホの文字読み取り（iPhone のテキスト認識表示・Google レンズ）でコピーして貼り付け
//              ②写真から読む（Tesseract.js をブラウザで動かす。無料・端末の中だけで処理）
// 有料の API は使わない。読み取った文字は、成分表示の言葉の辞書と照らし合わせ、1〜2文字の読みまちがいは近い名前に直す。
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // 成分表示に書かれる言葉 → 研究カードの成分名。what はひとこと説明
  const LEX = [
    { name: "パラベン（防腐剤）", what: "化粧品などの防腐剤", words: ["メチルパラベン", "エチルパラベン", "プロピルパラベン", "ブチルパラベン", "イソブチルパラベン", "パラベン", "パラオキシ安息香酸"], cards: ["パラベン", "香料保存料", "防腐剤"] },
    { name: "フェノキシエタノール（防腐剤）", what: "化粧品などの防腐剤", words: ["フェノキシエタノール"], text: ["フェノキシエタノール"], cards: ["防腐剤"] },
    { name: "メチルイソチアゾリノン（防腐剤）", what: "洗剤・シャンプーなどの防腐剤", words: ["メチルイソチアゾリノン", "メチルクロロイソチアゾリノン", "MIT", "MCI"], text: ["メチルイソチアゾリノン", "MI"], cards: ["香料保存料", "防腐剤"] },
    { name: "香料", what: "香りをつける成分（中身は表示されないことが多い）", words: ["香料", "フレグランス", "パルファム", "合成香料"], cards: ["香料", "香料保存料"] },
    { name: "トリクロサン（殺菌剤）", what: "せっけん・歯みがきなどの殺菌剤", words: ["トリクロサン"], cards: ["トリクロサン"] },
    { name: "塩化ベンザルコニウム（殺菌剤）", what: "消毒液・目薬などの殺菌剤", words: ["塩化ベンザルコニウム", "ベンザルコニウムクロリド", "ベンザルコニウム"], cards: ["塩化ベンザルコニウム"] },
    { name: "酸化チタン", what: "白くする顔料・日焼け止め・着色料", words: ["酸化チタン", "二酸化チタン"], cards: ["二酸化チタン"] },
    { name: "スクラロース（甘味料）", what: "砂糖の代わりの甘味料", words: ["スクラロース"], cards: ["スクラロース", "人工甘味料"] },
    { name: "アスパルテーム（甘味料）", what: "砂糖の代わりの甘味料", words: ["アスパルテーム", "フェニルアラニン化合物"], cards: ["アスパルテーム", "人工甘味料"] },
    { name: "アセスルファムK（甘味料）", what: "砂糖の代わりの甘味料", words: ["アセスルファムK", "アセスルファムカリウム"], cards: ["人工甘味料"] },
    { name: "エリスリトール（糖アルコール）", what: "甘味料として使われる糖アルコール", words: ["エリスリトール"], cards: ["エリスリトール", "糖アルコール"] },
    { name: "カラギーナン（増粘剤）", what: "とろみをつける海藻由来の添加物", words: ["カラギーナン", "カラギナン", "カラギーン"], cards: ["カラギーナン"] },
    { name: "亜硝酸Na（発色剤）", what: "ハム・ソーセージなどの発色剤", words: ["亜硝酸ナトリウム", "亜硝酸Na", "亜硝酸"], cards: ["亜硝酸", "加工肉"] },
    { name: "グルタミン酸Na（うま味調味料）", what: "「調味料（アミノ酸等）」と書かれることが多い", words: ["グルタミン酸ナトリウム", "グルタミン酸Na", "調味料（アミノ酸等）", "調味料(アミノ酸等)", "調味料（アミノ酸）"], cards: ["MSG", "うま味調味料"] },
    { name: "黄色4号（着色料）", what: "合成着色料（タートラジン）", words: ["黄色4号", "黄4", "タートラジン"], cards: ["黄色4号"] },
    { name: "リン酸塩", what: "加工食品の品質を保つ添加物", words: ["リン酸塩", "ピロリン酸", "ポリリン酸", "メタリン酸"], cards: ["リン酸塩"] },
    { name: "果糖ぶどう糖液糖", what: "清涼飲料などに多い液状の糖", words: ["果糖ぶどう糖液糖", "ぶどう糖果糖液糖", "高果糖液糖", "異性化液糖"], cards: ["果糖ぶどう糖液糖"] },
    { name: "TBHQ（酸化防止剤）", what: "油の酸化を防ぐ添加物", words: ["TBHQ", "ターシャリーブチルヒドロキノン"], cards: ["TBHQ"] },
    { name: "メラミン", what: "食器などに使われる樹脂の原料", words: ["メラミン"], cards: ["メラミン"] },
    { name: "フッ素樹脂（PFAS の仲間）", what: "こびりつかない加工・はっ水加工など", words: ["フッ素樹脂", "フッ素加工", "フッ素コート", "PTFE", "テフロン", "パーフルオロ", "ペルフルオロ", "PFAS", "PFOA", "PFOS", "フルオロ"], cards: ["PFAS", "PFAS代替品", "PFOA", "PFOS", "新しいフッ素化合物"] },
    { name: "ポリカーボネート（BPA の原料）", what: "かたい透明なプラスチック", words: ["ポリカーボネート", "ビスフェノール", "BPA"], cards: ["ビスフェノールA", "ビスフェノール", "ビスフェノールS"] },
    { name: "塩化ビニル・可塑剤（フタル酸）", what: "やわらかいプラスチックに使われる", words: ["ポリ塩化ビニル", "塩化ビニル", "PVC", "フタル酸", "DEHP", "可塑剤"], cards: ["フタル酸エステル", "DEHP", "フタル酸DEHP"] },
    { name: "プラスチックの材質", what: "容器・包装の材質（マイクロプラスチックの研究）", words: ["ポリエチレン", "ポリプロピレン", "ポリスチレン", "ポリエチレンテレフタレート", "PET", "ナイロン", "アクリル樹脂"], cards: ["マイクロプラスチック", "ナノプラスチック", "PETナノプラ", "PETマイクロプラスチック"] },
    { name: "アセトアミノフェン（解熱鎮痛薬）", what: "かぜ薬・痛み止め", words: ["アセトアミノフェン"], cards: ["アセトアミノフェン"] },
    { name: "イブプロフェン（解熱鎮痛薬）", what: "痛み止め", words: ["イブプロフェン"], cards: ["イブプロフェン", "痛み止め"] },
    { name: "ロキソプロフェン（解熱鎮痛薬）", what: "痛み止め", words: ["ロキソプロフェン"], cards: ["ロキソプロフェン", "痛み止め"] },
    { name: "デキストロメトルファン（せき止め）", what: "かぜ薬・せき止め", words: ["デキストロメトルファン"], cards: ["デキストロメトルファン"] },
    { name: "抗ヒスタミン薬", what: "かぜ薬・鼻炎薬・睡眠改善薬", words: ["ジフェンヒドラミン", "クロルフェニラミン", "フェキソフェナジン", "ロラタジン", "セチリジン", "抗ヒスタミン"], cards: ["抗ヒスタミン薬", "ジフェンヒドラミン"] },
    { name: "胃酸を抑える薬（PPI）", what: "胃薬", words: ["オメプラゾール", "ランソプラゾール", "エソメプラゾール", "ラベプラゾール", "ボノプラザン"], cards: ["PPI", "胃薬PPI", "胃酸を止める薬"] },
    { name: "メラトニン", what: "眠りに関わるホルモン（サプリ）", words: ["メラトニン"], cards: ["メラトニン"] },
  ];
  // 精油・植物の名前（成分表示では「ラベンダー油」「ティーツリー葉油」「セイヨウハッカ油」などと書かれる）
  const OILS = {
    "ラベンダー": ["ラベンダー"], "ティーツリー": ["ティーツリー", "ティートリー", "ティートゥリー"], "ペパーミント": ["ペパーミント", "セイヨウハッカ", "ハッカ油"],
    "ユーカリプタス": ["ユーカリ"], "ローズマリー": ["ローズマリー", "マンネンロウ"], "オレンジ": ["オレンジ"], "レモン": ["レモン"], "ベルガモット": ["ベルガモット"],
    "グレープフルーツ": ["グレープフルーツ"], "ゼラニウム": ["ゼラニウム", "ニオイテンジクアオイ"], "ローズ": ["ダマスクバラ", "ローズ油", "バラ花油", "ローズ水"], "フランキンセンス": ["フランキンセンス", "乳香", "ニュウコウ"],
    "カモミール": ["カモミール", "カミツレ"], "イランイラン": ["イランイラン"], "サンダルウッド": ["サンダルウッド", "ビャクダン"], "クラリセージ": ["クラリセージ", "オニサルビア"],
    "シナモンバーク": ["シナモン", "ケイヒ"], "クローブ": ["クローブ", "チョウジ"], "ジンジャー": ["ジンジャー", "ショウキョウ"], "タイム": ["タイム", "タチジャコウソウ"],
    "オレガノ": ["オレガノ"], "バジル": ["バジル"], "パチョリ": ["パチョリ"], "ベチバー": ["ベチバー", "ベチベル"], "ジャスミン": ["ジャスミン"], "ネロリ": ["ネロリ", "ダイダイ花"],
    "スペアミント": ["スペアミント", "ミドリハッカ"], "ライム": ["ライム"], "シトロネラ": ["シトロネラ"], "ヒノキ": ["ヒノキ"], "マヌカ": ["マヌカ"], "ターメリック": ["ターメリック", "ウコン"],
    "ヘリクリサム": ["ヘリクリサム"], "ミルラ": ["ミルラ", "没薬"], "カルダモン": ["カルダモン"], "コリアンダー": ["コリアンダー"], "フェンネル": ["フェンネル", "ウイキョウ"],
  };
  const MAXDIST = n => n >= 9 ? 2 : n >= 5 ? 1 : 0;

  // ---- 文字のそろえ方（全角・半角、長音の読みまちがいなど） ----
  const norm = s => String(s || "").normalize("NFKC")
    .replace(/[\s　]+/g, "")
    .replace(/(?<=[゠-ヿ])[一ｰ‐−―ー-](?=[゠-ヿ]|$)/g, "ー")   // カタカナの間の「一」は長音
    .replace(/[（]/g, "(").replace(/[）]/g, ")")
    .toUpperCase();
  const lev = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, cur[j]); }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  };
  // 文章の中に、言葉が（読みまちがいを少し許して）出てくるか
  const find = (text, word) => {
    const w = norm(word);
    if (text.includes(w)) return { exact: true };
    const d = MAXDIST(w.length); if (!d) return null;
    for (let L = w.length - d; L <= w.length + d; L++)
      for (let i = 0; i + L <= text.length; i++) {
        const seg = text.slice(i, i + L);
        if (seg[0] !== w[0] && seg[seg.length - 1] !== w[w.length - 1]) continue;   // 速くするため：先頭か末尾は合っているものだけ
        if (lev(seg, w, d) <= d) return { exact: false, seen: seg };
      }
    return null;
  };

  // ---- データ ----
  let S = [], Y = [];
  const load = async () => {
    const v = Date.now().toString().slice(0, -5);
    [S, Y] = await Promise.all(["data/seiyu.json", "data/yugai.json"].map(u => fetch(u + "?v=" + v).then(r => r.json())));
  };
  const cardsFor = (entry) => {
    const set = new Set(entry.cards || []);
    const extra = (entry.text || []);
    return Y.filter(e => (e.ingredients || []).some(i => set.has(i)) || extra.some(t => (e.title + e.summary).includes(t)));
  };

  function analyze(raw) {
    const text = norm(raw);
    const hits = [];
    for (const e of LEX) {
      let m = null, word = null;
      for (const w of e.words) { const r = find(text, w); if (r) { m = r; word = w; if (r.exact) break; } }
      if (!m) continue;
      const cards = cardsFor(e);
      hits.push({ kind: "yugai", name: e.name, what: e.what, word, fuzzy: !m.exact, seen: m.seen, cards });
    }
    for (const [oil, words] of Object.entries(OILS)) {
      let m = null, word = null;
      for (const w of words) { const r = find(text, w); if (r) { m = r; word = w; if (r.exact) break; } }
      if (!m) continue;
      const cards = S.filter(e => (e.oils || []).includes(oil) || (oil === "カモミール" && (e.oils || []).includes("ローマンカモミール")));
      hits.push({ kind: "seiyu", name: oil, what: "精油・植物の成分", word, fuzzy: !m.exact, seen: m.seen, cards });
    }
    return hits;
  }

  // ---- 表示 ----
  const tile = e => `<a class="ah-card" href="index.html?card=${e.id}"><img src="${esc(e.image)}" alt="" loading="lazy"><span>${esc(e.title || e.topic)}</span></a>`;
  function renderResults(raw) {
    const hits = analyze(raw);
    const box = $("#ahResult");
    if (!norm(raw)) { box.innerHTML = ""; return; }
    const block = (h) => `<div class="ah-hit ${h.kind}">
        <div class="ah-hit-head"><b>${esc(h.name)}</b><em>${h.cards.length ? `研究 ${h.cards.length}本` : "研究カードはまだありません"}</em></div>
        <p class="ah-what">${esc(h.what)}${h.fuzzy ? `<span class="ah-fuzzy">「${esc(h.seen)}」を「${esc(h.word)}」と読みました</span>` : ""}</p>
        ${h.cards.length ? `<div class="ah-cards">${h.cards.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map(tile).join("")}</div>
          ${h.cards.length > 4 ? `<a class="ah-more" href="index.html?q=${encodeURIComponent(h.kind === "seiyu" ? h.name : (h.cards[0].ingredients || [])[0] || h.name)}#${h.kind}">この成分の研究をすべて見る（${h.cards.length}本）→</a>` : ""}` : ""}
      </div>`;
    const yg = hits.filter(h => h.kind === "yugai"), sy = hits.filter(h => h.kind === "seiyu");
    box.innerHTML = hits.length ? `
      ${yg.length ? `<h2 class="ah-h">研究がある成分（${yg.length}）</h2>${yg.map(block).join("")}` : ""}
      ${sy.length ? `<h2 class="ah-h">入っている精油・植物（${sy.length}）</h2>${sy.map(block).join("")}` : ""}
      <p class="ah-note">成分の名前が研究に出てくるというだけで、この商品が体に悪いという意味ではありません。研究の多くは量や使い方が日常と違います。気になるときは、それぞれの研究カードで「わかったこと」と「ここに注意」を確かめてください。</p>`
      : `<p class="ah-empty">研究カードに出てくる成分は見つかりませんでした。成分表示の全体が入っているか、読みまちがいがないか確かめてみてください。</p>`;
  }

  // ---- 写真から読む（Tesseract.js） ----
  let worker = null;
  const loadScript = src => new Promise((ok, ng) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
  // 読みやすいように、縮小・白黒・コントラストを上げてから読む
  const prep = file => new Promise(ok => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 2000 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const y = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]; const v = Math.max(0, Math.min(255, (y - 128) * 1.5 + 128)); p[i] = p[i + 1] = p[i + 2] = v; }
      g.putImageData(d, 0, 0); URL.revokeObjectURL(img.src); ok(c);
    };
    img.src = URL.createObjectURL(file);
  });
  async function readPhoto(file) {
    const st = $("#ahStatus");
    try {
      st.hidden = false;
      if (!window.Tesseract) { st.textContent = "読み取りの準備をしています（初回だけ少し時間がかかります）…"; await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"); }
      if (!worker) { st.textContent = "日本語の読み取りデータを読み込んでいます（初回だけ）…"; worker = await Tesseract.createWorker("jpn"); }
      st.textContent = "写真の文字を読んでいます…";
      const canvas = await prep(file);
      const { data } = await worker.recognize(canvas);
      const t = $("#ahText"); t.value = (t.value ? t.value + "\n" : "") + data.text.replace(/[ \t]+/g, "");
      st.textContent = "読み取りました。まちがっている所があれば、下の文字を直すと結果も変わります。";
      renderResults(t.value);
    } catch (e) { st.textContent = "写真から読み取れませんでした。電波のよい所でもう一度試すか、スマホの文字読み取りでコピーして貼り付けてください。"; console.error(e); }
  }

  // ---- 入口 ----
  load().then(() => {
    const t = $("#ahText");
    let timer; t.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => renderResults(t.value), 250); });
    $("#ahPaste").addEventListener("click", async () => { try { const s = await navigator.clipboard.readText(); if (s) { t.value = s; renderResults(s); } } catch { t.focus(); } });
    $("#ahPhoto").addEventListener("change", e => { const f = e.target.files[0]; if (f) readPhoto(f); e.target.value = ""; });
    $("#ahSample").addEventListener("click", () => { t.value = "全成分：水、グリセリン、BG、ラウレス硫酸Na、コカミドプロピルベタイン、ラベンダー油、ティーツリー葉油、香料、メチルパラベン、フェノキシエタノール、酸化チタン"; renderResults(t.value); });
    $("#ahClear").addEventListener("click", () => { t.value = ""; renderResults(""); $("#ahStatus").hidden = true; });
  });
})();
