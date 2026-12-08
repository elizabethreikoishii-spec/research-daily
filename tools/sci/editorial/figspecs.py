# -*- coding: utf-8 -*-
"""研究図解（エディトリアル v1）の絵の設計。絵だけを C 方式（Canvas の色ディザ）で WebP にし、
文字・引き出し線・数値は editorial.html が上に重ねる（ラベルの位置は figures_v1.json）。
正確さのルール：観察されていない作用（細胞の破壊・選択的な攻撃など）を絵で描かない。拡大図は「模式図」と明記。"""
import json, math, os, random
from ed import blob, ellipse, leafd, tube, smooth, rot
from specs import L

# ---------- 部品 ----------
def rod(c, a, Ln, W, cols, shade, seed):
    dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx; pts = []
    for i in range(18):
        t = 2 * math.pi * i / 18; x, y = math.cos(t), math.sin(t)
        ex = (Ln / 2 - W / 2) * (1 if x > 0 else -1) + x * W / 2
        pts.append((c[0] + dx * ex + nx * y * W / 2, c[1] + dy * ex + ny * y * W / 2))
    return L(smooth(pts, True), cols, "lin", .6, (shade, 50, .5, .8), seed=seed)

def coccus_chain(start, a, n, r, cols, shade, seed):
    out = []
    for i in range(n):
        c = (start[0] + math.cos(a + .15 * math.sin(i)) * i * r * 1.75, start[1] + math.sin(a + .15 * math.sin(i)) * i * r * 1.75)
        out.append(L(ellipse(c, r, r * .94), cols, "rad", .6, (shade, 45, .5, .8), seed=seed + i))
    return out

def yeast(c, r, seed):
    cols = [[0, "#fff1a8"], [.5, "#ffc23a"], [1, "#ff8a1f"]]
    return [L(ellipse(c, r, r * .86, .3), cols, "rad", .6, ("#e0386a", 45, .5, .7), seed=seed),
            L(ellipse((c[0] + r * .95, c[1] - r * .55), r * .48, r * .42, .3), cols, "rad", .5, ("#e0386a", 45, .5, .6), seed=seed + 1)]

def cancer_cell(c, r, seed):
    return [L(blob(c, r, 12, .17, seed), [[0, "#ffd0e8"], [.45, "#ff7ab0"], [.85, "#d6309a"], [1, "#7a2bd6"]], "rad", .6, ("#4a1fa8", 50, .5, .85), seed=seed),
            L(blob((c[0] + r * .06, c[1] + r * .04), r * .5, 10, .12, seed + 3), [[0, "#7f9bff"], [.5, "#4f5cff"], [1, "#2a1f9e"]], "rad", .6, ("#1b1580", 45, .5, .8), seed=seed + 5),
            L(ellipse((c[0] + r * .1, c[1]), r * .14, r * .13), [[0, "#3a2fd0"], [1, "#1b1580"]], "rad", .4, seed=seed + 7)]

def thyme(base, a, Ln, seed, k=1.):
    out = []; rnd = random.Random(seed)
    dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    spine = [(base[0] + dx * Ln * t + nx * 4 * math.sin(t * 3), base[1] + dy * Ln * t + ny * 4 * math.sin(t * 3)) for t in [i / 8 for i in range(9)]]
    out.append(L(tube(spine, 1.5 * k, 1 * k), [[0, "#8a4a2c"], [1, "#4a9a5a"]], "lin", .3, seed=seed))
    # 側枝
    for j, (t0, s) in enumerate([(.35, 1), (.55, -1), (.72, 1)]):
        p0 = spine[int(t0 * 8)]; aa = a + s * .7
        side = [(p0[0] + math.cos(aa) * Ln * .3 * u, p0[1] + math.sin(aa) * Ln * .3 * u) for u in [0, .5, 1]]
        out.append(L(tube(side, 1 * k, .7 * k), [[0, "#8a4a2c"], [1, "#4a9a5a"]], "lin", .3, seed=seed + 10 + j))
        for i in range(1, 5):
            p = (p0[0] + math.cos(aa) * Ln * .3 * i / 5, p0[1] + math.sin(aa) * Ln * .3 * i / 5)
            for ss in (-1, 1):
                out.append(L(leafd(p, aa + ss * 1.15, 6.2 * k, 2.6 * k, .7), [[0, "#7fe0a8"], [.6, "#21b38a"], [1, "#0f7f7a"]], "lin", .5, seed=seed + 40 + i * 2 + j * 11 + (ss > 0)))
    for i in range(1, 9):
        p = spine[i]
        for ss in (-1, 1):
            out.append(L(leafd(p, a + ss * (1.2 + rnd.uniform(-.15, .15)), (7.5 - i * .35) * k, 3 * k, .7), [[0, "#9af0b8"], [.6, "#21b38a"], [1, "#0f7f7a"]], "lin", .5, ("#0b5f6a", 50, .5, .6), seed=seed + 100 + i * 2 + (ss > 0)))
    return out

def clove(base, a, Ln, seed, k=1.):
    dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    tip = (base[0] + dx * Ln * .8, base[1] + dy * Ln * .8)
    out = [L(tube([base, ((base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2), tip], 2 * k, 5.6 * k), [[0, "#5a2418"], [.5, "#9a4a2a"], [1, "#d8693a"]], "lin", .6, ("#3a1410", math.degrees(a) + 90, .5, .8), seed=seed, x1=0, y1=0, x2=1, y2=1)]
    for j, s in enumerate((-1.1, -.35, .35, 1.1)):
        b1 = (tip[0] + nx * s * 5 * k, tip[1] + ny * s * 5 * k); tp = (tip[0] + nx * s * 8 * k + dx * 9 * k, tip[1] + ny * s * 8 * k + dy * 9 * k)
        out.append(L(smooth([b1, tp, (tip[0] + nx * s * 1.6 * k, tip[1] + ny * s * 1.6 * k)], True, .3), [[0, "#ff8a5c"], [1, "#c8442a"]], "lin", .5, seed=seed + 1 + j))
    hc = (tip[0] + dx * 8 * k, tip[1] + dy * 8 * k)
    out.append(L(blob(hc, 6.4 * k, 9, .05, seed), [[0, "#ffe08a"], [.5, "#ffa13a"], [1, "#d8582a"]], "rad", .6, ("#8a2a1a", 45, .5, .8), seed=seed + 9))
    return out

def particle(c, R, deformed, seed):
    out = []; rnd = random.Random(seed); n = 24
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-.04, .04)
        if deformed: a += rnd.uniform(-.12, .12)
        r0 = R * (rnd.uniform(.82, 1.05) if deformed else 1)
        ln = 18 * (rnd.uniform(.75, 1.15) if deformed else 1)
        tilt = rnd.uniform(-.35, .35) if deformed else 0
        p0 = (c[0] + math.cos(a) * (r0 - 4), c[1] + math.sin(a) * (r0 - 4)); p1 = (c[0] + math.cos(a + tilt * .3) * (r0 + ln), c[1] + math.sin(a + tilt * .3) * (r0 + ln))
        warm = i % 3 != 0
        out.append(L(tube([p0, p1], 2.2, 1.6), [[0, "#ff6b5b" if warm else "#16b8c9"], [1, "#ff9a1f" if warm else "#2fd3c0"]], "lin", .45, seed=seed + 100 + i))
        out.append(L(ellipse(p1, 6.2, 5.2, a), [[0, "#ffd23f" if warm else "#9af0e0"], [.6, "#ff8a1f" if warm else "#19c3c9"], [1, "#e0386a" if warm else "#2f6cf0"]], "rad", .6, seed=seed + 200 + i))
    if deformed:
        pts = [(c[0] + math.cos(2 * math.pi * i / 16) * R * rnd.uniform(.74, 1.06), c[1] + math.sin(2 * math.pi * i / 16) * R * rnd.uniform(.72, 1.04)) for i in range(16)]
        env = smooth(pts, True)
    else:
        env = blob(c, R, 18, .02, seed)
    out.append(L(env, [[0, "#8a7bff"], [.35, "#4f5cff"], [.75, "#3a2fd0"], [1, "#2a137a"]], "rad", .65, ("#d6309a", 45, .45, .75), (45, .9, 4), seed=seed + 300, cx=.36, cy=.32, r=.95))
    pts = [(c[0] - R * .55 + i * R * .11, c[1] - 4 + R * .17 * math.sin(i * 1.05 + (seed % 3))) for i in range(11)]
    out.append(L(smooth(pts), [[0, "#ffd23f"], [1, "#ff8a1f"]], "lin", .4, stroke=3.6, opacity=.95, seed=seed + 301))
    return out

# ---------- 図解1：精油と口の菌・がん細胞（試験管） ----------
def fig_oral():
    Ls = []
    # 2つの実験の場（円）。重ねず、同じ大きさで左右に
    for i, (cx, cols) in enumerate([(80, [[0, "#d9fbf1"], [.7, "#b8f0e4"], [1, "#8fe0d8"]]), (220, [[0, "#ffe9f3"], [.7, "#ffd0e6"], [1, "#f6b4dc"]])]):
        Ls.append(L(ellipse((cx, 168), 70, 70), cols, "rad", .35, edge=(90, .8, 5), seed=700 + i, cx=.45, cy=.4, r=.75))
    # 左：口の菌（球菌の連なり・桿菌）とカビ（酵母）
    Ls += coccus_chain((44, 150), .3, 6, 5, [[0, "#9af0e0"], [.5, "#19b3c9"], [1, "#2f6cf0"]], "#1f3fb0", 720)
    Ls += coccus_chain((58, 196), -.4, 5, 4.6, [[0, "#9af0e0"], [.5, "#19b3c9"], [1, "#2f6cf0"]], "#1f3fb0", 730)
    for i, (x, y, a) in enumerate([(98, 140, .6), (110, 178, -.4), (82, 214, .2), (52, 176, 1.2)]):
        Ls.append(rod((x, y), a, 22, 8, [[0, "#c8f7a0"], [.5, "#3fc98a"], [1, "#0f8f7a"]], "#0b5f6a", 740 + i))
    Ls += yeast((96, 204), 8, 760) + yeast((70, 128), 6.5, 764)
    # 右：口のがん細胞（いびつな形・大きな核）。壊れた細胞は描かない
    for i, (x, y, r) in enumerate([(200, 146, 22), (240, 176, 21), (204, 196, 19), (246, 134, 14), (176, 182, 13)]):
        Ls += cancer_cell((x, y), r, 800 + i * 10)
    # 上：最も強く働いた精油（左にタイム、右にクローブ）。円のふちに添えるだけで、細胞には触れさせない
    Ls += thyme((66, 100), math.radians(-72), 78, 900, 1.3)
    for k, (x, a) in enumerate([(206, -1.95), (222, -1.57), (238, -1.19)]):
        Ls += clove((x, 104), a, 66, 950 + k * 10, 1.05)
    return {"size": 300, "layers": Ls}

# ---------- 図解2：レモン精油とウイルス（試験管） ----------
def fig_virus():
    Ls = []
    Ls += particle((78, 150), 52, False, 1000)
    Ls += particle((222, 150), 52, True, 2000)
    # 中央上：レモンの輪切り（精油の目印）
    Ls.append(L(ellipse((150, 54), 24, 24), [[0, "#fff6b0"], [.6, "#ffd23f"], [1, "#ffa11f"]], "rad", .55, ("#ff7a1a", 45, .5, .6), (45, .6, 3), seed=3000))
    for k in range(8):
        a = 2 * math.pi * k / 8
        Ls.append(L(smooth([(150, 54), (150 + math.cos(a - .3) * 18, 54 + math.sin(a - .3) * 18), (150 + math.cos(a + .3) * 18, 54 + math.sin(a + .3) * 18)], True, .3), [[0, "#fffbe0"], [1, "#fff0a0"]], "rad", .3, opacity=.85, seed=3010 + k))
    return {"size": 300, "layers": Ls}

# ---------- 図解3：パチョリと熱中症マウス（動物） ----------
def fig_heat():
    Ls = []
    # 熱：左上からの暖かい光（背景）
    Ls.append(L(ellipse((92, 66), 84, 62), [[0, "#ffe08a"], [.5, "#ffb38a"], [1, "#ffc6d6"]], "rad", .5, edge=(225, 1, 14), opacity=.55, seed=4000, cx=.45, cy=.45, r=.7))
    # しっぽ・足
    Ls.append(L(tube([(52, 196), (30, 214), (26, 244), (48, 262), (90, 262)], 3.6, 1.4), [[0, "#ffc6d6"], [1, "#ff7a9a"]], "lin", .4, seed=4010))
    for i, (x, y) in enumerate([(78, 204), (100, 208), (178, 200), (196, 198)]):
        Ls.append(L(smooth([(x - 6, y - 6), (x + 6, y - 6), (x + 8, y + 10), (x + 12, y + 14), (x - 4, y + 14)], True), [[0, "#ffc6d6"], [1, "#ff7a9a"]], "lin", .4, seed=4020 + i))
    body = smooth([(50, 196), (56, 160), (88, 136), (130, 128), (168, 134), (190, 140), (214, 142), (236, 158), (256, 184), (240, 196), (214, 200), (184, 206), (140, 214), (92, 214)], True)
    Ls.append(L(body, [[0, "#7f9bff"], [.4, "#5a5cf0"], [.8, "#4a2fd0"], [1, "#2a137a"]], "lin", .6, ("#c23b9a", 70, .45, .7), (60, .8, 4), seed=4030, x1=.2, y1=.1, x2=.8, y2=1))
    # 体の中の臓器（透かして見せる）：肝臓（コーラル）と小腸（ターコイズ→黄のループ）
    Ls.append(L(smooth([(150, 152), (184, 146), (204, 154), (194, 168), (166, 174), (146, 168)], True), [[0, "#ffb38a"], [.5, "#ff6b5b"], [1, "#d6305a"]], "lin", .55, ("#8a1f4a", 50, .5, .7), opacity=.95, seed=4040))
    gut = smooth([(98, 176), (112, 166), (128, 172), (124, 186), (108, 190), (100, 182), (110, 178), (118, 182)])
    Ls.append(L(gut, [[0, "#2fd3c0"], [.5, "#9fdc5a"], [1, "#ffd23f"]], "lin", .5, stroke=7, opacity=.95, seed=4050))
    # 耳・目・鼻
    Ls.append(L(ellipse((204, 124), 18, 22, -.35), [[0, "#ffd0e0"], [.6, "#ff8fab"], [1, "#e0386a"]], "rad", .55, ("#a0205a", 45, .5, .6), seed=4060))
    Ls.append(L(ellipse((229, 158), 3.6, 3.6), [[0, "#3a2f5a"], [1, "#1b1530"]], "rad", .1, seed=4061))
    Ls.append(L(ellipse((255, 184), 3.4, 3.4), [[0, "#ff8fab"], [1, "#e0386a"]], "rad", .2, seed=4062))
    # 拡大（模式図）：腸の上皮細胞と、つなぎ目のたんぱく質
    Ls.append(L(ellipse((96, 66), 44, 44), [[0, "#fffaf2"], [.8, "#ffeef4"], [1, "#ffd6e6"]], "rad", .3, seed=4070))
    for i in range(5):
        x = 66 + i * 12.5
        Ls.append(L(smooth([(x, 38), (x + 11, 38), (x + 11, 94), (x, 94)], True, .2), [[0, "#ffd0e0"], [.6, "#ff8fab"], [1, "#e0507a"]], "lin", .45, ("#a0205a", 0, .4, .5), seed=4080 + i, x1=0, y1=0, x2=0, y2=1))
        if i < 4:
            for yy in (46, 52):
                Ls.append(L(ellipse((x + 11.8, yy), 2.2, 2.2), [[0, "#9af0e0"], [1, "#16a3b9"]], "rad", .3, seed=4090 + i * 2 + yy))
    # パチョリの葉（右下）
    Ls.append(L(tube([(272, 292), (274, 258), (270, 222)], 1.8, 1.3), [[0, "#0f7f5a"], [1, "#3fbf7a"]], "lin", .3, seed=4100))
    for i, (y, ln, w) in enumerate([(276, 26, 12), (250, 22, 10), (228, 16, 8)]):
        for s in (-1, 1):
            a = (-.45 if s > 0 else math.pi + .45) - (.12 * i if s > 0 else -.12 * i)
            Ls.append(L(leafd((273, y), a, ln, w, .6, .04 * -s, flip=s < 0), [[0, "#c8f0a0"], [.5, "#3fbf7a"], [1, "#0f7f6a"]], "lin", .55, ("#0b4f5a", 60, .5, .7), seed=4110 + i * 2 + (s > 0)))
    return {"size": 300, "layers": Ls}

FIGS = {"oral": fig_oral, "virus": fig_virus, "heat": fig_heat}
if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    for k, fn in FIGS.items(): json.dump(fn(), open(os.path.join(here, "spec", f"fig-{k}.json"), "w"))
    print("ok")
