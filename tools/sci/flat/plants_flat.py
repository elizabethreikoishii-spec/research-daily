# -*- coding: utf-8 -*-
"""精油の原料植物（22種）を手描きフラット画風で書き出す。
植物の形（葉の形・付き方・花・果実・根茎の構造）は tools/sci/eligo/plants.py で調べて描いたものをそのまま使い、
描き方だけを手描きフラットに差し替える：外形の黒い線をやめ、色をパレットに寄せ、影は同系色の色面1枚、白いハイライトを足す。
python3 plants_flat.py → svg/plant-*.svg（ラベンダー・タイム・クローブは assets.py の描き下ろしを優先）"""
import math, os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "eligo"))
import draw as D
from flat import P, INK, WHITE, wob, smooth as fsmooth

PAL = [P[k] for k in P if not k.startswith(("mouse", "glass", "lemon"))]
def _rgb(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
GREENS = [P["leaf_l"], P["leaf"], P["leaf_d"]]
def near(c):
    r = _rgb(c)
    if r[1] > r[0] + 12 and r[1] >= r[2] - 10:          # 緑系は葉のパレットから（暗い緑が茶色にならないように）
        return min(GREENS, key=lambda p: sum((a - b) ** 2 for a, b in zip(_rgb(p), r)))
    return min(PAL, key=lambda p: sum((a - b) ** 2 for a, b in zip(_rgb(p), r)))

def tone(base, sh=.2, li=.38):
    b = near(base)
    return {"base": b, "shade": D.mix(b, "#3a3546", .16), "light": "#ffffff", "line": D.mix(b, "#3a3546", .35)}
D.tone = tone
for k in ("LEAF", "LEAF_DARK", "LEAF_GREY", "LEAF_BLUE", "STEM", "WOOD"):
    setattr(D, k, tone(getattr(D, k)["base"]))
D.WOOD = {"base": "#b0697e", "shade": "#8f5468", "light": "#ffffff", "line": "#7a4658"}
D.OUT = "none"

_path = D.path
def path(d, fill="none", stroke=None, w=None, extra=""):
    if stroke == "#2b2a30" or stroke == "none":                       # 外形の黒い線は描かない（塗りは残す）
        if fill in ("none", None): return ""
        stroke = None
    if fill not in ("none",) and fill.startswith("#"): fill = near(fill) if fill not in (WHITE,) else fill
    return _path(d, fill, stroke, w, extra.replace(' opacity=".9"', "").replace(' opacity=".55"', ' opacity=".9"'))
D.path = path

_leaf = D.leaf
def leaf(*a, **k):
    s, tip = _leaf(*a, **k)
    s = s.replace(' opacity=".9"', "")                                   # 影は不透明の色面
    return s, tip
D.leaf = leaf

def stem(pts, w=3, pal=None, k=.5):
    pal = pal or D.STEM
    d = D.smooth(wob(pts, .4, int(pts[0][0] + pts[-1][1])), k=k)
    return f'<path d="{d}" fill="none" stroke="{pal["base"]}" stroke-width="{w + .6}" stroke-linecap="round" stroke-linejoin="round"/>'
D.stem = stem

def blob(c, r, pal, rough=.12, seed=1, n=10, sq=1., rotate=0., gloss=True, shade=True):
    rnd = random.Random(seed)
    pts = [D.rot((c[0] + math.cos(2 * math.pi * i / n) * r * (1 + rnd.uniform(-rough, rough)), c[1] + math.sin(2 * math.pi * i / n) * r * sq * (1 + rnd.uniform(-rough, rough))), c, rotate) for i in range(n)]
    d = D.smooth(pts, True)
    o = [f'<path d="{d}" fill="{pal["base"]}"/>']
    if shade:
        cid = f"fb{seed}"
        o.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})"><path d="{d}" fill="{pal["shade"]}" transform="translate({D.f(r * .28)} {D.f(r * .3 * sq)})"/><path d="{d}" fill="{pal["base"]}" transform="translate({D.f(-r * .02)} {D.f(-r * .02)})" opacity="0"/></g>')
        # 影を右下だけに残す：元の形の左上半分を基本色で塗り直す
        o.append(f'<g clip-path="url(#{cid})"><path d="{d}" fill="{pal["base"]}" transform="translate({D.f(-r * .12)} {D.f(-r * .12 * sq)})"/></g>')
    if gloss and r > 4:
        g = D.rot((c[0] - r * .42, c[1] - r * .3 * sq), c, rotate)
        o.append(f'<path d="M{D.f(g[0])} {D.f(g[1] + r * .12)}q{D.f(r * .08)} {D.f(-r * .3)} {D.f(r * .36)} {D.f(-r * .36)}" fill="none" stroke="#fff" stroke-width="{D.f(max(1.2, r * .09))}" stroke-linecap="round"/>')
    return "".join(o)
D.blob = blob

import plants  # noqa: E402  （差し替えた描き方で読み込む）

if __name__ == "__main__":
    out = os.path.join(HERE, "svg"); os.makedirs(out, exist_ok=True)
    skip = {"lavender", "thyme", "clove"}   # assets.py の描き下ろしを使う
    n = 0
    for k, fn in plants.PLANTS.items():
        if k in skip: continue
        open(os.path.join(out, f"plant-{k}.svg"), "w").write(fn()); n += 1
    print(n)
