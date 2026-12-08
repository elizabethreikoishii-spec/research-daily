# -*- coding: utf-8 -*-
"""エディトリアル画風 v1 の「設計（spec）」。形はパス、色はグラデーションの色の並び、影の色、粒子の量。
render.html がこの設計から A・B・C の3方式で絵を作る。
配色の考え方：素材ごとに基本の2〜3色＋アクセント1色。色の深みを出すため、影は「暗い灰色」ではなく隣の色相の濃い色。"""
import json, math, os, random
from ed import blob, ellipse, leafd, tube, smooth, rot

def L(d, stops, kind="lin", grain=.55, shade=None, edge=None, opacity=1, blend=None, stroke=None, seed=1, **g):
    f = {"kind": kind, "stops": stops}
    if kind == "lin": f.update({"x1": g.get("x1", .15), "y1": g.get("y1", .1), "x2": g.get("x2", .85), "y2": g.get("y2", .95)})
    else: f.update({"cx": g.get("cx", .38), "cy": g.get("cy", .34), "r": g.get("r", .8)})
    o = {"d": d, "fill": f, "grain": grain, "opacity": opacity, "seed": seed}
    if shade: o["shade"] = {"color": shade[0], "angle": shade[1] if len(shade) > 1 else 45, "reach": shade[2] if len(shade) > 2 else .5, "amt": shade[3] if len(shade) > 3 else .8}
    if edge: o["edge"] = {"angle": edge[0], "amt": edge[1] if len(edge) > 1 else 1, "r": edge[2] if len(edge) > 2 else 3}
    if blend: o["blend"] = blend
    if stroke: o["stroke"] = stroke
    return o

def cell():
    """細胞の断面。膜＝コーラル→マゼンタ→深い紫、細胞質＝淡いピーチ、核＝青→ターコイズ、ミトコンドリア＝オレンジ→黄、小胞体＝ターコイズ"""
    Ls = []
    mem = blob((100, 100), 92, 16, .06, 4, .9)
    Ls.append(L(mem, [[0, "#ff8a6b"], [.45, "#f0508f"], [.8, "#b23cc8"], [1, "#5a2bd6"]], "rad", .6, ("#3b1fa8", 50, .45, .9), (40, .9, 4), seed=1, cx=.36, cy=.3, r=.95))
    Ls.append(L(blob((100, 101), 80, 16, .06, 4, .9), [[0, "#ffe2cf"], [.55, "#ffc0b8"], [1, "#ff8fa8"]], "rad", .45, ("#e2509a", 50, .4, .55), seed=2, cx=.34, cy=.3, r=.9))
    # ゴルジ体（マゼンタの弧）
    for k in range(4):
        Ls.append(L(f"M{136 - k} {54 + k * 7}q17 4 25 19", [[0, "#ff4f9a"], [1, "#c23bd6"]], "lin", .5, stroke=4.6 - k * .4, opacity=.95, seed=10 + k))
    # 小胞体（ターコイズのリボン）
    for k in range(4):
        pts = [(48 + k * 5, 72 + k * 8), (70, 64 + k * 9), (92, 78 + k * 7), (110, 68 + k * 9)]
        Ls.append(L(smooth(pts), [[0, "#11c6c9"], [.6, "#1aa3e8"], [1, "#2e6cf0"]], "lin", .55, stroke=5, opacity=.92, seed=20 + k, x1=0, y1=.5, x2=1, y2=.5))
    # 核
    nuc = blob((96, 120), 34, 14, .05, 9)
    Ls.append(L(nuc, [[0, "#2fd3e0"], [.35, "#2f8bff"], [.8, "#3448e6"], [1, "#2a1f9e"]], "rad", .65, ("#1b1580", 45, .5, .9), seed=30, cx=.35, cy=.3, r=.95))
    Ls.append(L(blob((102, 113), 10, 9, .1, 3), [[0, "#5a2bd6"], [1, "#25127a"]], "rad", .5, seed=31))
    # ミトコンドリア
    for i, (x, y, a) in enumerate([(148, 124, .35), (56, 148, -.5), (132, 160, 1.0)]):
        Ls.append(L(ellipse((x, y), 16, 7.5, a), [[0, "#ffd23f"], [.55, "#ff9a1f"], [1, "#ff5a3c"]], "lin", .65, ("#d6304f", 45, .5, .85), seed=40 + i))
        pts = [rot((x - 11 + j * 4.4, y + (3 if j % 2 else -3)), (x, y), a) for j in range(6)]
        Ls.append(L(smooth(pts), [[0, "#fff1b8"], [1, "#ffd23f"]], "lin", .2, stroke=1.4, opacity=.9, seed=50 + i))
    # 小胞
    rnd = random.Random(2)
    for i in range(9):
        x, y, r = rnd.uniform(46, 150), rnd.uniform(46, 166), rnd.uniform(3.2, 5.6)
        if math.hypot(x - 96, y - 120) < 40: continue
        cols = [[[0, "#c8ffe0"], [1, "#2fd39a"]], [[0, "#fff3a8"], [1, "#ffb21f"]], [[0, "#ffd0f0"], [1, "#ff4f9a"]]][i % 3]
        Ls.append(L(ellipse((x, y), r, r), cols, "rad", .5, seed=60 + i))
    return {"size": 200, "layers": Ls}

def virus():
    """エンベロープ型ウイルス。エンベロープ＝深い青→紫、突起＝コーラル／オレンジ、中の遺伝子＝黄"""
    Ls = []; cx, cy, R = 100, 100, 62
    rnd = random.Random(6)
    for i in range(24):
        a = 2 * math.pi * i / 24 + rnd.uniform(-.04, .04)
        p0 = (cx + math.cos(a) * (R - 4), cy + math.sin(a) * (R - 4)); p1 = (cx + math.cos(a) * (R + 19), cy + math.sin(a) * (R + 19))
        warm = i % 3 != 0
        Ls.append(L(tube([p0, p1], 2.1, 1.6), [[0, "#ff6b5b" if warm else "#16b8c9"], [1, "#ff9a1f" if warm else "#2fd3c0"]], "lin", .45, seed=100 + i))
        Ls.append(L(ellipse(p1, 6, 5, a), [[0, "#ffd23f" if warm else "#9af0e0"], [.6, "#ff8a1f" if warm else "#19c3c9"], [1, "#e0386a" if warm else "#2f6cf0"]], "rad", .6, seed=130 + i))
    env = blob((cx, cy), R, 18, .025, 2)
    Ls.append(L(env, [[0, "#8a7bff"], [.35, "#4f5cff"], [.75, "#3a2fd0"], [1, "#2a137a"]], "rad", .65, ("#d6309a", 45, .45, .75), (45, .9, 4), seed=200, cx=.36, cy=.32, r=.95))
    Ls.append(L(blob((cx, cy), R - 7, 18, .025, 2), [[0, "#6f6bff"], [1, "#3a2fd0"]], "rad", .4, opacity=.5, seed=201))
    # 遺伝子（RNA）のらせん
    pts = [(cx - 34 + i * 6.5, cy - 4 + 11 * math.sin(i * 1.05)) for i in range(11)]
    Ls.append(L(smooth(pts), [[0, "#ffd23f"], [1, "#ff8a1f"]], "lin", .4, stroke=3.6, opacity=.95, seed=210))
    pts = [(cx - 30 + i * 6.5, cy + 16 + 8 * math.sin(i * 1.25 + 1)) for i in range(10)]
    Ls.append(L(smooth(pts), [[0, "#2fd3c0"], [1, "#9af0e0"]], "lin", .4, stroke=2.8, opacity=.85, seed=211))
    return {"size": 200, "layers": Ls}

def lavender():
    """ラベンダー。花穂＝紫→青（マゼンタの粒子）、葉と茎＝ターコイズグリーン→黄緑"""
    Ls = []
    stems = [((100, 194), (58, 40)), ((101, 194), (84, 20)), ((102, 194), (116, 18)), ((103, 194), (144, 38))]
    for i, a in enumerate([-2.1, -1.85, -1.3, -1.05, -2.4, -.75]):
        Ls.append(L(leafd((100 + (i % 2) * 3, 194), a, 64 - (i % 3) * 8, 4.2, .9, .06 * (1 if i % 2 else -1)), [[0, "#0fa88f"], [.6, "#39c98a"], [1, "#b8e04a"]], "lin", .5, ("#0b6f7a", 30, .5, .7), seed=300 + i, x1=0, y1=1, x2=.3, y2=0))
    for j, (b, top) in enumerate(stems):
        mid = ((b[0] + top[0]) / 2 + (2 if j % 2 else -2), (b[1] + top[1]) / 2 + 6)
        Ls.append(L(tube([b, mid, top], 1.9, 1.3), [[0, "#0fa88f"], [1, "#9fdc5a"]], "lin", .4, seed=320 + j, x1=0, y1=1, x2=0, y2=0))
    k0 = 0
    for j, (b, top) in enumerate(stems):
        dx, dy = top[0] - b[0], top[1] - b[1]; Ln = math.hypot(dx, dy); ux, uy = dx / Ln, dy / Ln
        for k in range(13):
            t = k / 12
            cx, cy = top[0] - ux * 56 * (1 - t) ** 1.1, top[1] - uy * 56 * (1 - t) ** 1.1
            s = 7.6 - 3 * t
            for side in (-1, 1):
                px, py = cx - uy * side * s * .62, cy + ux * side * s * .62
                ang = math.atan2(uy, ux) + math.pi / 2 + side * .45
                cols = [[0, "#c09bff"], [.5, "#7a3cf0"], [1, "#3f3fd8"]] if (k + (side > 0)) % 2 else [[0, "#e08aff"], [.5, "#a04ce8"], [1, "#5a2bd6"]]
                Ls.append(L(ellipse((px, py), s * .6, s, ang), cols, "rad", .6, ("#2a1f9e", 60, .5, .7), seed=400 + k0, opacity=.95))
                k0 += 1
    return {"size": 200, "layers": Ls}

def orange():
    """オレンジ。果実＝黄→オレンジ→コーラル（影はマゼンタ寄りの赤の粒子）、葉＝深い緑→ターコイズ、果皮の油胞＝黄の点"""
    Ls = []
    Ls.append(L(leafd((106, 38), -.4, 64, 18, .8, -.1), [[0, "#1f9e6e"], [.55, "#16b8a0"], [1, "#9fdc5a"]], "lin", .55, ("#0b5f6a", 60, .5, .8), seed=500, x1=.2, y1=.8, x2=.9, y2=.1))
    Ls.append(L(tube([(96, 26), (101, 37), (106, 46)], 2, 1.7), [[0, "#7a3b26"], [1, "#b8673f"]], "lin", .3, seed=501))
    fruit = blob((100, 120), 72, 18, .018, 40, .96)
    Ls.append(L(fruit, [[0, "#ffd23f"], [.3, "#ffb01f"], [.62, "#ff7a1a"], [.88, "#f2483c"], [1, "#c8205a"]], "rad", .62, ("#b0124f", 45, .45, .7), (45, .9, 4), seed=502, cx=.34, cy=.3, r=.95))
    rnd = random.Random(9)
    for i in range(40):
        a = rnd.uniform(0, 6.28); rr = math.sqrt(rnd.uniform(.02, .85)) * 64
        x, y = 100 + math.cos(a) * rr, 120 + math.sin(a) * rr * .96
        Ls.append(L(ellipse((x, y), 1.2, 1.2), [[0, "#fff1a8"], [1, "#ffd23f"]], "rad", 0, opacity=.7, seed=510 + i))
    Ls.append(L("M95 49c3-4 8-4 10 0", [[0, "#7a3b26"], [1, "#b8673f"]], "lin", .2, stroke=2, seed=560))
    return {"size": 200, "layers": Ls}

SPECS = {"cell": cell, "virus": virus, "lavender": lavender, "orange": orange}

if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(here, "spec"), exist_ok=True)
    for k, fn in SPECS.items(): json.dump(fn(), open(os.path.join(here, "spec", f"{k}.json"), "w"))
    print(len(SPECS))
