"""RESEARCH CONNECTION：精油の研究と、身近な化学物質の研究を「体の仕組み」でつなぐ。
各カードの題名・要約・詳しい説明から、調べている体の仕組みを判定し、同じ仕組みを調べた反対側の研究を最大3本選ぶ。
出力：data/connections.json（サイトの各カードの下に「つながる研究」として出す）
使い方：python3 tools/connect/build.py [--show 件数]
有料のAPIは使わない（キーワードの判定だけ）。"""
import json, math, re, sys, os
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = lambda f: os.path.join(ROOT, "data", f)

# 体の仕組み：表示名・ひとこと説明（どちらの研究にも当てはまる中立の書き方）・判定に使う言葉
MECH = {
    "gut":      ("腸内細菌・腸のバリア", "腸の中の細菌のバランスや、腸の壁が異物を通さないはたらき", ["腸内細菌", "腸内フローラ", "腸のバリア", "腸管", "腸の壁", "腸の細菌", "腸内環境", "大腸", "小腸", "腸炎", "腸の"]),
    "oxid":     ("酸化ストレス", "体の中でできる活性酸素と、それを打ち消すしくみのつり合い", ["酸化ストレス", "活性酸素", "抗酸化", "過酸化", "SOD", "グルタチオン"]),
    "inflam":   ("炎症", "けがや刺激に反応して起きる体の防御反応（はれ・熱・炎症の物質）", ["炎症", "サイトカイン", "IL-6", "IL-1", "TNF", "NF-κB", "COX-2"]),
    "estrogen": ("ホルモン・生殖", "女性ホルモン・男性ホルモンのはたらきと、生殖（卵巣・精巣・精子など）に関わるしくみ", ["エストロゲン", "女性ホルモン", "卵巣", "子宮内膜", "月経", "生理", "更年期", "生殖", "精子", "不妊", "男性ホルモン", "テストステロン"]),
    "thyroid":  ("甲状腺ホルモン", "代謝や成長を調整する甲状腺ホルモンのはたらき", ["甲状腺"]),
    "liver":    ("肝臓", "栄養の処理や、体に入った物質を分解するはたらき", ["肝臓", "肝機能", "脂肪肝", "肝細胞", "ALT", "AST", "肝障害"]),
    "kidney":   ("腎臓", "血液をろ過して、いらないものを尿に出すはたらき", ["腎臓", "腎機能", "腎障害", "糸球体"]),
    "brain":    ("脳・神経", "記憶や学習、神経の伝わり方に関わるしくみ", ["神経", "記憶", "認知", "海馬", "学習", "脳の", "ドーパミン", "アセチルコリン", "神経細胞"]),
    "stress":   ("ストレス・気分", "ストレスへの反応（コルチゾールなど）や、不安・気分の落ち込み", ["ストレス", "コルチゾール", "不安", "気分の落ち込み", "うつ", "抑うつ", "自律神経", "リラックス"]),
    "sleep":    ("睡眠", "眠りの質や、眠りと目覚めのリズム", ["睡眠", "眠り", "不眠", "寝つき", "メラトニン"]),
    "skin":     ("皮膚・肌のバリア", "肌のうるおいを保ち、外からの刺激を防ぐはたらき", ["皮膚", "肌", "湿疹", "アトピー", "かゆみ", "皮膚炎", "表皮"]),
    "immune":   ("免疫・アレルギー", "異物から体を守るはたらきと、それが過剰になるアレルギー", ["免疫", "アレルギー", "喘息", "IgE", "マクロファージ", "T細胞"]),
    "metab":    ("代謝・体重", "脂肪や糖の使い方、体重や血糖の調整", ["肥満", "体重", "BMI", "脂肪", "血糖", "インスリン", "糖尿病", "代謝", "コレステロール", "中性脂肪"]),
    "heart":    ("心臓・血管", "血圧や血管のしなやかさ、心臓のはたらき", ["血圧", "心臓", "血管", "動脈", "心拍"]),
    "lung":     ("肺・呼吸", "空気の通り道と肺のはたらき", ["肺", "呼吸", "気道", "気管支", "せき"]),
    "cancer":   ("細胞の増え方・がん細胞", "細胞が増えたり、自ら死んだりするしくみ（がん細胞の研究を含む）", ["がん", "腫瘍", "アポトーシス", "細胞死"]),
    "develop":  ("胎児・子どもの発達", "おなかの中の赤ちゃんや子どもの成長・発達", ["妊娠", "胎児", "胎盤", "出生", "新生児", "発達", "乳児", "妊婦"]),
    "mito":     ("ミトコンドリア・細胞のエネルギー", "細胞の中でエネルギーをつくるしくみ", ["ミトコンドリア", "ATP"]),
    "pain":     ("痛み", "痛みの感じ方と、それを伝える神経のしくみ", ["痛み", "鎮痛", "疼痛"]),
}

# 病原体などの名前に含まれる言葉で、仕組みを取り違えないように先に消しておく
NOISE = ["肺炎桿菌", "肺炎球菌", "肺炎", "腸球菌", "大腸菌", "腸チフス", "腸管出血性", "皮膚糸状菌", "増殖を抑", "菌の増殖", "菌が増", "カビの増殖"]
def text_parts(e):
    head = " ".join(str(e.get(k) or "") for k in ("title", "topic", "summary"))
    body = str(e.get("detail") or "")
    for w in NOISE: head = head.replace(w, ""); body = body.replace(w, "")
    return head, body

def tags_of(e):
    head, body = text_parts(e)
    t = {}
    for k, (_, _, words) in MECH.items():
        hh, bb = (head.replace("酸化ストレス", ""), body.replace("酸化ストレス", "")) if k == "stress" else (head, body)
        h = sum(hh.count(w) for w in words); b = sum(bb.count(w) for w in words)
        if h: t[k] = 2.0 * min(h, 3) + 0.6 * min(b, 4)
    return t

def main():
    show = int(sys.argv[sys.argv.index("--show") + 1]) if "--show" in sys.argv else 0
    S = json.load(open(D("seiyu.json"))); Y = json.load(open(D("yugai.json")))
    TS = {e["id"]: tags_of(e) for e in S}; TY = {e["id"]: tags_of(e) for e in Y}
    N = len(S) + len(Y)
    df = Counter(k for t in list(TS.values()) + list(TY.values()) for k in t)
    idf = {k: math.log(N / (1 + df[k])) + .3 for k in MECH}
    date = {e["id"]: e["date"] for e in S + Y}
    items = {e["id"]: tuple(e.get("oils") or e.get("ingredients") or []) for e in S + Y}

    def score(ta, tb):
        shared = set(ta) & set(tb)
        sc = sum(idf[k] * math.sqrt(ta[k] * tb[k]) for k in shared)
        return sc, sorted(shared, key=lambda k: -idf[k] * ta[k] * tb[k])

    def pick(src, T_src, T_dst, n=3, min_score=4.0):
        out = {}
        for a, ta in T_src.items():
            if not ta: continue
            cands = []
            for b, tb in T_dst.items():
                sc, sh = score(ta, tb)
                if sc >= min_score: cands.append((sc + (0.15 if date[b] >= "2026-11-01" else 0), b, sh))
            cands.sort(reverse=True)
            chosen, seen_items, seen_mech = [], set(), Counter()
            for sc, b, sh in cands:
                # 同じオイル・同じ成分ばかり、同じ仕組みばかりにならないように
                if items[b] and items[b] in seen_items: continue
                if seen_mech[sh[0]] >= 2: continue
                chosen.append({"id": b, "mech": sh[:2]}); seen_items.add(items[b]); seen_mech[sh[0]] += 1
                if len(chosen) >= n: break
            if chosen: out[a] = chosen
        return out

    links = {**pick("seiyu", TS, TY), **pick("yugai", TY, TS)}
    res = {"version": 1, "mechanisms": {k: {"name": v[0], "desc": v[1]} for k, v in MECH.items()}, "links": links}
    json.dump(res, open(D("connections.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    cover_s = sum(1 for e in S if e["id"] in links); cover_y = sum(1 for e in Y if e["id"] in links)
    print(f"つながりのあるカード：精油 {cover_s}/{len(S)}、化学物質 {cover_y}/{len(Y)}")
    print("仕組みごとのカード数：", {MECH[k][0]: df[k] for k in sorted(df, key=lambda k: -df[k])})
    if show:
        byid = {e["id"]: e for e in S + Y}
        import random; random.seed(1)
        for a in random.sample(list(links), show):
            print("\n■", byid[a]["title"], f"［{', '.join(MECH[k][0] for k in (TS.get(a) or TY.get(a)))}］")
            for l in links[a]: print("  →", byid[l["id"]]["title"], "｜", "・".join(MECH[k][0] for k in l["mech"]))

if __name__ == "__main__":
    main()
