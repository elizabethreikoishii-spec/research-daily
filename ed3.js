/* ed3.js — 編集者ロジックの図解レンダラ（試作 v2）
   data/visual3.json を読み、研究ごとに必要なブロックだけを並べる。
   固定の見出しテンプレートにはせず、見出しは研究ごとに決める（省略も可）。
   図には根拠の種別（論文で確認／一般知識／研究者の仮説）を添える。 */
(function () {
  const ED = {};
  let ASSETS = null, SUBS = {};

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const asset = id => (ASSETS && ASSETS.byId[id]) || null;
  const srcOf = id => { const a = asset(id); return a ? a.file.replace("assets/sci/", "assets/sci-c/") : ""; };

  ED.load = async function () {
    if (ASSETS) return;
    const [j, sub] = await Promise.all([
      (await fetch("data/sci_assets.json")).json(),
      fetch("data/substances.json").then(r => r.ok ? r.json() : {}).catch(() => ({})),
    ]);
    ASSETS = { byId: {} };
    (j.assets || []).forEach(a => { ASSETS.byId[a.id] = a; });
    SUBS = sub || {};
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

  /* 実験方法・研究デザインの共通図解ライブラリ。
     論文ごとに描き直さず、ここから選んで使う。実測値は含めない（説明専用）。 */
  const tank = inner => '<rect x="8" y="12" width="44" height="30" rx="2.5" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.4"/>' + inner;
  const fishR = (x, y, c) => `<g fill="${c || "#5b7f94"}"><path d="M${x} ${y} q6 -4 12 0 q-6 4 -12 0z"/><path d="M${x + 12} ${y} l4 -3 v6z"/></g>`;
  const dishS = (x, y, r, zone) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#efebe3" stroke="#cfc5bb" stroke-width="1.2"/>` +
    (zone ? `<circle cx="${x}" cy="${y}" r="${zone}" fill="#fbfaf7"/>` : "") +
    `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="#b0a79c" stroke-width="0.9"/>`;
  const wells = (x, y, n, filled) => { let o = ""; for (let i = 0; i < n; i++) o += `<circle cx="${x + i * 9}" cy="${y}" r="3.6" fill="${i < filled ? "#cfd8c9" : "#f6f4ef"}" stroke="#b9bdae" stroke-width="0.9"/>`; return o; };
  const personS = (x, y, c) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/><path d="M${x - 4} ${y + 10} q4 -6.4 8 0z" fill="${c}"/>`;

  const METHOD = {
    "disc-diffusion": ["ディスク拡散法", `${dishS(17, 22, 11, 7)}${dishS(43, 22, 11, 0)}<text x="30" y="40" text-anchor="middle" font-size="4.4" fill="#6b5a5f">菌が育たない輪の</text><text x="30" y="46" text-anchor="middle" font-size="4.4" fill="#6b5a5f">大きさを測る</text>`],
    "mic": ["最小発育阻止濃度（MIC）", `${wells(12, 22, 5, 2)}<text x="30" y="34" text-anchor="middle" font-size="4.6" fill="#6b5a5f">薄め方を変えた列で</text><text x="30" y="41" text-anchor="middle" font-size="4.6" fill="#6b5a5f">菌が増えない最小の濃さ</text>`],
    "mbc": ["最小殺菌濃度（MBC）", `${wells(12, 20, 5, 1)}${dishS(44, 36, 9, 7)}<text x="26" y="45" text-anchor="middle" font-size="4.6" fill="#6b5a5f">菌が死ぬ最小の濃さ</text>`],
    "viability": ["細胞の生存率", `<rect x="10" y="12" width="40" height="22" rx="3" fill="#f2f6f3" stroke="#c6d2c7" stroke-width="1.2"/><circle cx="20" cy="23" r="3.4" fill="#8fae96"/><circle cx="30" cy="23" r="3.4" fill="#8fae96"/><circle cx="40" cy="23" r="3.4" fill="#ddd6cf"/><text x="30" y="43" text-anchor="middle" font-size="4.6" fill="#6b5a5f">曝露後に生きている細胞を数える</text>`],
    "cell-cycle": ["細胞周期の解析", `<circle cx="30" cy="24" r="13" fill="none" stroke="#c6cbd6" stroke-width="3"/><path d="M30 11 a13 13 0 0 1 11.3 6.5" fill="none" stroke="#9b7e86" stroke-width="3"/><text x="30" y="27" text-anchor="middle" font-size="5" fill="#6b5a5f">G2/M</text><text x="30" y="45" text-anchor="middle" font-size="4.6" fill="#6b5a5f">どの段階で止まったかを調べる</text>`],
    "virus-titer": ["ウイルスの感染価", `<circle cx="18" cy="22" r="5" fill="#b89aa6"/><circle cx="18" cy="22" r="2" fill="#fff"/><path d="M27 22 h8" stroke="#9b8e92" stroke-width="1.2"/><path d="M33 19 l3 3 l-3 3" fill="none" stroke="#9b8e92" stroke-width="1.2"/><rect x="38" y="14" width="14" height="16" rx="2" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.1"/><text x="30" y="43" text-anchor="middle" font-size="4.6" fill="#6b5a5f">残った感染力の強さを測る</text>`],
    "em": ["電子顕微鏡での観察", `<circle cx="22" cy="23" r="7" fill="none" stroke="#9b8e92" stroke-width="1.4"/><circle cx="22" cy="23" r="3" fill="#c3b7bb"/><path d="M38 17 q5 6 0 12 q-5 -6 0 -12z" fill="#d8c6cc"/><text x="30" y="43" text-anchor="middle" font-size="4.6" fill="#6b5a5f">形のくずれを見る</text>`],
    "novel": ["新しい水槽での探索", tank(`<line x1="8" y1="27" x2="52" y2="27" stroke="#b9ccd6" stroke-width="0.9" stroke-dasharray="2.5 2.5"/>${fishR(22, 34)}`)],
    "social": ["仲間への接近", tank(`<line x1="34" y1="12" x2="34" y2="42" stroke="#b9ccd6" stroke-width="1.2" stroke-dasharray="2 2"/>${fishR(16, 28)}${fishR(38, 22, "#9bb3c0")}${fishR(38, 34, "#9bb3c0")}`)],
    "mirror": ["鏡に映る自分への反応", tank(`<line x1="42" y1="12" x2="42" y2="42" stroke="#8aa5b4" stroke-width="2"/>${fishR(20, 27)}`)],
    "avoid": ["いやな経験を避ける学習", tank(`<rect x="38" y="12" width="14" height="30" fill="#f3e3e6"/>${fishR(14, 27)}<path d="M34 20 l-5 7 h4 l-4 7" stroke="#c2697f" stroke-width="1.3" fill="none"/>`)],
  };
  /* ランダム化比較試験は人を描くので別に組み立てる */
  METHOD["rct"] = ["ランダム化（無作為な群分け）", `${personS(14, 16, "#b58795")}${personS(14, 32, "#8c9aa6")}<path d="M24 24 h8 M30 18 h8 M30 30 h8" stroke="#c0b7b2" stroke-width="1.1" fill="none"/>${personS(46, 16, "#b58795")}${personS(46, 32, "#8c9aa6")}<text x="30" y="47" text-anchor="middle" font-size="4.4" fill="#6b5a5f">偶然で群を決め、もとの違いを散らす</text>`];
  METHOD["cohort"] = ["コホート研究", `${personS(14, 20, "#8c9aa6")}<path d="M24 24 h26" stroke="#c0b7b2" stroke-width="1.1"/><path d="M46 20 l5 4 l-5 4" fill="none" stroke="#c0b7b2" stroke-width="1.1"/><text x="32" y="40" text-anchor="middle" font-size="4.6" fill="#6b5a5f">先に集めて、あとを追う</text>`];
  METHOD["case-control"] = ["症例対照研究", `${personS(16, 18, "#b58795")}${personS(44, 18, "#8c9aa6")}<path d="M30 34 v-8" stroke="#c0b7b2" stroke-width="1.1"/><text x="30" y="43" text-anchor="middle" font-size="4.6" fill="#6b5a5f">病気の人とそうでない人を、あとから比べる</text>`];
  METHOD["cross-sectional"] = ["横断研究", `${personS(14, 20, "#8c9aa6")}${personS(30, 20, "#8c9aa6")}${personS(46, 20, "#8c9aa6")}<line x1="8" y1="34" x2="52" y2="34" stroke="#c0b7b2" stroke-width="1.1"/><text x="30" y="44" text-anchor="middle" font-size="4.6" fill="#6b5a5f">ある一時点をまとめて見る</text>`];
  METHOD["review"] = ["複数の研究をまとめる", `<rect x="10" y="14" width="12" height="16" rx="1.6" fill="#f4f1ec" stroke="#cfc5bb" stroke-width="1"/><rect x="24" y="14" width="12" height="16" rx="1.6" fill="#f4f1ec" stroke="#cfc5bb" stroke-width="1"/><rect x="38" y="14" width="12" height="16" rx="1.6" fill="#f4f1ec" stroke="#cfc5bb" stroke-width="1"/><path d="M30 34 v5" stroke="#c0b7b2" stroke-width="1.1"/><text x="30" y="46" text-anchor="middle" font-size="4.6" fill="#6b5a5f">研究を集めて整理する</text>`];

  /* 身近な製品のアイコン。「この物質は何に入っているか」を示すための共通ライブラリ。
     どの物質にも同じ形式で付けられるよう、物質ごとに描き分けない。 */
  const DAILY = {
    "foam-tray": ["発泡スチロールの食品トレー", '<rect x="8" y="18" width="44" height="18" rx="3" fill="#f3f1ec" stroke="#c9c2b8" stroke-width="1.4"/><rect x="12" y="21" width="36" height="12" rx="2" fill="#fbfaf8"/><path d="M14 27 h32" stroke="#e2ded6" stroke-width="1"/>'],
    "cup-lid": ["使い捨てカップのふた", '<path d="M20 38 l2 -14 h16 l2 14z" fill="#f7f5f1" stroke="#c9c2b8" stroke-width="1.2"/><path d="M15 24 q15 -12 30 0z" fill="#fbfaf8" stroke="#c9c2b8" stroke-width="1.3"/><ellipse cx="30" cy="24" rx="15" ry="2.6" fill="#e8e4dd" stroke="#c9c2b8" stroke-width="1.2"/><rect x="33" y="14" width="4" height="5" rx="1" fill="#c9c2b8"/>'],
    "cushioning": ["緩衝材・梱包材", '<rect x="10" y="16" width="40" height="22" rx="3" fill="#f3f1ec" stroke="#c9c2b8" stroke-width="1.3"/><circle cx="19" cy="23" r="3.2" fill="#fff" stroke="#d8d2c8" stroke-width="1"/><circle cx="30" cy="23" r="3.2" fill="#fff" stroke="#d8d2c8" stroke-width="1"/><circle cx="41" cy="23" r="3.2" fill="#fff" stroke="#d8d2c8" stroke-width="1"/><circle cx="24" cy="31" r="3.2" fill="#fff" stroke="#d8d2c8" stroke-width="1"/><circle cx="35" cy="31" r="3.2" fill="#fff" stroke="#d8d2c8" stroke-width="1"/>'],
    "instant-noodle": ["カップ麺などの容器", '<path d="M16 18 l4 20 h20 l4 -20z" fill="#f3f1ec" stroke="#c9c2b8" stroke-width="1.3"/><rect x="14" y="14" width="32" height="5" rx="2" fill="#e8e4dd" stroke="#c9c2b8" stroke-width="1.2"/>'],
    "receipt": ["レシートの感熱紙", '<path d="M20 12 h20 v26 l-4 -2 l-4 2 l-4 -2 l-4 2 l-4 -2z" fill="#fbfaf8" stroke="#c9c2b8" stroke-width="1.3"/><path d="M24 19 h12 M24 24 h12 M24 29 h8" stroke="#d8d2c8" stroke-width="1.2"/>'],
    "can-lining": ["缶詰・缶飲料の内側", '<rect x="20" y="14" width="20" height="24" rx="3" fill="#eceae4" stroke="#c9c2b8" stroke-width="1.3"/><ellipse cx="30" cy="14" rx="10" ry="3" fill="#f6f4ef" stroke="#c9c2b8" stroke-width="1.2"/><path d="M24 20 v12" stroke="#d9a04a" stroke-width="1.6"/>'],
    "poly-bottle": ["かたい透明なプラスチック容器", '<path d="M26 12 h8 v4 q6 3 6 9 v11 q0 2 -2 2 h-16 q-2 0 -2 -2 v-11 q0 -6 6 -9z" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.3"/><rect x="26" y="9" width="8" height="4" rx="1" fill="#d7e3ea"/>'],
    "food-wrap": ["食品の包装・ラップ", '<rect x="12" y="18" width="36" height="18" rx="4" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.3"/><path d="M12 24 q9 -4 18 0 q9 4 18 0" fill="none" stroke="#cfe0e8" stroke-width="1.4"/>'],
    "floor": ["ビニールの床材", '<rect x="9" y="20" width="42" height="16" rx="2" fill="#f1ece6" stroke="#c9c2b8" stroke-width="1.3"/><path d="M23 20 v16 M37 20 v16 M9 28 h42" stroke="#ddd5cb" stroke-width="1.1"/>'],
    "cosmetics": ["化粧品・香料入りの製品", '<rect x="22" y="18" width="16" height="20" rx="3" fill="#f5eef0" stroke="#d8c3ca" stroke-width="1.3"/><rect x="27" y="12" width="6" height="6" rx="1.4" fill="#d8c3ca"/><path d="M26 25 h8" stroke="#d8c3ca" stroke-width="1.2"/>'],
    "old-paint": ["古い塗料", '<rect x="18" y="20" width="24" height="18" rx="2" fill="#eceae4" stroke="#c9c2b8" stroke-width="1.3"/><path d="M18 20 q12 -8 24 0" fill="none" stroke="#c9c2b8" stroke-width="1.3"/><rect x="20" y="26" width="20" height="10" fill="#c2697f" opacity=".45"/>'],
    "old-pipe": ["古い水道管", '<path d="M10 22 h18 v10 h-18z" fill="#e4e2dd" stroke="#bdb6ac" stroke-width="1.3"/><path d="M28 18 h10 v18 h-10z" fill="#edebe6" stroke="#bdb6ac" stroke-width="1.3"/><path d="M38 22 h12 v10 h-12z" fill="#e4e2dd" stroke="#bdb6ac" stroke-width="1.3"/>'],
    "soil-dust": ["土やほこり", '<path d="M8 34 q10 -8 22 -2 q12 6 22 -2 v8 h-44z" fill="#e6ddd1" stroke="#cbbfae" stroke-width="1.2"/><circle cx="20" cy="22" r="2" fill="#cbbfae"/><circle cx="33" cy="18" r="1.6" fill="#cbbfae"/><circle cx="42" cy="24" r="1.8" fill="#cbbfae"/>'],
    "sweets": ["菓子・清涼飲料", '<rect x="14" y="20" width="14" height="18" rx="2" fill="#f6efdc" stroke="#d9c89a" stroke-width="1.3"/><path d="M34 20 h12 l-2 18 h-8z" fill="#f6efdc" stroke="#d9c89a" stroke-width="1.3"/><path d="M16 26 h10 M36 26 h8" stroke="#d9a04a" stroke-width="1.4"/>'],
    "pickles": ["漬物・たくあんなど", '<ellipse cx="30" cy="27" rx="16" ry="11" fill="#f6efdc" stroke="#d9c89a" stroke-width="1.3"/><path d="M22 27 h16" stroke="#d9a04a" stroke-width="1.4"/>'],
    "nonstick-pan": ["フッ素加工の調理器具", '<ellipse cx="26" cy="27" rx="14" ry="8" fill="#e9e6e0" stroke="#bdb6ac" stroke-width="1.3"/><ellipse cx="26" cy="26" rx="10" ry="5" fill="#cfcbc3"/><path d="M40 27 h12" stroke="#bdb6ac" stroke-width="2.4"/>'],
    "waterproof": ["防水・撥水加工の衣類", '<path d="M22 14 l-9 5 l3 6 l3 -1.5 v14 h22 v-14 l3 1.5 l3 -6 l-9 -5z" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.3"/><circle cx="26" cy="22" r="1.6" fill="#b9ccd6"/><circle cx="33" cy="26" r="1.6" fill="#b9ccd6"/>'],
    "grease-paper": ["耐油紙・食品の包み紙", '<path d="M12 32 l12 -18 h24 l-12 18z" fill="#f6f2e9" stroke="#cfc5b4" stroke-width="1.3"/><path d="M12 32 h24 l12 -18" fill="none" stroke="#cfc5b4" stroke-width="1.2"/>'],
    "tap-water": ["飲み水", '<path d="M14 18 h12 v4 h-6 v6 h10" fill="none" stroke="#b9ccd6" stroke-width="2.2"/><path d="M30 30 q5 6 0 9 q-5 -3 0 -9z" fill="#cfe0e8"/><rect x="34" y="30" width="12" height="9" rx="2" fill="#eef4f7" stroke="#b9ccd6" stroke-width="1.2"/>'],
  };
  function dailySvg(key) {
    const d = DAILY[key];
    return d ? `<svg viewBox="0 0 60 50" role="img" aria-label="${esc(d[0])}">${d[1]}</svg>` : "";
  }

  function methodsSvg(keys) {
    return `<div class="e3-tests${keys.length === 1 ? " e3-tests-1" : ""}">${keys.map(k => {
      const m = METHOD[k]; if (!m) return "";
      return `<div class="e3-test"><svg viewBox="0 0 60 50" role="img" aria-label="${esc(m[0])}">${m[1]}</svg><b>${esc(m[0])}</b></div>`;
    }).join("")}</div>`;
  }

  const DRAW = { "cerebellum-layers": cerebellumLayers, "cell-density": cellDensity, "ovary-stages": ovaryStages, "disc-zone": discZone, "sibling-compare": siblingCompare };
  function fig(id, mark, cls) { return DRAW[id] ? `<span class="e3-art ${cls || ""}">${DRAW[id]()}</span>` : art(id, mark, cls); }

  /* ── ブロック ───────────────────────── */

  const B = {};

  B.glossary = b => `<ul class="e3-what">${b.items.map(w => {
      const d = w.sub && SUBS[w.sub] ? SUBS[w.sub] : null;
      const term = w.term || (d && d.name) || "";
      const text = w.text || (d && d.def) || "";
      const items = w.where || (d && d.items) || null;
      const dnote = w.wherenote || (d && d.note) || "";
      const art = w.art ? fig(w.art, w.mark, w.mark || DRAW[w.art] ? "e3-art-md" : "e3-art-sm") : "";
      const where = items && items.length ? `<details class="e3-where"><summary>どこに入っている？</summary>
          <div class="e3-where-grid">${items.map(i => `<div class="e3-where-item">${dailySvg(i.icon)}
            <b>${esc(i.label)}</b>${i.where ? `<span>${esc(i.where)}</span>` : ""}</div>`).join("")}</div>
          ${dnote ? `<p class="e3-note">${esc(dnote)}</p>` : ""}</details>` : "";
      return `<li class="${art ? "" : "e3-what-noart"}">${art}
        <div><b>${esc(term)}</b><p>${esc(text)}</p>${where}</div></li>`;
    }).join("")}</ul>`;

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

  /* 回帰係数・オッズ比など：基準線（0や1）からの位置と信頼区間で示す */
  B.forest = b => {
    const base = b.base === undefined ? 0 : b.base;
    const lo = b.min, hi = b.max, span = hi - lo;
    const pos = v => ((v - lo) / span * 100);
    return `<div class="e3-forest">
      ${b.items.map(i => `<div class="e3-fr">
        <span class="e3-fr-lab">${esc(i.label)}</span>
        <span class="e3-fr-track">
          <span class="e3-fr-base" style="left:${pos(base).toFixed(1)}%"></span>
          ${i.lo !== undefined ? `<span class="e3-fr-ci" style="left:${pos(i.lo).toFixed(1)}%;width:${(pos(i.hi) - pos(i.lo)).toFixed(1)}%"></span>` : ""}
          <span class="e3-fr-dot" style="left:${pos(i.value).toFixed(1)}%"></span>
        </span>
        <span class="e3-fr-val">${esc(i.value > 0 && base === 0 ? "+" + i.value : i.value)}</span></div>`).join("")}
      <p class="e3-fr-axis"><span>${esc(lo)}</span><span>基準 ${esc(base)}</span><span>${esc(hi)}</span></p>
      <p class="e3-note">${esc(b.axis || (base === 0 ? "0より右は正の関連、左は負の関連です。" : "1をまたぐ場合、関連の向きははっきりしません。"))}</p>
    </div>`;
  };

  /* 研究の流れを時間軸で示す（分かっている情報だけを置く） */
  B.timeline = b => `<div class="e3-tl">${b.items.map(i => `<div class="e3-tl-item">
      <span class="e3-tl-time">${esc(i.time)}</span><span class="e3-tl-dot"></span>
      <span class="e3-tl-body"><b>${esc(i.label)}</b>${i.sub ? `<i>${esc(i.sub)}</i>` : ""}</span></div>`).join("")}</div>`;

  /* 参加者の人数など、分かっている数値だけを大きく出す */
  B.facts = b => `<div class="e3-facts">${b.items.map(i => `<div class="e3-fact">
      <b>${esc(i.value)}</b><span>${esc(i.label)}</span></div>`).join("")}</div>`;

  B.methods = b => methodsSvg(b.items);
  B.tests = B.methods;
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
