#!/usr/bin/env python3
"""図解データ（data/visual.json の v2）を機械的に点検する。
使い方: python3 tools/check_visual.py [visual.json] [abstracts.json]
  abstracts.json = {"<id>": "英語の要旨（または本文の該当部分）"}（任意）
点検すること:
  - 型・部品・イラスト名・色名が決まりの中か
  - 文字数の上限
  - 図の中の数字が、要旨・カードの文字・要約/解説のどこかに出てくるか（出てこない数字は「出典不明」として報告）
問題があれば一覧を出し、終了コード 1。"""
import json, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vis = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, "data/visual.json")))
abst = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
cards = {e["id"]: e for f in ("seiyu.json", "yugai.json") for e in json.load(open(os.path.join(R, "data", f)))}
js = open(os.path.join(R, "illus.js")).read()
ARTS = set(re.findall(r"\bA\.(\w+) = ", js))
# 科学イラスト素材（data/sci_assets.json）の id も使える。部位名（anchors）もここから
REG = {a["id"]: a for a in json.load(open(os.path.join(R, "data/sci_assets.json")))["assets"]} if os.path.exists(os.path.join(R, "data/sci_assets.json")) else {}
OLD = {a["replaces"]: a for a in REG.values() if a.get("replaces")}
ARTS |= set(REG)
CELLAT = {"membrane", "nucleus", "dna", "mitochondria", "cytoplasm", "surface", "protein", "outside"}
TINTS = {"teal", "blue", "violet", "amber", "rose", "coral", "olive", "brown", "slate", "sea"}
KINDS = {"pair", "bars", "ranking", "route", "cohort", "review", "mechanism", "explainer", "method", "highlight", "scale", "bodymap", "cellmap", "pathway", "conditions", "scene", "bignum"}
TYPES = {"compare", "change", "metric", "design", "review", "route", "mechanism"}
EVI = {"試験管", "動物", "人", "まとめ", "測定"}
LIM = {"headline": 34, "label": 16, "sub": 22, "valueNote": 14, "heroNote": 120, "caution": 90}
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
def norm(s): return s.replace(",", "").replace("，", "")
problems = []
def walk(x, path, out):
    if isinstance(x, dict):
        for k, v in x.items(): walk(v, f"{path}.{k}", out)
    elif isinstance(x, list):
        for i, v in enumerate(x): walk(v, f"{path}[{i}]", out)
    else: out.append((path, x))
for vid, v in vis.items():
    if v.get("v") != 2: continue
    P = lambda m: problems.append(f"{vid}: {m}")
    if vid not in cards: P("カードが見つからない id")
    if v.get("type") not in TYPES: P(f"type が不明 {v.get('type')}")
    if v.get("evidence") not in EVI: P(f"evidence が不明 {v.get('evidence')}")
    if not v.get("hero") or v["hero"].get("kind") not in KINDS: P("hero が無いか不明な部品")
    if len(v.get("blocks", [])) > 3: P("補助ブロックが3個を超えている")
    if not v.get("editorial", {}).get("finding"): P("editorial.finding（一番の発見）が無い")
    for b in [v.get("hero", {})] + v.get("blocks", []):
        if b.get("kind") not in KINDS: P(f"不明な部品 {b.get('kind')}")
        if b.get("kind") == "route" and len(b.get("steps", [])) > 4: P("route の段が4つを超えている")
        if b.get("kind") == "mechanism" and len(b.get("confirmed", [])) + len(b.get("proposed", [])) > 3: P("mechanism の項目が多すぎる（3つまで）")
        if b.get("kind") == "scene":
            fa = REG.get(b.get("art")) or OLD.get(b.get("art"))
            for p in b.get("points", []):
                if p.get("at") and not (fa and fa.get("anchors") and p["at"] in fa["anchors"]):
                    P(f"scene の at「{p['at']}」は素材 {b.get('art')} の部位名に無い（ギャラリーで確認。無ければ x,y で）")
                if p.get("at") is None and ("x" not in p or "y" not in p):
                    P(f"scene の点に位置（at か x,y）が無い: {p.get('label')}")
                if p.get("zoom") and p["zoom"].get("art") not in REG:
                    P(f"拡大図の素材が登録されていない: {p['zoom'].get('art')}")
        if b.get("kind") == "cellmap":
            for p in b.get("points", []):
                if p.get("at") not in CELLAT: P(f"cellmap の at が不明: {p.get('at')}")
        if sum(1 for p in b.get("points", []) if p.get("zoom")) > 1: P("拡大図（zoom）は1つの図に1つまで")
        if b.get("kind") == "bars":
            for it in b.get("items", []):
                try: [float(x) for x in (it.get("value") if isinstance(it.get("value"), list) else [it.get("value")])]
                except Exception: P(f"bars の value が数値でない: {it.get('label')}")
    flat = []; walk(v, "", flat)
    for path, val in flat:
        key = path.split(".")[-1].split("[")[0]
        if key == "art" or path.split(".")[-1].startswith("art["):
            if isinstance(val, str) and val not in ARTS: P(f"イラスト名が無い: {val} ({path})")
        if key == "tint" and isinstance(val, str) and val not in TINTS: P(f"色名が不明: {val}")
        if key in LIM and isinstance(val, str) and len(val) > LIM[key]: P(f"{path} が長い（{len(val)}字）: {val[:24]}…")
    # 数字の出どころ
    e = cards.get(vid, {})
    corpus = norm(" ".join(str(e.get(k, "")) for k in ("search", "summary", "detail", "title", "cite")) + " " + abst.get(vid, ""))
    texts = [val for p_, val in flat if isinstance(val, str) and not p_.split(".")[-1].startswith("art") and p_.split(".")[-1] not in ("tint", "kind", "type", "layout", "relation", "role", "v", "source", "evidence", "x", "y", "at", "status", "style", "change", "checked")]
    texts += [str(val) for p_, val in flat if isinstance(val, (int, float)) and not isinstance(val, bool) and (p_.split(".")[-1] == "value" or p_.split(".")[-1].startswith("value["))]
    for t in texts:
        for n in NUM.findall(norm(t)):
            n2 = n.rstrip(".")
            if n2 in ("1", "2", "3", "4", "5", "100") and len(t) > 2: continue  # 序数・単純な数は除外（ただし100基準は heroNote で確認）
            if n2 not in corpus and n2.rstrip("0").rstrip(".") not in corpus:
                P(f"出典が見つからない数字 {n2}：「{t[:30]}」")
print("\n".join(problems) or "問題なし")
sys.exit(1 if problems else 0)
