#!/usr/bin/env python3
"""catalog.py の台帳から、科学イラスト素材を整えて assets/sci/ と data/sci_assets.json を作る。
使い方: python3 tools/sci/build_assets.py <bioicons を clone したフォルダ>
  （git clone --depth 1 https://github.com/duerrsimon/bioicons.git）
やること:
  1. SVG を読み、不要なメタデータを消す・id に素材ごとの接頭辞を付ける（インラインで並べても衝突しない）
  2. 数字の桁を丸めて軽くする（見た目は変わらない程度：小数1〜2桁）
  3. Chrome で実際に描画して、絵の外接矩形にぴったり合う viewBox に直す（元の余白・はみ出しをそろえる）
  4. メタデータ（名前・別名・カテゴリー・タグ・特徴・出典・作者・ライセンス・改変）を data/sci_assets.json に書く
"""
import json, os, re, sys, hashlib
sys.path.insert(0, os.path.dirname(__file__))
from catalog import ITEMS, CAT
from catalog import RECOLOR, KEEP_COLOR
from recolor import recolor, auto_mapping
try:
    from catalog import PART
except ImportError:
    PART = {}

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(sys.argv[1] if len(sys.argv) > 1 else "/tmp/bioicons", "static/icons")
OUT = os.path.join(R, "assets/sci")
OUTC = os.path.join(R, "assets/sci-c")
os.makedirs(OUT, exist_ok=True)

LIC = {
    "cc-by-3.0": ("CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/"),
    "cc-by-4.0": ("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"),
    "cc-0": ("CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"),
    "mit": ("MIT", "https://opensource.org/licenses/MIT"),
    "bsd": ("BSD", "https://opensource.org/licenses/BSD-3-Clause"),
}
AUTH = {
    "Servier": ("Servier Medical Art", "https://smart.servier.com/"),
    "DBCLS": ("DBCLS TogoTV", "https://togotv.dbcls.jp/en/pics.html"),
}
authors = json.load(open(os.path.join(SRC, "authors.json")))

# Paper.js 版（tools/sci/organic）で描いた素材
ORGANIC_IDS = {"goods-" + k for k in ("receipt", "foam-tray", "can-lining", "nonstick-pan", "floor-vinyl", "old-paint", "old-pipe", "waterproof", "grease-paper", "cosmetics", "sweets", "food-wrap", "cushioning", "cup-lid", "pickles", "soil-dust", "tap-water", "instant-noodle", "painted-plate", "poly-bottle")} | {"plant-" + k for k in ("basil", "bergamot", "cardamom", "cinnamon", "clove", "clove-whole", "eucalyptus", "frankincense", "geranium", "ginger", "lavender", "litsea", "myrrh", "orange-fruit", "oregano", "patchouli", "peppermint", "rose", "rosemary", "tea-tree", "thyme", "thyme-whole", "turmeric", "ylang-ylang")}

def clean(svg, pre):
    raw = svg
    svg = re.sub(r"<\?xml[^>]*>|<!DOCTYPE[^\[>]*(\[.*?\])?\s*>|<!--.*?-->", "", svg, flags=re.S)
    svg = re.sub(r'\s[\w:-]+="&[\w-]+;"', "", svg)  # Illustrator のエンティティ参照（xmlns:x="&ns_ai;" など）
    svg = re.sub(r"<i:pgf\b.*?</i:pgf>|<foreignObject\b.*?</foreignObject>|<i:[\w-]+[^>]*/>|</?switch[^>]*>", "", svg, flags=re.S)
    # 宣言されていない名前空間（エディタ固有の情報）を消す。描画には関係しない
    for _ in range(3):
        svg = re.sub(r"<((?!svg:)[A-Za-z]+:[\w.-]+)\b[^>]*?/>", "", svg)
        svg = re.sub(r"<((?!svg:)[A-Za-z]+:[\w.-]+)\b[^>]*>.*?</\1>", "", svg, flags=re.S)
    svg = re.sub(r'\s(?!xlink:|xml:|xmlns)[A-Za-z]+:[\w.-]+="[^"]*"', "", svg)
    svg = re.sub(r'\sxmlns:(?!xlink)[\w-]+="[^"]*"', "", svg)
    svg = re.sub(r"<metadata.*?</metadata>|<sodipodi:namedview.*?(/>|</sodipodi:namedview>)|<title>.*?</title>", "", svg, flags=re.S)
    svg = re.sub(r'\s(?:inkscape|sodipodi):[\w-]+="[^"]*"', "", svg)
    svg = re.sub(r'\sxmlns:(?:inkscape|sodipodi|rdf|cc|dc)="[^"]*"', "", svg)
    # id の衝突を避ける
    ids = set(re.findall(r'\bid="([^"]+)"', svg))
    for i in sorted(ids, key=len, reverse=True):
        svg = re.sub(rf'\bid="{re.escape(i)}"', f'id="{pre}{i}"', svg)
        svg = re.sub(rf'url\(#{re.escape(i)}\)', f'url(#{pre}{i})', svg)
        svg = re.sub(rf'href="#{re.escape(i)}"', f'href="#{pre}{i}"', svg)
    # 数字を丸める（座標は小数2桁まで）
    dg = 1 if len(raw) > 120000 else 2  # 大きいファイルは小数1桁（描画サイズでは見分けがつかない）
    def rnd(m):
        s = ("%.*f" % (dg, float(m.group(1)))).rstrip("0").rstrip(".")
        nxt = m.string[m.end():m.end() + 1]
        if nxt == "." and "." not in s: s += ".0"   # 「2.998.36」（2.998 と .36）を「3.36」にしない
        return s
    svg = re.sub(r"(-?\d+\.\d{%d,})" % (dg + 1), rnd, svg)
    svg = re.sub(r">\s+<", "><", svg).strip()
    return svg

from playwright.sync_api import sync_playwright
reg, miss = [], []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    for path, aid, ja, alias, cat, tags, feat, repl, anchors in ITEMS:
        own = path.startswith("eligo:")   # ELIGŌ オリジナル（tools/sci/eligo/svg/）
        f = os.path.join(R, "tools/sci/eligo/svg", path[6:] + ".svg") if own else os.path.join(SRC, path + ".svg")
        if not os.path.exists(f): miss.append(path); continue
        raw = open(f, encoding="utf-8").read()
        pre = "s" + hashlib.md5(aid.encode()).hexdigest()[:5] + "_"
        svg = clean(raw, pre)
        # 実際の描画範囲を測る
        pg.set_content(f"<html><body style='margin:0'>{svg}</body></html>")
        bb = pg.evaluate("""() => { const s = document.querySelector('svg'); s.removeAttribute('width'); s.removeAttribute('height');
            const b = s.getBBox(); return [b.x, b.y, b.width, b.height]; }""")
        x, y, w, h = bb
        pad = max(w, h) * 0.02
        vb = f"{x - pad:.1f} {y - pad:.1f} {w + 2 * pad:.1f} {h + 2 * pad:.1f}"
        svg = re.sub(r'\s(width|height)="[^"]*"', "", svg, count=2)
        svg = re.sub(r'viewBox="[^"]*"', f'viewBox="{vb}"', svg, count=1) if "viewBox" in svg[:300] else svg.replace("<svg", f'<svg viewBox="{vb}"', 1)
        open(os.path.join(OUT, aid + ".svg"), "w").write(svg)
        # パレットに寄せたカラー版（assets/sci-c/）
        os.makedirs(OUTC, exist_ok=True)
        csvg = svg if aid in KEEP_COLOR else recolor(svg, RECOLOR.get(aid) or auto_mapping(svg), sat=1.05)
        open(os.path.join(OUTC, aid + ".svg"), "w").write(csvg)
        if own:
            reg.append({
                "id": aid, "name": ja, "aliases": alias, "category": cat, "categoryName": CAT[cat], "tags": tags, "feature": feat,
                "file": f"assets/sci/{aid}.svg", "ratio": round(w / h, 3) if h else 1, "bytes": len(svg.encode()),
                "replaces": repl, "anchors": anchors, "part": PART.get(aid, ""),
                "source": {"collection": "ELIGŌ 科学イラスト", "collectionUrl": "", "original": ("tools/sci/organic/plants.js" if path[6:] in ORGANIC_IDS else "tools/sci/eligo/plants.py"), "originalName": path[6:],
                           "author": "ELIGŌ（Daily Research）", "authorUrl": "", "license": "オリジナル", "licenseUrl": ""},
                "modified": ("オリジナル（Paper.js で形を組み立て、輪郭線なしの色面で描画。tools/sci/organic）" if path[6:] in ORGANIC_IDS else "オリジナル（tools/sci/eligo/DESIGN.md のデザインルールでコードから描画）"),
            })
            continue
        lic, cat_src, auth, name = path.split("/")
        an, au = AUTH.get(auth, (auth.replace("_", " ").replace("--", " (").replace("-", " "), authors.get(auth.replace("_", " "), "")))
        reg.append({
            "id": aid, "name": ja, "aliases": alias, "category": cat, "categoryName": CAT[cat], "tags": tags, "feature": feat,
            "file": f"assets/sci/{aid}.svg", "ratio": round(w / h, 3) if h else 1, "bytes": len(svg.encode()),
            "replaces": repl, "anchors": anchors,
            "source": {"collection": "Bioicons", "collectionUrl": "https://bioicons.com/", "original": f"https://github.com/duerrsimon/bioicons/blob/main/static/icons/{path}.svg",
                       "originalName": name, "author": an, "authorUrl": au or "", "license": LIC[lic][0], "licenseUrl": LIC[lic][1]},
            "modified": "余白（viewBox）の調整、不要なメタデータの削除、数値の丸め。カラー版（assets/sci-c/）は配色を ELIGŌ のパレットに変更。形は変更していない",
        })
    b.close()
json.dump({"version": 1, "categories": CAT, "assets": reg}, open(os.path.join(R, "data/sci_assets.json"), "w"), ensure_ascii=False, indent=1)
print(f"{len(reg)}件  合計 {sum(a['bytes'] for a in reg)//1024}KB")
big = sorted(reg, key=lambda a: -a["bytes"])[:8]
print("大きい素材:", ", ".join(f"{a['id']} {a['bytes']//1024}KB" for a in big))
if miss: print("見つからない:", miss)
