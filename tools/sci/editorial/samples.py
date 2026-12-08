# -*- coding: utf-8 -*-
"""エディトリアル画風のサンプル12種。python3 samples.py → svg/ に書き出す。
形は Servier の素材と、植物ごとに調べた特徴（tools/sci/eligo/DESIGN.md の表）にもとづく。色と質感だけを新しい画風にする。"""
import math, os, random
from ed import *

def cell():
    c = Canvas("cel", 7)
    mem = blob((100, 100), 84, 14, .07, 4, .92)
    c.shape(mem, [C["pink_l"], C["pink"], C["orange"]], shade=C["purple"], angle=50, edge=True)
    c.shape(blob((100, 100), 74, 14, .07, 4, .92), [C["cream"], C["cream"]], light=False, opacity=.16)
    # ゴルジ体（重なった弧）
    for k in range(4):
        c.add(f'<path d="M{132 - k} {58 + k * 7}q16 4 24 18" fill="none" stroke="{C["coral"]}" stroke-width="5" stroke-linecap="round" opacity="{.55 - k * .08}"/>')
    # 小胞体（半透明のリボン、乗算）
    for k in range(4):
        pts = [(52 + k * 5, 70 + k * 8), (74, 62 + k * 9), (96, 76 + k * 7), (114, 66 + k * 9)]
        c.add(f'<path d="{smooth(pts)}" fill="none" stroke="{c.lin([C["turq"], C["blue"]], 0, 0, 1, 0)}" stroke-width="5.5" stroke-linecap="round" opacity=".8"/>')
    # 核と核小体
    c.shape(blob((96, 118), 31, 12, .06, 9), [C["purple"], C["blue"]], shade=C["blue_d"], angle=50)
    c.add(f'<path d="{blob((96, 118), 31, 12, .06, 9)}" fill="none" stroke="#c9b8ff" stroke-width="2.4" opacity=".55"/>')
    c.shape(blob((102, 112), 9, 8, .1, 3), [C["blue_d"], C["purple_d"]], light=False, opacity=.75)
    # ミトコンドリア
    for (x, y, a) in [(146, 122, .35), (58, 146, -.5), (130, 156, 1.0)]:
        c.shape(ellipse((x, y), 15, 7, a), [C["yellow"], C["coral"]], shade=C["coral"], angle=30, blend="multiply")
        p1 = rot((x - 10, y), (x, y), a)
        c.add(f'<path d="M{f(p1[0])} {f(p1[1])}" fill="none"/>')
        pts = [rot((x - 10 + i * 4, y + (3 if i % 2 else -3)), (x, y), a) for i in range(6)]
        c.add(f'<path d="{smooth(pts)}" fill="none" stroke="#fff6dc" stroke-width="1.4" opacity=".85"/>')
    rnd = random.Random(2)
    c.dots([(rnd.uniform(50, 150), rnd.uniform(48, 165)) for _ in range(10)], 4.2, [C["mint"], C["turq_l"], C["yellow_l"]], .9, 3)
    return c.svg("細胞の断面")

def bacteria():
    c = Canvas("bac", 11)
    # 線毛（細い色の線）
    rnd = random.Random(4)
    for i in range(30):
        t = i / 29; x = 52 + t * 96
        for s in (-1, 1):
            y0 = 100 + s * 22 * math.sin(math.pi * min(1, max(0, (t * 1.12 - .06)))) ** .3
            c.add(f'<path d="M{f(x)} {f(y0)}l{f(rnd.uniform(-3, 3))} {f(s * rnd.uniform(6, 11))}" stroke="{C["coral"]}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>')
    # 鞭毛
    pts = [(150, 102), (166, 92), (176, 108), (188, 96)]
    c.shape(tube(pts, 1.8, 1), [C["pink"], C["orange"]], light=False)
    body = smooth([(56, 78), (100, 74), (146, 78), (158, 100), (146, 122), (100, 126), (56, 122), (44, 100)], True)
    c.shape(body, [C["mint"], C["turq"], C["blue"]], shade=C["purple"], angle=60, edge=True)
    # 細胞壁の内側の膜
    c.add(f'<path d="{smooth([(60, 84), (100, 81), (142, 84), (151, 100), (142, 116), (100, 119), (60, 116), (51, 100)], True)}" fill="none" stroke="{C["cream"]}" stroke-width="2" opacity=".5"/>')
    # 核様体（DNA、半透明）
    pts = [(70, 100), (80, 92), (90, 106), (100, 94), (110, 108), (120, 95), (130, 104)]
    c.add(f'<path d="{smooth(pts)}" fill="none" stroke="{C["purple_d"]}" stroke-width="3" stroke-linecap="round" opacity=".45"/>')
    c.add(f'<path d="{smooth([(72, 106), (84, 98), (96, 110), (108, 100), (122, 110)])}" fill="none" stroke="{C["pink"]}" stroke-width="2" stroke-linecap="round" opacity=".55"/>')
    c.dots([(rnd.uniform(62, 140), rnd.uniform(84, 116)) for _ in range(14)], 1.6, [C["yellow_l"], "#ffffff"], .8, 5)
    return c.svg("細菌")

def virus():
    c = Canvas("vir", 13)
    cx, cy, R = 100, 100, 58
    rnd = random.Random(6)
    # スパイク（エンベロープの突起）
    for i in range(22):
        a = 2 * math.pi * i / 22 + rnd.uniform(-.05, .05)
        p0 = (cx + math.cos(a) * (R - 4), cy + math.sin(a) * (R - 4)); p1 = (cx + math.cos(a) * (R + 16), cy + math.sin(a) * (R + 16))
        col = [C["orange"], C["yellow"]] if i % 3 else [C["turq"], C["mint"]]
        c.shape(tube([p0, p1], 1.8, 1.4), col, light=False)
        c.shape(ellipse(p1, 5.2, 4.2, a), col[::-1], light=True, angle=45)
    sphere = blob((cx, cy), R, 16, .03, 2)
    c.shape(sphere, c.rad([(0, C["pink_l"], 1), (.6, C["pink"], 1), (1, C["purple"], 1)], .38, .34, .8), shade=C["blue"], angle=45, edge=True)
    c.add(f'<path d="{blob((cx, cy), R - 6, 16, .03, 2)}" fill="none" stroke="{C["cream"]}" stroke-width="3" opacity=".35"/>')
    # 内部の遺伝子（半透明のらせん）
    pts = [(cx - 30 + i * 6, cy + 10 * math.sin(i * 1.1)) for i in range(11)]
    c.add(f'<path d="{smooth(pts)}" fill="none" stroke="{C["turq"]}" stroke-width="3.2" stroke-linecap="round" opacity=".6" style="mix-blend-mode:multiply"/>')
    pts = [(cx - 26 + i * 6, cy + 14 + 8 * math.sin(i * 1.3 + 1)) for i in range(9)]
    c.add(f'<path d="{smooth(pts)}" fill="none" stroke="{C["blue"]}" stroke-width="2.4" stroke-linecap="round" opacity=".45" style="mix-blend-mode:multiply"/>')
    return c.svg("ウイルス")

def macrophage():
    c = Canvas("mac", 17)
    pts = []
    rnd = random.Random(8)
    for i in range(22):
        a = 2 * math.pi * i / 22
        r = 62 + (24 if i % 4 == 0 else 0) + rnd.uniform(-6, 6)
        pts.append((100 + math.cos(a) * r, 100 + math.sin(a) * r * .9))
    body = smooth(pts, True, .55)
    c.shape(body, [C["mint"], C["turq"], C["blue"]], shade=C["purple"], angle=55, edge=True)
    c.shape(smooth([(100 + (x - 100) * .82, 100 + (y - 100) * .82) for x, y in pts], True, .55), [C["cream"], C["cream"]], light=False, opacity=.15)
    # 核（くびれた形）
    c.shape(smooth([(80, 86), (104, 78), (122, 90), (118, 104), (104, 100), (96, 116), (78, 114), (72, 98)], True), [C["purple"], C["blue"]], shade=C["blue_d"], angle=50)
    # 取り込んだ粒子を包む小胞（ファゴソーム）
    for (x, y, r) in [(132, 128, 13), (70, 136, 10)]:
        c.shape(ellipse((x, y), r, r * .9), [C["pink_l"], C["pink"]], light=True, opacity=.85, blend="multiply")
        c.shape(blob((x + 1, y + 1), r * .42, 8, .2, int(x)), [C["coral"], C["orange"]], light=False, opacity=.9)
    c.dots([(rnd.uniform(70, 140), rnd.uniform(70, 140)) for _ in range(14)], 2.4, [C["yellow"], C["yellow_l"], C["orange"]], .85, 9)
    return c.svg("マクロファージ")

def brain():
    c = Canvas("brn", 19)
    cere = smooth([(32, 112), (26, 84), (40, 54), (68, 36), (104, 30), (140, 38), (164, 58), (176, 84), (172, 106), (158, 118), (132, 120), (112, 128), (86, 136), (62, 132), (44, 124)], True)
    # 小脳と脳幹（後ろ）
    c.shape(tube([(120, 118), (124, 146), (126, 172)], 9, 7), [C["coral"], C["pink"]], shade=C["purple"], angle=30)
    c.shape(ellipse((150, 128), 26, 15, -.15), [C["purple"], C["blue"]], shade=C["blue_d"], angle=40)
    for k in range(4):
        c.add(f'<path d="M{130 + k} {120 + k * 5}q20 -2 40 4" fill="none" stroke="#c9b8ff" stroke-width="1.6" opacity=".6"/>')
    c.shape(cere, [C["pink_l"], C["pink"], C["coral"], C["orange"]], shade=C["purple"], angle=35, edge=True)
    # 葉（半透明の色面を重ねる）
    c.shape(smooth([(32, 112), (26, 84), (40, 54), (68, 36), (86, 34), (82, 70), (70, 104), (50, 124)], True), [C["pink"], C["purple"]], light=False, opacity=.28, blend="multiply")
    c.shape(smooth([(62, 132), (84, 108), (118, 100), (152, 106), (158, 118), (132, 120), (112, 128), (86, 136)], True), [C["purple"], C["blue"]], light=False, opacity=.3, blend="multiply")
    c.shape(smooth([(150, 46), (164, 58), (176, 84), (172, 106), (156, 98), (146, 70)], True), [C["orange"], C["yellow"]], light=False, opacity=.35, blend="multiply")
    # 脳回：曲がりくねった丸い帯（半透明）を大脳の形で切り抜いて重ねる
    cid = c._id("clip"); c.defs.append(f'<clipPath id="{cid}"><path d="{cere}"/></clipPath>')
    rnd = random.Random(5); g = []
    seeds = [(x, y) for y in range(40, 132, 15) for x in range(28 + (y // 15 % 2) * 9, 178, 18)]
    for k, (x0, y0) in enumerate(seeds):
        x0 += rnd.uniform(-4, 4); y0 += rnd.uniform(-4, 4)
        a = rnd.uniform(0, 2 * math.pi); pts = [(x0, y0)]
        for j in range(4):
            a += rnd.uniform(-1.6, 1.6); x0 += math.cos(a) * 8; y0 += math.sin(a) * 7; pts.append((x0, y0))
        col = [C["pink_l"], C["coral"]] if k % 3 == 0 else ([C["pink"], C["purple"]] if k % 3 == 1 else [C["orange"], C["pink"]])
        g.append(f'<path d="{smooth(pts)}" fill="none" stroke="{c.lin(col)}" stroke-width="{rnd.uniform(6, 8):.1f}" stroke-linecap="round" opacity=".42"/>')
        g.append(f'<path d="{smooth(pts)}" fill="none" stroke="{C["cream"]}" stroke-width="1.6" stroke-linecap="round" opacity=".45" transform="translate(-1.5 -2)"/>')
    c.add(f'<g clip-path="url(#{cid})">{"".join(g)}</g>')
    c.add(f'<path d="{smooth([(56, 108), (90, 94), (122, 96), (152, 104)])}" fill="none" stroke="{C["purple_d"]}" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>')  # 外側溝（側頭葉との境）
    return c.svg("脳")

def liver():
    c = Canvas("liv", 23)
    body = smooth([(20, 74), (38, 52), (80, 44), (122, 46), (162, 50), (188, 58), (184, 70), (162, 82), (132, 98), (102, 118), (74, 134), (50, 138), (30, 126), (20, 104)], True)
    c.shape(body, [C["coral"], C["pink"], C["purple"]], shade=C["purple_d"], angle=40, edge=True)
    # 右葉と左葉（半透明で重ねる）
    c.shape(smooth([(20, 74), (38, 52), (80, 44), (118, 46), (114, 100), (74, 134), (50, 138), (30, 126), (20, 104)], True), [C["orange"], C["coral"]], light=False, opacity=.35, blend="multiply")
    c.add(f'<path d="{smooth([(118, 48), (116, 76), (110, 104)])}" fill="none" stroke="{C["cream"]}" stroke-width="2.4" stroke-linecap="round" opacity=".65"/>')
    # 胆のう
    c.shape(smooth([(70, 118), (86, 116), (92, 132), (84, 146), (72, 142), (66, 128)], True), [C["yellow"], C["mint"]], shade=C["green_d"], angle=50, opacity=.95)
    return c.svg("肝臓")

def mouse():
    c = Canvas("mou", 29)
    # しっぽ
    c.shape(tube([(46, 128), (28, 146), (22, 170), (40, 186), (70, 188)], 3.2, 1.2), [C["pink_l"], C["pink"]], light=False)
    # 後ろ足・前足
    for (x, y) in [(70, 136), (134, 130)]:
        c.shape(smooth([(x - 6, y - 4), (x + 6, y - 4), (x + 10, y + 10), (x - 2, y + 12)], True), [C["pink_l"], C["pink"]], light=False)
    body = smooth([(44, 126), (50, 96), (76, 76), (110, 72), (134, 80), (146, 84), (162, 86), (178, 98), (192, 116), (182, 124), (162, 126), (140, 132), (110, 140), (76, 140)], True)
    c.shape(body, [C["purple"], C["blue"], C["turq"]], shade=C["blue_d"], angle=20, edge=True)
    c.shape(smooth([(60, 124), (90, 112), (130, 112), (160, 120), (160, 128), (130, 134), (96, 140), (66, 138)], True), [C["pink_l"], C["mint"]], light=False, opacity=.4)
    # 耳
    c.shape(ellipse((148, 74), 17, 20, -.35), [C["pink_l"], C["pink"]], shade=C["coral"], angle=40)
    c.shape(ellipse((149, 77), 9, 13, -.35), [C["coral"], C["pink"]], light=False, opacity=.55)
    # 目・鼻・ひげ
    c.add(f'<circle cx="168" cy="100" r="3.4" fill="{C["ink"]}"/><circle cx="167" cy="99" r="1.1" fill="#fff"/>')
    c.add(f'<circle cx="189" cy="116" r="3" fill="{C["pink"]}"/>')
    for k in (-1, 0, 1):
        c.add(f'<path d="M184 116q8 {k * 4} 14 {k * 8}" fill="none" stroke="{C["cream"]}" stroke-width=".8" opacity=".9"/>')
    return c.svg("マウス")

def detergent():
    c = Canvas("det", 31)
    body = smooth([(64, 66), (76, 52), (124, 52), (140, 64), (148, 100), (150, 160), (142, 184), (58, 184), (50, 160), (52, 100)], True)
    c.shape(body, [C["turq_l"], C["turq"], C["blue"]], shade=C["purple"], angle=60)
    # 持ち手の穴
    c.add(f'<path d="{smooth([(110, 64), (130, 70), (134, 96), (124, 104), (114, 92)], True)}" fill="#fbf7f2"/>')
    # 中の液体（半透明）
    c.shape(smooth([(53, 120), (100, 114), (149, 120), (150, 160), (142, 184), (58, 184), (50, 160)], True), [C["purple"], C["pink"]], light=False, opacity=.45, blend="multiply")
    # ラベル
    c.shape(smooth([(62, 128), (138, 128), (138, 166), (62, 166)], True, .15), [C["cream"], C["yellow_l"]], light=False, opacity=.92)
    c.add(f'<rect x="72" y="140" width="56" height="5" rx="2.5" fill="{C["coral"]}" opacity=".7"/><rect x="72" y="150" width="38" height="4" rx="2" fill="{C["blue"]}" opacity=".5"/>')
    # ふた
    c.shape(smooth([(78, 34), (110, 34), (114, 52), (74, 52)], True, .2), [C["pink"], C["coral"]], shade=C["purple"], angle=50)
    c.add(f'<rect x="84" y="26" width="14" height="10" rx="3" fill="{C["coral"]}"/>')
    rnd = random.Random(4)
    for _ in range(8):
        x, y, r = rnd.uniform(60, 140), rnd.uniform(70, 112), rnd.uniform(2, 5)
        c.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>')
    return c.svg("洗剤のボトル")

def lavender():
    c = Canvas("lav", 37)
    stems = [((100, 188), (64, 44)), ((101, 188), (88, 28)), ((102, 188), (114, 26)), ((103, 188), (138, 42))]
    for i, a in enumerate([-2.05, -1.8, -1.35, -1.1, -2.35, -.85]):
        c.shape(leafd((100 + (i % 2) * 3, 188), a, 54 - (i % 3) * 6, 3.4, .9, .05), [C["mint"], C["green"]], light=False, opacity=.9)
    for b, top in stems:
        mid = ((b[0] + top[0]) / 2, (b[1] + top[1]) / 2 + 6)
        c.shape(tube([b, mid, top], 1.5, 1.1), [C["green"], C["mint"]], light=False)
    for b, top in stems:
        dx, dy = top[0] - b[0], top[1] - b[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
        for k in range(12):
            t = k / 11
            cx, cy = top[0] - ux * 46 * (1 - t) ** 1.1, top[1] - uy * 46 * (1 - t) ** 1.1
            s = 6 - 2.2 * t
            for side in (-1, 1):
                px, py = cx - uy * side * s * .7, cy + ux * side * s * .7
                ang = math.atan2(uy, ux) + math.pi / 2 + side * .5
                col = [C["purple"], C["blue"]] if (k + (side > 0)) % 2 else [C["pink"], C["purple"]]
                c.shape(ellipse((px, py), s * .62, s, ang), col, light=False, opacity=.82, blend="multiply")
    return c.svg("ラベンダー")

def clove():
    c = Canvas("clo", 41)
    for k, (bx, by, a, L) in enumerate([(66, 180), (102, 184), (138, 178)][:3] and [(66, 180, -1.95, 120), (102, 184, -1.58, 132), (138, 178, -1.2, 118)]):
        dx, dy = math.cos(a), math.sin(a)
        tip = (bx + dx * L * .82, by + dy * L * .82)
        c.shape(tube([(bx, by), ((bx + tip[0]) / 2, (by + tip[1]) / 2), tip], 2.4, 6.6), [C["brown_d"], C["brown"], C["coral"]], shade=C["purple_d"], angle=math.degrees(a) + 90)
        nx, ny = -dy, dx
        for s in (-1.1, -.35, .35, 1.1):
            b1 = (tip[0] + nx * s * 6, tip[1] + ny * s * 6)
            tp = (tip[0] + nx * s * 9.5 + dx * 11, tip[1] + ny * s * 9.5 + dy * 11)
            c.shape(smooth([b1, tp, (tip[0] + nx * s * 2, tip[1] + ny * s * 2)], True, .3), [C["coral"], C["orange"]], light=False, opacity=.9)
        hc = (tip[0] + dx * 9, tip[1] + dy * 9)
        c.shape(blob(hc, 7.4, 9, .05, 30 + k), c.rad([C["yellow"], C["orange"], C["coral"]]), shade=C["brown"], angle=45)
    return c.svg("クローブ")

def orange():
    c = Canvas("ora", 43)
    c.shape(leafd((104, 44), -.35, 54, 15, .8, -.1), [C["green"], C["mint"], C["yellow"]], shade=C["green_d"], angle=20)
    c.shape(tube([(96, 32), (100, 42), (104, 50)], 1.6, 1.4), [C["brown"], C["brown_d"]], light=False)
    fruit = blob((100, 118), 62, 16, .02, 40, .95)
    c.shape(fruit, c.rad([(0, C["yellow"], 1), (.55, C["orange"], 1), (1, C["coral"], 1)], .36, .32, .85), shade=C["pink"], angle=45, edge=True)
    rnd = random.Random(9)
    pts = []
    for _ in range(110):
        a = rnd.uniform(0, 6.28); rr = math.sqrt(rnd.uniform(.02, .92)) * 58
        pts.append((100 + math.cos(a) * rr, 118 + math.sin(a) * rr * .95))
    c.dots(pts, .95, [C["yellow_l"], "#ffe7b0", C["coral"]], .75, 11)   # 果皮の油胞
    return c.svg("オレンジ")

def frankincense():
    c = Canvas("fra", 47)
    tears = [((72, 128), 30, .8, .3, [C["yellow_l"], C["yellow"], C["orange"]]), ((128, 124), 33, .78, -.25, [C["yellow"], C["orange"], C["coral"]]),
             ((100, 86), 26, .85, .1, [C["cream"], C["yellow_l"], C["yellow"]]), ((150, 160), 18, .8, .5, [C["yellow"], C["orange"]]),
             ((52, 166), 16, .82, -.4, [C["yellow_l"], C["orange"]]), ((104, 162), 22, .75, .1, [C["yellow"], C["coral"]])]
    for i, (cc, r, sq, rt, cols) in enumerate(tears):
        c.shape(blob(cc, r, 11, .14, 2 + i, sq, rt), cols, shade=C["coral"], angle=50, edge=True, opacity=.92, blend="multiply" if i % 2 else None)
    return c.svg("フランキンセンス")

SAMPLES = {"lavender": lavender, "clove": clove, "orange": orange, "frankincense": frankincense,
           "cell": cell, "bacteria": bacteria, "virus": virus, "macrophage": macrophage,
           "brain": brain, "liver": liver, "mouse": mouse, "detergent": detergent}

if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "svg"); os.makedirs(out, exist_ok=True)
    for k, fn in SAMPLES.items(): open(os.path.join(out, f"ed-{k}.svg"), "w").write(fn())
    print(len(SAMPLES))
