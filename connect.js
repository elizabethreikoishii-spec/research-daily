// RESEARCH CONNECTION：精油の研究と身近な化学物質の研究を「体の仕組み」でつなぐ（ブラウザで計算する）。
// 各カードの題名・話題・要約に出てくる言葉で、調べている体の仕組みを判定し、同じ仕組みを調べた反対側の研究を最大3本選ぶ。
// カードが増えても自動でつながる。有料のAPIは使わない。
(function (root) {
  const MECH = {"gut": {"name": "腸内細菌・腸のバリア", "desc": "腸の中の細菌のバランスや、腸の壁が異物を通さないはたらき", "words": ["腸内細菌", "腸内フローラ", "腸のバリア", "腸管", "腸の壁", "腸の細菌", "腸内環境", "大腸", "小腸", "腸炎", "腸の"]}, "oxid": {"name": "酸化ストレス", "desc": "体の中でできる活性酸素と、それを打ち消すしくみのつり合い", "words": ["酸化ストレス", "活性酸素", "抗酸化", "過酸化", "SOD", "グルタチオン"]}, "inflam": {"name": "炎症", "desc": "けがや刺激に反応して起きる体の防御反応（はれ・熱・炎症の物質）", "words": ["炎症", "サイトカイン", "IL-6", "IL-1", "TNF", "NF-κB", "COX-2"]}, "estrogen": {"name": "ホルモン・生殖", "desc": "女性ホルモン・男性ホルモンのはたらきと、生殖（卵巣・精巣・精子など）に関わるしくみ", "words": ["エストロゲン", "女性ホルモン", "卵巣", "子宮内膜", "月経", "生理", "更年期", "生殖", "精子", "不妊", "男性ホルモン", "テストステロン"]}, "thyroid": {"name": "甲状腺ホルモン", "desc": "代謝や成長を調整する甲状腺ホルモンのはたらき", "words": ["甲状腺"]}, "liver": {"name": "肝臓", "desc": "栄養の処理や、体に入った物質を分解するはたらき", "words": ["肝臓", "肝機能", "脂肪肝", "肝細胞", "ALT", "AST", "肝障害"]}, "kidney": {"name": "腎臓", "desc": "血液をろ過して、いらないものを尿に出すはたらき", "words": ["腎臓", "腎機能", "腎障害", "糸球体"]}, "brain": {"name": "脳・神経", "desc": "記憶や学習、神経の伝わり方に関わるしくみ", "words": ["神経", "記憶", "認知", "海馬", "学習", "脳の", "ドーパミン", "アセチルコリン", "神経細胞"]}, "stress": {"name": "ストレス・気分", "desc": "ストレスへの反応（コルチゾールなど）や、不安・気分の落ち込み", "words": ["ストレス", "コルチゾール", "不安", "気分の落ち込み", "うつ", "抑うつ", "自律神経", "リラックス"]}, "sleep": {"name": "睡眠", "desc": "眠りの質や、眠りと目覚めのリズム", "words": ["睡眠", "眠り", "不眠", "寝つき", "メラトニン"]}, "skin": {"name": "皮膚・肌のバリア", "desc": "肌のうるおいを保ち、外からの刺激を防ぐはたらき", "words": ["皮膚", "肌", "湿疹", "アトピー", "かゆみ", "皮膚炎", "表皮"]}, "immune": {"name": "免疫・アレルギー", "desc": "異物から体を守るはたらきと、それが過剰になるアレルギー", "words": ["免疫", "アレルギー", "喘息", "IgE", "マクロファージ", "T細胞"]}, "metab": {"name": "代謝・体重", "desc": "脂肪や糖の使い方、体重や血糖の調整", "words": ["肥満", "体重", "BMI", "脂肪", "血糖", "インスリン", "糖尿病", "代謝", "コレステロール", "中性脂肪"]}, "heart": {"name": "心臓・血管", "desc": "血圧や血管のしなやかさ、心臓のはたらき", "words": ["血圧", "心臓", "血管", "動脈", "心拍"]}, "lung": {"name": "肺・呼吸", "desc": "空気の通り道と肺のはたらき", "words": ["肺", "呼吸", "気道", "気管支", "せき"]}, "cancer": {"name": "細胞の増え方・がん細胞", "desc": "細胞が増えたり、自ら死んだりするしくみ（がん細胞の研究を含む）", "words": ["がん", "腫瘍", "アポトーシス", "細胞死"]}, "develop": {"name": "胎児・子どもの発達", "desc": "おなかの中の赤ちゃんや子どもの成長・発達", "words": ["妊娠", "胎児", "胎盤", "出生", "新生児", "発達", "乳児", "妊婦"]}, "mito": {"name": "ミトコンドリア・細胞のエネルギー", "desc": "細胞の中でエネルギーをつくるしくみ", "words": ["ミトコンドリア", "ATP"]}, "pain": {"name": "痛み", "desc": "痛みの感じ方と、それを伝える神経のしくみ", "words": ["痛み", "鎮痛", "疼痛"]}};
  // 病原体などの名前に含まれる言葉で、仕組みを取り違えないように先に消しておく
  const NOISE = ["肺炎桿菌", "肺炎球菌", "肺炎", "腸球菌", "大腸菌", "腸チフス", "腸管出血性", "皮膚糸状菌", "増殖を抑", "菌の増殖", "菌が増", "カビの増殖"];
  const count = (s, w) => s.split(w).length - 1;

  const clean = s => NOISE.reduce((t, w) => t.split(w).join(""), String(s || ""));
  // 研究の「場面」。体の仕組みが違っても、同じ場面の研究は並べて読む値打ちがある（魚の餌、傷のケア、など）
  const SET = {
    fishfeed: { name: "えさに混ぜる研究", words: ["魚の餌", "魚のえさ", "餌に混ぜ", "えさに混ぜ", "飼料", "養殖", "ティラピア", "ニジマス", "コイ", "魚の成長"] },
    fishmodel: { name: "魚を使った実験", words: ["ゼブラフィッシュ", "稚魚", "メダカ", "魚の子"] },
    livestock: { name: "鶏・家畜", words: ["鶏", "ニワトリ", "豚", "牛の", "家畜", "ブロイラー"] },
    wound: { name: "傷のケア", words: ["傷の治り", "創傷", "傷口", "やけど", "褥瘡", "傷が閉じ"] },
    oral: { name: "口の中", words: ["歯", "口腔", "むし歯", "虫歯", "歯周", "口臭", "うがい"] },
    amr: { name: "薬の効きにくい菌", words: ["多剤耐性", "耐性菌", "MRSA", "薬が効きにく", "抗生物質が効き"] },
    biofilm: { name: "菌のぬめりの膜", words: ["バイオフィルム", "ぬめりの膜", "膜づくり"] },
    food: { name: "食品の保存・包装", words: ["食品の保存", "包装", "日持ち", "保存料として", "鮮度"] },
    inhale: { name: "吸って使う", words: ["吸入", "芳香浴", "ディフューザー", "香りをかが", "吸って"] },
    pregnancy: { name: "妊娠・赤ちゃん", words: ["妊娠中", "妊婦", "胎児", "母乳", "新生児"] },
  };
  function setsOf(e) {
    const hay = [e.title, e.topic, e.summary, e.detail].join(" ");
    const t = {};
    for (const k in SET) { const n = SET[k].words.reduce((a, w) => a + count(hay, w), 0); if (n) t[k] = Math.min(n, 3); }
    return t;
  }

  function tagsOf(e) {
    const head = clean([e.title, e.topic, e.summary].join(" ")), body = clean(e.detail);
    const t = {};
    for (const k in MECH) {
      const hh = k === "stress" ? head.split("酸化ストレス").join("") : head, bb = k === "stress" ? body.split("酸化ストレス").join("") : body;
      const h = MECH[k].words.reduce((a, w) => a + count(hh, w), 0), b = MECH[k].words.reduce((a, w) => a + count(bb, w), 0);
      if (h) t[k] = 2 * Math.min(h, 3) + .6 * Math.min(b, 4);   // 題名・要約に出てくる仕組みだけでつなぐ
    }
    return t;
  }
  function build(seiyu, yugai) {
    const TS = new Map(seiyu.map(e => [e.id, tagsOf(e)])), TY = new Map(yugai.map(e => [e.id, tagsOf(e)]));
    const N = seiyu.length + yugai.length, df = {};
    for (const t of [...TS.values(), ...TY.values()]) for (const k in t) df[k] = (df[k] || 0) + 1;
    const idf = {}; for (const k in MECH) idf[k] = Math.log(N / (1 + (df[k] || 0))) + .3;
    const meta = new Map([...seiyu, ...yugai].map(e => [e.id, { date: e.date, items: (e.oils || e.ingredients || []).join("・") }]));
    const pick = (Tsrc, Tdst) => {
      const out = {};
      for (const [a, ta] of Tsrc) {
        const ka = Object.keys(ta); if (!ka.length) continue;
        const cands = [];
        for (const [b, tb] of Tdst) {
          const sh = ka.filter(k => tb[k]); if (!sh.length) continue;
          const sc = sh.reduce((s, k) => s + idf[k] * Math.sqrt(ta[k] * tb[k]), 0);
          if (sc >= 4) cands.push([sc + (meta.get(b).date >= "2026-11-01" ? .15 : 0), b, sh.sort((x, y) => idf[y] * ta[y] * tb[y] - idf[x] * ta[x] * tb[x])]);
        }
        cands.sort((x, y) => (y[0] - x[0]) || (meta.get(y[1]).date > meta.get(x[1]).date ? 1 : -1));   // 同点なら新しい研究を先に
        const chosen = [], seenItems = new Set(), seenMech = {};
        for (const [, b, sh] of cands) {
          const it = meta.get(b).items;   // 同じオイル・同じ成分ばかり、同じ仕組みばかりにならないように
          if (it && seenItems.has(it)) continue;
          if ((seenMech[sh[0]] || 0) >= 2) continue;
          chosen.push({ id: b, mech: sh.slice(0, 2) }); seenItems.add(it); seenMech[sh[0]] = (seenMech[sh[0]] || 0) + 1;
          if (chosen.length >= 3) break;
        }
        if (chosen.length) out[a] = chosen;
      }
      return out;
    };
    // 同じ側どうし（精油⇔精油、化学物質⇔化学物質）は「場面」が同じものを並べる
    const SS = new Map(seiyu.map(e => [e.id, setsOf(e)])), SY = new Map(yugai.map(e => [e.id, setsOf(e)]));
    const dfs = {}; for (const t of [...SS.values(), ...SY.values()]) for (const k in t) dfs[k] = (dfs[k] || 0) + 1;
    const idfs = {}; for (const k in SET) idfs[k] = Math.log(N / (1 + (dfs[k] || 0))) + .3;
    const same = (S, T) => {
      const out = {};
      for (const [a, sa] of S) {
        const ka = Object.keys(sa); if (!ka.length) continue;
        const cands = [];
        for (const [b, sb] of S) {
          if (b === a) continue;
          const sh = ka.filter(k => sb[k]); if (!sh.length) continue;
          let sc = sh.reduce((x, k) => x + idfs[k] * Math.sqrt(sa[k] * sb[k]), 0);
          const ta = T.get(a) || {}, tb = T.get(b) || {};
          sc += Object.keys(ta).filter(k => tb[k]).length * .3;   // 体の仕組みも重なれば少し足す
          if (sc >= 1.6) cands.push([sc, b, sh.sort((x, y) => idfs[y] * sb[y] - idfs[x] * sb[x])]);
        }
        cands.sort((x, y) => (y[0] - x[0]) || (meta.get(y[1]).date > meta.get(x[1]).date ? 1 : -1));
        const chosen = [], seenItems = new Set();
        for (const [, b, sh] of cands) {
          const it = meta.get(b).items;
          if (it && seenItems.has(it)) continue;
          chosen.push({ id: b, set: sh.slice(0, 2) }); seenItems.add(it);
          if (chosen.length >= 3) break;
        }
        if (chosen.length) out[a] = chosen;
      }
      return out;
    };
    const mechanisms = {}; for (const k in MECH) mechanisms[k] = { name: MECH[k].name, desc: MECH[k].desc };
    const settings = {}; for (const k in SET) settings[k] = { name: SET[k].name };
    return { mechanisms, settings, links: { ...pick(TS, TY), ...pick(TY, TS) }, similar: { ...same(SS, TS), ...same(SY, TY) } };
  }
  const api = { build, tagsOf, setsOf, MECH, SET };
  if (typeof module !== "undefined") module.exports = api; else root.ResearchConnection = api;
})(typeof window !== "undefined" ? window : globalThis);
