# -*- coding: utf-8 -*-
"""手描きフラット画風（v2）の素材。python3 assets.py → svg/ に書き出す。
形は、これまで調べた植物の特徴（tools/sci/eligo/DESIGN.md）と、Servier の臓器・細胞の構造にもとづく。"""
import math, os, random
from flat import *

# ---------- 植物 ----------
def lavender():
    o = []
    # 根元の細長い葉（線形）
    for i, (a, Ln) in enumerate([(-2.15, 58), (-1.9, 66), (-1.25, 64), (-1.0, 56), (-2.45, 44), (-.7, 42)]):
        d, _ = leaf((100 + (i % 2) * 4 - 2, 190), a, Ln, 3.6, .9, .05 * (1 if i % 2 else -1), seed=10 + i)
        o.append(shp(d, P["leaf"] if i % 2 else P["leaf_d"]))
    stems = [((98, 190), (62, 30)), ((101, 190), (100, 16)), ((104, 190), (138, 30))]
    for j, (b, top) in enumerate(stems):
        mid = ((b[0] + top[0]) / 2 + (3 if j == 0 else -3 if j == 2 else 0), (b[1] + top[1]) / 2 + 4)
        o.append(line(smooth(wob([b, mid, top], .4, 20 + j)), P["leaf_d"], 2.4))
    # 花穂：段になった小花。下の段ほど間があく
    for j, (b, top) in enumerate(stems):
        dx, dy = top[0] - b[0], top[1] - b[1]; Ln = math.hypot(dx, dy); ux, uy = dx / Ln, dy / Ln
        rnd = random.Random(30 + j)
        for k in range(10):
            t = k / 9
            dist = 62 * (1 - t) ** 1.25
            cx, cy = top[0] - ux * dist, top[1] - uy * dist
            s = 8 - 3 * t
            for side in (-1, 1):
                px, py = cx - uy * side * s * .55, cy + ux * side * s * .55
                ang = math.atan2(uy, ux) + math.pi / 2 + side * .35 + rnd.uniform(-.1, .1)
                col = P["fruit_p"] if (k + (side > 0)) % 2 else P["org_v"]
                o.append(shp(ell((px, py), s * .58, s * .95, ang), col))
            if k % 3 == 0: o.append(dot((cx - uy * 2 - ux * 1.5, cy + ux * 2 - uy * 1.5), 1.1, WHITE))
    return svg("".join(o), "ラベンダー")

def thyme():
    o = []; rnd = random.Random(7)
    branches = [[(100, 192), (95, 150), (74, 106), (48, 64)], [(100, 192), (106, 148), (128, 106), (154, 66)], [(100, 176), (98, 132), (103, 86), (100, 30)],
                [(98, 160), (80, 140), (56, 128), (32, 118)], [(102, 160), (122, 142), (146, 132), (170, 124)]]
    for i, br in enumerate(branches):
        o.append(line(smooth(wob(br, .5, 40 + i)), P["res_d"], 2.2))
    for bi, br in enumerate(branches):
        n = 9 if bi < 3 else 6
        for i in range(1, n + 1):
            t = i / (n + 1)
            seg = min(len(br) - 2, int(t * (len(br) - 1))); lt = t * (len(br) - 1) - seg
            p0, p1 = br[seg], br[seg + 1]
            p = (p0[0] + (p1[0] - p0[0]) * lt, p0[1] + (p1[1] - p0[1]) * lt)
            ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
            for side in (-1, 1):
                a = ang + side * (1.0 + rnd.uniform(-.15, .15))
                d, _ = leaf(p, a, 10 - 2.5 * t, 3.6 - .8 * t, .7, seed=100 + bi * 30 + i * 2 + (side > 0))
                o.append(shp(d, P["leaf"] if (i + side) % 3 else P["leaf_d"]))
        tip = br[-1]
        for k in range(4):
            c = (tip[0] + rnd.uniform(-5, 5), tip[1] + rnd.uniform(-6, 3))
            o.append(shp(ell(c, 3.4, 3, rnd.uniform(0, 3)), P["fruit_r"] if k % 2 else P["org_l"]))
    return svg("".join(o), "タイム")

def clove():
    o = []
    for k, (bx, by, a, Ln) in enumerate([(60, 188, -1.98, 140), (102, 192, -1.58, 152), (144, 186, -1.16, 138)]):
        dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
        top = (bx + dx * Ln * .8, by + dy * Ln * .8)
        body = tube([(bx, by), ((bx + top[0]) / 2, (by + top[1]) / 2), top], 5, 14)
        o.append(shp(body, P["res_b"]))
        # 影側の帯
        sh = tube([(bx + nx * 3, by + ny * 3), ((bx + top[0]) / 2 + nx * 5.5, (by + top[1]) / 2 + ny * 5.5), (top[0] + nx * 8.5, top[1] + ny * 8.5)], 1.6, 5)
        o.append(shp(sh, P["res_d"]))
        # 4枚のがく
        for s in (-1.15, -.4, .4, 1.15):
            b1 = (top[0] + nx * s * 11, top[1] + ny * s * 11)
            tp = (top[0] + nx * s * 17 + dx * 16, top[1] + ny * s * 17 + dy * 16)
            o.append(shp(smooth([b1, ((b1[0] + tp[0]) / 2 + nx * s, (b1[1] + tp[1]) / 2 + ny * s), tp, (top[0] + nx * s * 2.4, top[1] + ny * s * 2.4)], True, .35), P["res_d"] if s > 0 else P["res_b"]))
        hc = (top[0] + dx * 15, top[1] + dy * 15)
        o.append(shp(ell(hc, 15, 14, a, seed=60 + k), P["res_y"]))
        o.append(hl(f"M{f(hc[0] - 5)} {f(hc[1] - 2)}q2 -5 6 -5", 1.8))
        o.append(line(f"M{f(bx - nx * 3.6)} {f(by - ny * 3.6)}L{f(top[0] - nx * 8.6)} {f(top[1] - ny * 8.6)}", INK, 1.4, ' opacity=".7"'))
    return svg("".join(o), "クローブ")

def lemon():
    o = []
    # 葉
    d, mid = leaf((70, 52), -2.4, 46, 14, .8, .12, seed=5)
    o.append(shp(d, P["leaf"])); o.append(line(smooth(mid), P["leaf_d"], 1.4))
    # 丸ごとのレモン（両端に突起）
    c = (98, 98)
    pts = []
    for i in range(24):
        a = 2 * math.pi * i / 24; ca = math.cos(a)
        r = 1 + .13 * abs(ca) ** 14                      # 両端の小さな突起
        pts.append(rot((c[0] + ca * 60 * r, c[1] + math.sin(a) * 42), c, -.3))
    lem = smooth(wob(pts, .4, 3), True)
    o.append(shp(lem, P["lemon"]))
    o.append(f'<clipPath id="lc"><path d="{lem}"/></clipPath><g clip-path="url(#lc)">{shp(ell((c[0] + 16, c[1] + 26), 70, 30, -.35), P["lemon_d"])}</g>')
    o.append(hl(f"M{f(c[0] - 40)} {f(c[1] - 4)}c6 -18 22 -28 40 -30", 2.6))
    rnd = random.Random(4)
    for _ in range(16):
        a = rnd.uniform(0, 6.28); rr = rnd.uniform(.2, .8)
        p = rot((c[0] + math.cos(a) * 52 * rr, c[1] + math.sin(a) * 36 * rr), c, -.35)
        o.append(dot(p, .9, P["lemon_d"]))
    # 輪切り（断面：果皮・白いわた・房）
    s = (150, 150); R = 32
    o.append(shp(ell(s, R, R, seed=8, amt=.3), P["lemon"]))
    o.append(shp(ell(s, R - 4, R - 4), P["res_l"]))
    for k in range(9):
        a0 = 2 * math.pi * k / 9 + .05; a1 = a0 + 2 * math.pi / 9 - .12
        o.append(shp(smooth([(s[0] + math.cos(a0) * 3, s[1] + math.sin(a0) * 3), (s[0] + math.cos(a0) * (R - 7), s[1] + math.sin(a0) * (R - 7)),
                             (s[0] + math.cos((a0 + a1) / 2) * (R - 6), s[1] + math.sin((a0 + a1) / 2) * (R - 6)), (s[0] + math.cos(a1) * (R - 7), s[1] + math.sin(a1) * (R - 7)), (s[0] + math.cos(a1) * 3, s[1] + math.sin(a1) * 3)], True, .4), P["fruit_y"]))
    o.append(dot(s, 2.6, WHITE))
    o.append(line(smooth([(s[0] - 14, s[1] + R - 2), (s[0] + 10, s[1] + R - 2), (s[0] + R - 3, s[1] + 10)]), INK, 1.5, ' opacity=".75"'))
    return svg("".join(o), "レモン")

# ---------- 細胞・ウイルス ----------
def cell():
    o = []
    mem = blobd((100, 100), 86, 14, .05, 4, .92)
    o.append(shp(mem, P["cell_t"]))                                   # 細胞膜（外側の帯）
    o.append(shp(blobd((100, 101), 78, 14, .05, 4, .92), P["cell_m"]))  # 細胞質
    # 小胞体（紫のリボン）
    for k in range(3):
        o.append(line(smooth(wob([(46 + k * 3, 78 + k * 9), (62, 70 + k * 9), (78, 80 + k * 8), (92, 72 + k * 9)], .4, 70 + k)), P["cell_v"], 4.2))
    # ゴルジ体（ピンクの弧）
    for k in range(3):
        o.append(line(f"M{132 - k} {56 + k * 8}q16 3 24 18", P["fruit_r"], 4))
    # 核と核小体
    o.append(shp(blobd((98, 118), 32, 12, .05, 9), P["cell_i"]))
    o.append(shp(blobd((104, 112), 10, 9, .08, 3), P["leaf_b"]))
    o.append(hl(f"M80 104c4-10 12-16 22-17", 2.2))
    # ミトコンドリア（オレンジ。内膜のひだはチャコールの線）
    for i, (x, y, a) in enumerate([(146, 124, .35), (58, 146, -.5), (132, 158, 1.0)]):
        o.append(shp(ell((x, y), 16, 8, a, seed=80 + i), P["fruit_o"]))
        pts = [rot((x - 10 + j * 4, y + (3 if j % 2 else -3)), (x, y), a) for j in range(6)]
        o.append(line(smooth(pts), INK, 1.3, ' opacity=".8"'))
    # 小胞
    for (x, y, r) in [(140, 92, 4.5), (60, 116, 4), (122, 82, 3.4), (80, 158, 3.6), (150, 146, 3)]:
        o.append(dot((x, y), r, P["fruit_y"]))
    o.append(hl("M30 84c6-26 26-46 54-54", 2.4))
    return svg("".join(o), "細胞")

def virus():
    """エンベロープをもつウイルス（インフルエンザDウイルスのように、脂質の膜に1種類の突起が並ぶ）"""
    o = []; c = (100, 100); R = 56
    rnd = random.Random(6)
    for i in range(20):
        a = 2 * math.pi * i / 20 + rnd.uniform(-.03, .03)
        p0 = (c[0] + math.cos(a) * (R - 2), c[1] + math.sin(a) * (R - 2)); p1 = (c[0] + math.cos(a) * (R + 15), c[1] + math.sin(a) * (R + 15))
        o.append(line(f"M{f(p0[0])} {f(p0[1])}L{f(p1[0])} {f(p1[1])}", P["org_v"], 3.4))
        o.append(shp(ell((c[0] + math.cos(a) * (R + 19), c[1] + math.sin(a) * (R + 19)), 6.4, 5, a, seed=200 + i), P["fruit_o"]))
    o.append(shp(blobd(c, R, 16, .02, 2), P["org_v"]))          # エンベロープ（脂質の膜）
    o.append(shp(blobd(c, R - 6, 16, .02, 2), P["cell_v"]))      # 内側
    # 遺伝子（RNA の分節）
    for k, (x, y, a) in enumerate([(80, 84, .3), (106, 78, -.4), (120, 102, .9), (84, 110, -.2), (102, 122, .4), (72, 98, 1.3), (110, 98, -1.0)]):
        pts = [rot((x - 9 + j * 3, y + 2.2 * math.sin(j * 1.6)), (x, y), a) for j in range(7)]
        o.append(line(smooth(pts), P["fruit_y"], 3))
    o.append(hl(f"M{c[0] - 40} {c[1] - 14}c4-16 16-28 32-32", 2.6))
    return svg("".join(o), "ウイルス")

# ---------- 動物・臓器 ----------
def mouse():
    o = []
    # しっぽ
    o.append(shp(tube(wob([(42, 128), (22, 146), (18, 172), (36, 188), (72, 190)], .5, 3), 3.6, 1.4), P["org_p"]))
    # 足
    for (x, y, w) in [(64, 134, 9), (84, 136, 7), (150, 128, 6), (164, 128, 6)]:
        o.append(shp(ell((x, y + 6), w, 4.2, 0, seed=int(x)), P["org_p"]))
    body = smooth(wob([(36, 130), (42, 100), (66, 80), (100, 72), (130, 76), (148, 82), (164, 88), (180, 98), (194, 112), (186, 120), (168, 124), (140, 130), (104, 136), (68, 136)], .5, 9), True)
    o.append(shp(body, P["mouse"]))
    o.append(f'<clipPath id="mb"><path d="{body}"/></clipPath><g clip-path="url(#mb)">{shp(smooth([(30, 128), (70, 118), (120, 120), (170, 116), (200, 118), (200, 150), (30, 150)], True), P["mouse_d"])}</g>')
    # 耳
    o.append(shp(ell((146, 72), 16, 18, -.3, seed=2), P["mouse_d"]))
    o.append(shp(ell((147, 74), 10, 12, -.3, seed=3), P["org_l"]))
    # 目・鼻・ひげ・口
    o.append(dot((170, 98), 3.4, INK)); o.append(dot((169, 97), 1.1, WHITE))
    o.append(dot((194, 112), 3, P["org_p"]))
    for k in (-1, 0, 1):
        o.append(line(f"M186 114q10 {k * 3} 16 {k * 7}", INK, 1, ' opacity=".55"'))
    o.append(line("M60 112c6 6 8 14 6 22", INK, 1.5, ' opacity=".7"'))   # 後ろ足の付け根
    o.append(line("M134 84c10 2 18 6 26 12", INK, 1.5, ' opacity=".6"'))  # 首の線
    o.append(hl("M58 90c14-12 34-16 54-14", 2.6))
    return svg("".join(o), "マウス")

LIVER_PTS = [(20, 74), (38, 52), (80, 44), (122, 46), (162, 50), (188, 58), (184, 70), (162, 82), (132, 98), (102, 118), (74, 134), (50, 138), (30, 126), (20, 104)]
def liver_body(dx=0, dy=0, sc=1., seed=1):
    pts = [(dx + x * sc, dy + y * sc) for x, y in LIVER_PTS]
    d = smooth(wob(pts, .6 * sc, seed), True)
    o = [shp(d, P["org_p"])]
    o.append(f'<clipPath id="lv{seed}"><path d="{d}"/></clipPath><g clip-path="url(#lv{seed})">{shp(smooth([(dx + 10 * sc, dy + 100 * sc), (dx + 60 * sc, dy + 96 * sc), (dx + 118 * sc, dy + 70 * sc), (dx + 200 * sc, dy + 64 * sc), (dx + 200 * sc, dy + 160 * sc), (dx + 10 * sc, dy + 160 * sc)], True), P["org_m"])}</g>')
    o.append(line(smooth([(dx + 118 * sc, dy + 48 * sc), (dx + 116 * sc, dy + 74 * sc), (dx + 110 * sc, dy + 102 * sc)]), WHITE, 2 * sc, ' opacity=".9"'))  # 肝鎌状間膜
    gb = smooth([(dx + 70 * sc, dy + 120 * sc), (dx + 84 * sc, dy + 118 * sc), (dx + 90 * sc, dy + 132 * sc), (dx + 82 * sc, dy + 146 * sc), (dx + 70 * sc, dy + 142 * sc), (dx + 64 * sc, dy + 128 * sc)], True)
    o.append(shp(gb, P["leaf_l"]))
    o.append(hl(f"M{f(dx + 36 * sc)} {f(dy + 62 * sc)}c14-8 32-10 48-10", 2.4 * sc))
    o.append(line(smooth([(dx + 32 * sc, dy + 124 * sc), (dx + 52 * sc, dy + 136 * sc), (dx + 70 * sc, dy + 134 * sc)]), INK, 1.5 * sc, ' opacity=".7"'))
    return "".join(o)

def intestine_body(dx=0, dy=0, sc=1., seed=2):
    """小腸：折りたたまれて行き来する1本の管"""
    rows = [62, 84, 106, 128, 150]
    pts = []
    for i, y in enumerate(rows):
        xs = (52, 148) if i % 2 == 0 else (148, 52)
        pts += [(xs[0], y), ((xs[0] + xs[1]) / 2, y + (3 if i % 2 else -3)), (xs[1], y)]
    pts = [(dx + x * sc, dy + y * sc) for x, y in wob(pts, 1.2, seed)]
    d = smooth(pts, k=.75)
    return (line(d, P["org_p"], 19 * sc) + line(d, P["org_l"], 13 * sc)
            + line(d, WHITE, 2 * sc, f' opacity=".85" transform="translate({f(-2 * sc)} {f(-3 * sc)})"'))

def liver():
    return svg(liver_body(), "肝臓")

def intestine():
    return svg(intestine_body(), "小腸")

def liver_gut():
    """肝臓と小腸（体の中の位置関係：肝臓が上、小腸がその下）"""
    return svg(liver_body(0, 0, .9, 1) + intestine_body(16, 96, .74, 2), "肝臓と小腸", "0 0 200 220")

# ---------- 実験器具 ----------
def microscope():
    o = []
    o.append(shp(smooth(wob([(40, 178), (150, 178), (156, 192), (34, 192)], .4, 1), True, .25), P["leaf_b"]))           # 台
    o.append(shp(smooth(wob([(112, 176), (122, 140), (128, 100), (120, 60), (106, 46), (96, 54), (108, 70), (112, 100), (104, 140), (96, 176)], .4, 2), True, .45), P["cell_t"]))  # アーム
    o.append(shp(smooth([(52, 128), (128, 128), (128, 138), (52, 138)], True, .2), P["leaf_b"]))                          # ステージ
    o.append(shp(smooth([(70, 124), (104, 124), (104, 129), (70, 129)], True, .2), WHITE))                                # スライドガラス
    o.append(shp(tube([(98, 40), (70, 84)], 9, 9), P["cell_t"]))                                                            # 鏡筒
    o.append(shp(tube([(104, 30), (98, 40)], 9, 9), P["leaf_b"]))                                                           # 接眼レンズ
    o.append(shp(ell((72, 92), 13, 7, -.5), P["leaf_b"]))                                                                    # レボルバー
    o.append(shp(tube([(68, 96), (66, 114)], 3.4, 3), P["res_y"])); o.append(shp(tube([(78, 94), (80, 110)], 3.4, 3), P["res_y"]))  # 対物レンズ
    o.append(shp(ell((128, 150), 9, 9), P["fruit_o"])); o.append(dot((128, 150), 3, P["res_y"]))                             # ピントのつまみ
    o.append(line("M58 128L64 112", INK, 1.5))
    o.append(line(smooth([(36, 192), (154, 192)]), INK, 1.6, ' opacity=".6"'))
    o.append(hl("M84 70l10-18", 2.2)); o.append(hl("M116 72c4 14 4 30 0 44", 2))
    return svg("".join(o), "顕微鏡")

def flask():
    o = []
    glass = smooth(wob([(84, 30), (116, 30), (116, 40), (112, 42), (112, 84), (152, 168), (146, 182), (54, 182), (48, 168), (88, 84), (88, 42), (84, 40)], .35, 4), True, .3)
    o.append(shp(glass, P["glass"]))
    o.append(f'<clipPath id="fk"><path d="{glass}"/></clipPath><g clip-path="url(#fk)">{shp(smooth([(30, 128), (70, 122), (100, 126), (130, 120), (170, 126), (170, 200), (30, 200)], True), P["cell_t"])}{shp(smooth([(30, 128), (70, 122), (100, 126), (130, 120), (170, 126), (170, 134), (30, 134)], True), P["cell_m"])}</g>')
    for (x, y, r) in [(86, 150, 4), (104, 160, 3), (118, 146, 5), (96, 136, 2.4), (126, 166, 2.6)]:
        o.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{WHITE}" stroke-width="1.6"/>')
    o.append(line(glass, INK, 1.7))
    o.append(hl("M96 46v34", 2.2)); o.append(hl("M66 160l18-36", 2.4))
    return svg("".join(o), "フラスコ")

def petri():
    o = []
    c = (100, 112)
    o.append(shp(ell((c[0], c[1] + 8), 84, 34), P["glass"]))
    o.append(shp(ell(c, 84, 34), P["glass"]))
    o.append(shp(ell((c[0], c[1] + 2), 74, 28), P["fruit_y"]))   # 培地（寒天）
    rnd = random.Random(5)
    for k in range(16):
        a = rnd.uniform(0, 6.28); rr = math.sqrt(rnd.uniform(.03, .8))
        p = (c[0] + math.cos(a) * 64 * rr, c[1] + 2 + math.sin(a) * 23 * rr)
        o.append(shp(ell(p, rnd.uniform(3, 5.5), rnd.uniform(1.6, 2.6), 0, seed=k), [P["fruit_o"], P["fruit_r"], P["cell_v"]][k % 3]))
    o.append(line(ell(c, 84, 34), INK, 1.7))
    o.append(line(smooth([(c[0] - 84, c[1]), (c[0] - 84, c[1] + 8), (c[0] - 60, c[1] + 34), (c[0], c[1] + 42), (c[0] + 60, c[1] + 34), (c[0] + 84, c[1] + 8), (c[0] + 84, c[1])]), INK, 1.7))
    o.append(hl(f"M{c[0] - 66} {c[1] - 8}c10-12 30-18 52-20", 2.2))
    return svg("".join(o), "シャーレ")

ASSETS = {"lavender": lavender, "thyme": thyme, "clove": clove, "lemon": lemon, "cell": cell, "virus": virus, "mouse": mouse,
          "liver": liver, "intestine": intestine, "liver-gut": liver_gut, "microscope": microscope, "flask": flask, "petri": petri}

if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "svg"); os.makedirs(out, exist_ok=True)
    for k, fn in ASSETS.items(): open(os.path.join(out, f"{k}.svg"), "w").write(fn())
    print(len(ASSETS))
