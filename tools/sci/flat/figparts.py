# -*- coding: utf-8 -*-
"""研究図解（手描きフラット v2）の絵の部品。python3 figparts.py → svg/fig-*.svg
文字は flat.html の HTML 側（グリッドで絵の真下・真横に置き、重ならない）。"""
import math, os, random, re
from flat import *
import assets as A

def inner(s):
    return re.sub(r"^<svg[^>]*>|</svg>$", "", s)

def oral_bacteria():
    """口の菌・カビ：球菌の連なり・桿菌・酵母（カビ）を、同じ大きさの円の中に"""
    o = [shp(ell((100, 100), 86, 86, seed=1, amt=.5), "#e8f6f1")]
    o.append(line(ell((100, 100), 86, 86, seed=1, amt=.5), P["leaf"], 2.2, ' opacity=".8"'))
    rnd = random.Random(3)
    for (sx, sy, a, n) in [(42, 70, .2, 6), (60, 140, -.3, 5)]:
        for i in range(n):
            c = (sx + math.cos(a) * i * 13, sy + math.sin(a) * i * 13)
            o.append(dot(c, 6.4, P["leaf_d"])); o.append(dot((c[0] - 2, c[1] - 2), 1.6, WHITE))
    for (x, y, a) in [(124, 66, .6), (140, 112, -.4), (96, 104, 1.3), (120, 150, .2), (58, 104, -.9)]:
        dx, dy = math.cos(a) * 10, math.sin(a) * 10
        o.append(line(f"M{f(x - dx)} {f(y - dy)}L{f(x + dx)} {f(y + dy)}", P["cell_t"], 11))
        o.append(line(f"M{f(x - dx * .5 - 2)} {f(y - dy * .5 - 2)}L{f(x + dx * .2 - 2)} {f(y + dy * .2 - 2)}", WHITE, 1.6))
    for (x, y, r) in [(84, 160, 9), (150, 80, 7)]:
        o.append(shp(ell((x, y), r, r * .86, .3, seed=int(x)), P["fruit_y"]))
        o.append(shp(ell((x + r * .95, y - r * .55), r * .5, r * .44, .3), P["fruit_y"]))
        o.append(line(f"M{f(x - r * .5)} {f(y - r * .2)}q2 -4 6 -4", WHITE, 1.4))
    return svg("".join(o), "口の菌・カビ")

def oral_cancer():
    """培養した口のがん細胞：いびつな形・大きな核。壊れた細胞は描かない"""
    o = [shp(ell((100, 100), 86, 86, seed=2, amt=.5), "#fbeef2")]
    o.append(line(ell((100, 100), 86, 86, seed=2, amt=.5), P["org_p"], 2.2, ' opacity=".8"'))
    for i, (x, y, r) in enumerate([(78, 76, 26), (130, 92, 24), (88, 136, 23), (136, 142, 17), (56, 116, 14)]):
        o.append(shp(blobd((x, y), r, 11, .16, 10 + i), P["org_p"]))
        o.append(shp(blobd((x + 2, y + 1), r * .48, 9, .1, 20 + i), P["cell_i"]))
        o.append(line(f"M{f(x - r * .55)} {f(y - r * .35)}q{f(r * .2)} {f(-r * .4)} {f(r * .6)} {f(-r * .45)}", WHITE, 1.8))
    return svg("".join(o), "口のがん細胞")

def virus_deformed():
    """レモン精油で処理した後：同じウイルスの、エンベロープの形がくずれた状態（突起の数はそのまま）"""
    o = []; c = (100, 100); R = 56; rnd = random.Random(6)
    env = []
    for i in range(16):
        a = 2 * math.pi * i / 16
        rr = R * (1 + .16 * math.sin(a * 2 + .6) + rnd.uniform(-.07, .07))
        env.append((c[0] + math.cos(a) * rr, c[1] + math.sin(a) * rr * .86))
    envd = smooth(env, True)
    def rad_at(a):
        best = min(env, key=lambda p: abs(math.atan2(p[1] - c[1], p[0] - c[0]) - a) % (2 * math.pi))
        return math.hypot(best[0] - c[0], best[1] - c[1])
    for i in range(20):
        a = 2 * math.pi * i / 20 + rnd.uniform(-.03, .03)
        rr = rad_at(a); tilt = rnd.uniform(-.25, .25)
        p0 = (c[0] + math.cos(a) * (rr - 2), c[1] + math.sin(a) * (rr - 2)); p1 = (c[0] + math.cos(a + tilt * .2) * (rr + 15), c[1] + math.sin(a + tilt * .2) * (rr + 15))
        o.append(line(f"M{f(p0[0])} {f(p0[1])}L{f(p1[0])} {f(p1[1])}", P["org_v"], 3.4))
        o.append(shp(ell((c[0] + math.cos(a + tilt * .2) * (rr + 19), c[1] + math.sin(a + tilt * .2) * (rr + 19)), 6.4, 5, a + tilt, seed=200 + i), P["fruit_o"]))
    o.append(shp(envd, P["org_v"]))
    o.append(shp(smooth([(c[0] + (x - c[0]) * .88, c[1] + (y - c[1]) * .88) for x, y in env], True), P["cell_v"]))
    for k, (x, y, a) in enumerate([(80, 88, .3), (106, 80, -.4), (122, 102, .9), (84, 112, -.2), (104, 122, .4), (70, 100, 1.3), (110, 100, -1.0)]):
        pts = [rot((x - 9 + j * 3, y + 2.2 * math.sin(j * 1.6)), (x, y), a) for j in range(7)]
        o.append(line(smooth(pts), P["fruit_y"], 3))
    return svg("".join(o), "形がくずれたウイルス")

def lemon_drop():
    o = [shp(ell((100, 100), 40, 40, seed=3, amt=.4), P["lemon"]), shp(ell((100, 100), 35, 35), P["res_l"])]
    for k in range(9):
        a0 = 2 * math.pi * k / 9 + .05; a1 = a0 + 2 * math.pi / 9 - .12
        o.append(shp(smooth([(100 + math.cos(a0) * 3, 100 + math.sin(a0) * 3), (100 + math.cos(a0) * 31, 100 + math.sin(a0) * 31), (100 + math.cos((a0 + a1) / 2) * 32, 100 + math.sin((a0 + a1) / 2) * 32), (100 + math.cos(a1) * 31, 100 + math.sin(a1) * 31), (100 + math.cos(a1) * 3, 100 + math.sin(a1) * 3)], True, .4), P["fruit_y"]))
    return svg("".join(o), "レモン")

def mouse_organs():
    """マウスの体の中に、肝臓（前寄り・上）と小腸（その下・後ろ）を位置どおりに透かして描く。①②の番号つき"""
    m = inner(A.mouse())
    o = [m]
    # 肝臓：横隔膜のすぐ後ろ（胸の下・前寄り）
    lv = [(112, 100), (126, 95), (142, 97), (147, 104), (138, 111), (122, 114), (110, 110)]
    o.append(shp(smooth(wob(lv, .3, 4), True), P["org_m"]))
    o.append(shp(smooth([(113, 106), (124, 102), (136, 104), (126, 110)], True), P["org_p"]))
    # 小腸：腹部の中ほど〜後ろに、折りたたまれた管
    pts = []
    for i, y in enumerate([110, 117, 124]):
        xs = (62, 102) if i % 2 == 0 else (102, 62)
        pts += [(xs[0], y), ((xs[0] + xs[1]) / 2, y + (1.5 if i % 2 else -1.5)), (xs[1], y)]
    d = smooth(wob(pts, .5, 2), k=.75)
    o.append(line(d, P["org_p"], 7)); o.append(line(d, P["org_l"], 4.2))
    for (x, y, n) in [(132, 84, "1"), (80, 96, "2")]:
        o.append(dot((x, y), 7, INK))
        o.append(f'<text x="{x}" y="{y + 3.4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff" font-family="Inter,sans-serif">{n}</text>')
    o.append(line("M131 91L129 97", INK, 1.2)); o.append(line("M80 103L80 108", INK, 1.2))
    return svg("".join(o), "マウスの肝臓と小腸")

def barrier():
    """腸のバリアの模式図：上皮細胞が並び、細胞どうしのすき間をつなぎ目のたんぱく質がふさぐ"""
    o = []
    # 腸の中（上）と体の中（下）
    o.append(shp(smooth([(10, 20), (190, 20), (190, 44), (10, 44)], True, .1), "#fdf3e6"))
    for i in range(5):
        x = 16 + i * 35
        cellp = smooth(wob([(x, 46), (x + 32, 46), (x + 33, 150), (x - 1, 150)], .5, 10 + i), True, .25)
        o.append(shp(cellp, P["org_l"]))
        o.append(shp(ell((x + 16, 118), 9, 12, seed=20 + i), P["org_m"]))   # 核
        # 微絨毛
        for k in range(5):
            o.append(line(f"M{x + 4 + k * 6} 46v-7", P["org_p"], 3))
        if i < 4:
            # つなぎ目（上の方の、すき間をふさぐ部分）
            for yy in (54, 62, 70):
                o.append(line(f"M{x + 30} {yy}h7", P["cell_t"], 3.6))
    o.append(shp(smooth([(10, 152), (190, 152), (190, 176), (10, 176)], True, .1), "#eef7fb"))
    return svg("".join(o), "腸のバリア（模式図）")

FIGS = {"oral-bacteria": oral_bacteria, "oral-cancer": oral_cancer, "virus-deformed": virus_deformed, "lemon-slice": lemon_drop,
        "mouse-organs": mouse_organs, "barrier": barrier}

if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "svg")
    for k, fn in FIGS.items(): open(os.path.join(out, f"fig-{k}.svg"), "w").write(fn())
    print(len(FIGS))
