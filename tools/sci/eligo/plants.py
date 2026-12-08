# -*- coding: utf-8 -*-
"""ELIGŌ 植物イラスト（精油の原料植物）。python3 plants.py で tools/sci/eligo/svg/ に書き出す。
各植物は「その植物を見分けるための特徴」と「精油を取る部位」を描く（DESIGN.md の表）。"""
import math, os, random
from draw import *

U = -math.pi / 2  # 上向き

def _flower_small(c, r, petal, center="#f3e2a0", n=5, rotate=0., seed=0):
    """小さな花（上から見た形）"""
    o = []
    for i in range(n):
        a = rotate + 2 * math.pi * i / n
        p = (c[0] + math.cos(a) * r * .55, c[1] + math.sin(a) * r * .55)
        o.append(f'<ellipse cx="{f(p[0])}" cy="{f(p[1])}" rx="{f(r * .55)}" ry="{f(r * .36)}" transform="rotate({f(math.degrees(a))} {f(p[0])} {f(p[1])})" fill="{petal["base"]}" stroke="{OUT}" stroke-width="{OW * .6}"/>')
    o.append(f'<circle cx="{f(c[0])}" cy="{f(c[1])}" r="{f(r * .3)}" fill="{center}" stroke="{OUT}" stroke-width="{OW * .5}"/>')
    return "".join(o)

# ---------- 1. ラベンダー：細長い灰緑の葉、長い花茎の先の紫の花穂（精油＝花穂） ----------
def lavender():
    o = []; rnd = random.Random(3)
    FL = tone("#8a67bf", .22, .4)
    stems = [((100, 186), (92, 124), (66, 44), -6), ((102, 186), (98, 120), (88, 30), -3), ((101, 186), (104, 116), (112, 26), 2), ((103, 186), (112, 122), (136, 40), 6), ((99, 186), (88, 130), (52, 68), -9)]
    # 根元の葉（細長い線形・灰緑）
    for i, (a, L) in enumerate([(-2.05, 52), (-1.8, 60), (-1.35, 58), (-1.1, 50), (-2.35, 44), (-0.85, 42), (-2.6, 34), (-0.6, 32)]):
        s, _ = leaf((100 + (i % 2) * 4 - 2, 186), a, L, 3.2, "linear", LEAF_GREY, bend=.06 * (1 if a > U else -1), midrib=True)
        o.append(s)
    for b, m, top, tilt in stems:
        o.append(stem([b, m, top], 2.2, LEAF_GREY))
        # 花穂：段になった小花の輪。下の段ほど間があく
        dx, dy = top[0] - m[0], top[1] - m[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
        for k in range(11):
            t = k / 10
            cx, cy = top[0] - ux * (44 * (1 - t) ** 1.15), top[1] - uy * (44 * (1 - t) ** 1.15)
            size = 5.6 - 2 * t
            for j, side in enumerate((-1, 1, 0)):
                if side == 0 and k % 2: continue
                px, py = cx + (-uy) * side * size * .8, cy + ux * side * size * .8
                ang = math.degrees(math.atan2(uy, ux)) + 90 + side * 28
                col = FL["base"] if (k + j) % 3 else FL["shade"]
                if side == -1: col = FL["light"] if k % 2 == 0 else FL["base"]
                o.append(f'<ellipse cx="{f(px)}" cy="{f(py)}" rx="{f(size * .62)}" ry="{f(size)}" transform="rotate({f(ang)} {f(px)} {f(py)})" fill="{col}" stroke="{OUT}" stroke-width="{OW * .55}"/>')
    return svg("".join(o), "ラベンダー")

# ---------- 2. タイム：細い茎が上へ何本も枝分かれし、先のとがった小さな卵形の葉が対生。節と枝先に葉が集まる（精油＝葉と枝先） ----------
def thyme():
    o = []; rnd = random.Random(7)
    STM = tone("#7fae5a", .22, .35); LF = tone("#6aa88a", .2, .4)
    # 根元は少し木質で、上にいくほど若い緑の細い茎
    main = [(100, 192), (99, 160), (97, 128), (96, 92), (98, 54), (100, 22)]
    branches = [main,
                [(99, 170), (88, 140), (78, 106), (70, 72), (64, 44)],
                [(99, 166), (110, 138), (122, 108), (132, 78), (140, 52)],
                [(97, 128), (84, 112), (68, 98), (54, 86)],
                [(97, 120), (112, 104), (128, 90), (146, 80)],
                [(98, 96), (108, 80), (114, 62)]]
    o.append(stem([(100, 192), (99, 176), (99, 160)], 2.6, tone("#8a6a4c")))
    for br in branches: o.append(stem(br, 1.5, STM, k=.45))
    def pair(p, ang, size, kseed):
        out = []
        for side in (-1, 1):
            a = ang + side * (1.05 + rnd.uniform(-.12, .12))
            s, _ = leaf(p, a, size, size * .34, "small", LF, midrib=True)
            out.append(s)
        return out
    for bi, br in enumerate(branches):
        n = 7 if bi == 0 else 5
        for i in range(1, n + 1):
            t_ = i / (n + .5)
            seg = min(len(br) - 2, int(t_ * (len(br) - 1))); lt = t_ * (len(br) - 1) - seg
            p0, p1 = br[seg], br[seg + 1]
            p = (p0[0] + (p1[0] - p0[0]) * lt, p0[1] + (p1[1] - p0[1]) * lt)
            ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
            o += pair(p, ang, 12.5 - 3 * t_, i)
            if i % 2 == 0: o += pair((p[0] + math.cos(ang) * 2, p[1] + math.sin(ang) * 2), ang, 7, i + 50)   # 節に小さな葉の束
        # 枝先：小さな葉が集まった房
        tip = br[-1]; a0 = math.atan2(br[-1][1] - br[-2][1], br[-1][0] - br[-2][0])
        for j, (da, sz) in enumerate([(0, 10), (.6, 9), (-.6, 9), (1.2, 7), (-1.2, 7)]):
            s, _ = leaf(tip, a0 + da, sz, sz * .34, "small", LF, midrib=True)
            o.append(s)
    return svg("".join(o), "タイム")

# ---------- 3. クローブ：乾燥した花のつぼみ。太く短い軸（花托）、王冠のように開く4枚のがく、真ん中の丸い頭（精油＝花蕾） ----------
def _one_clove(base, a, L, seed):
    """1本のクローブ。base＝軸の根元、a＝頭の向き。軸の長さは頭の直径の約3倍"""
    o = []
    ST = tone("#5e3422", .22, .25); SE = tone("#6e3d26", .2, .3); HD = tone("#b97a40", .2, .32)
    dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    neck = (base[0] + dx * L, base[1] + dy * L)
    # 軸：ほぼ同じ太さで、根元に向けて少し細く、先は丸い
    Lp, Rp = [], []
    for i in range(9):
        t_ = i / 8; w = 2.4 + 4.4 * t_ ** 1.1      # 根元に向かって細くとがる
        x, y = base[0] + dx * L * t_, base[1] + dy * L * t_
        Lp.append((x + nx * w, y + ny * w)); Rp.append((x - nx * w, y - ny * w))
    tail = (base[0] - dx * 2, base[1] - dy * 2)
    body = Lp + Rp[::-1] + [tail]
    o.append(path(smooth(body, True, .45), ST["base"]))
    o.append(path(smooth(Rp + [(x - nx * 1, y - ny * 1) for x, y in [(base[0] + dx * L * t_, base[1] + dy * L * t_) for t_ in [i / 8 for i in range(8, -1, -1)]]], True, .45), ST["shade"]))
    o.append(path(smooth([(base[0] + dx * L * t_ + nx * (2 + 1.4 * t_), base[1] + dy * L * t_ + ny * (2 + 1.4 * t_)) for t_ in [i / 8 for i in range(1, 8)]]), stroke=ST["light"], w=1.4, extra=' opacity=".55"'))
    o.append(path(smooth(body, True, .45), stroke=OUT, w=OW))
    # 4枚のがく（厚みのある三角。外側に開く）
    for s in (-1.25, -.42, .42, 1.25):
        root = (neck[0] + nx * s * 6, neck[1] + ny * s * 6)
        tip = (neck[0] + nx * s * 13.5 + dx * 12, neck[1] + ny * s * 13.5 + dy * 12)
        inner = (neck[0] + nx * s * 2.5 + dx * 4, neck[1] + ny * s * 2.5 + dy * 4)
        mid_o = ((root[0] + tip[0]) / 2 + nx * s * 1.6 - dx * 1, (root[1] + tip[1]) / 2 + ny * s * 1.6 - dy * 1)
        sp = [root, mid_o, tip, inner]
        o.append(path(smooth(sp, True, .35), SE["shade"] if s > 0 else SE["base"], OUT, OW * .85))
    # 丸い頭（花びらが重なって包む。重なりの線を2本）
    hc = (neck[0] + dx * 15, neck[1] + dy * 15)
    o.append(blob(hc, 12.5, HD, .05, seed=seed, n=11, sq=1., rotate=a))
    for k in (-.35, .3):
        p1 = (hc[0] + nx * 12 * k - dx * 10, hc[1] + ny * 12 * k - dy * 10); p2 = (hc[0] + nx * 12 * k + dx * 9, hc[1] + ny * 12 * k + dy * 9)
        cc = (hc[0] + nx * 12 * (k + .25), hc[1] + ny * 12 * (k + .25))
        o.append(path(f"M{f(p1[0])} {f(p1[1])}Q{f(cc[0])} {f(cc[1])} {f(p2[0])} {f(p2[1])}", stroke=HD["line"], w=DW * 1.3, extra=' opacity=".7"'))
    return "".join(o)

def clove():
    o = []
    # 4本を自然に重ねて置く（奥から順に）
    # 頭の位置と向きを決め、軸はその反対側へ（頭どうしが重ならないように散らす）
    for i, (head, a, L) in enumerate([((150, 46), .35, 40), ((52, 92), 2.85, 38), ((126, 112), -2.3, 42), ((74, 160), 3.05, 40)]):
        dx, dy = math.cos(a), math.sin(a)
        base = (head[0] - dx * (L + 15), head[1] - dy * (L + 15))
        o.append(_one_clove(base, a, L, 30 + i))
    return svg("".join(o), "クローブ")

# ---------- 4. ペパーミント：鋸歯のある対生の葉、目立つ葉脈、紫がかった四角い茎（精油＝葉） ----------
def peppermint():
    o = []
    ST = tone("#7a5368", .2, .35)
    o.append(stem([(100, 192), (101, 140), (99, 90), (100, 30)], 3.2, ST))
    pairs = [(170, 60, 19), (130, 54, 17), (94, 42, 14), (62, 30, 10.5), (40, 18, 7)]
    for i, (y, L, W) in enumerate(pairs):
        for side in (-1, 1):
            a = (-0.5 if side > 0 else math.pi + 0.5) + (.12 * i if side > 0 else -.12 * i)
            s, _ = leaf((100 + side * 1.5, y), a, L, W, "lanceolate", LEAF, bend=.08 * -side, serr=.22, teeth=9, veins=4, flip=side < 0)
            o.append(s)
    # 先端の花穂（淡い紫）
    FL = tone("#b9a2d8", .2, .3)
    for k in range(9):
        y = 30 - k * 2.6; w = 4.8 - k * .35
        for side in (-1, 1):
            o.append(f'<ellipse cx="{f(100 + side * w * .55)}" cy="{f(y)}" rx="{f(w * .5)}" ry="{f(2.4)}" fill="{FL["base"] if (k + side) % 2 else FL["shade"]}" stroke="{OUT}" stroke-width="{OW * .5}"/>')
    return svg("".join(o), "ペパーミント")

# ---------- 5. ローズマリー：木質の茎に密につく針状の葉（裏が白っぽい）、淡い青の花（精油＝葉） ----------
def rosemary():
    o = []; rnd = random.Random(11)
    br = [[(98, 192), (94, 140), (82, 90), (66, 32)], [(98, 176), (110, 134), (130, 94), (150, 54)], [(97, 160), (98, 120), (102, 80), (104, 40)]]
    for b in br: o.append(stem(b, 2.6, WOOD))
    UNDER = tone("#c9d6c0", .15, .3)
    for b in br:
        n = 22
        for i in range(2, n):
            t = i / n
            seg = min(len(b) - 2, int(t * (len(b) - 1))); lt = t * (len(b) - 1) - seg
            p0, p1 = b[seg], b[seg + 1]
            p = (p0[0] + (p1[0] - p0[0]) * lt, p0[1] + (p1[1] - p0[1]) * lt)
            ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
            for side in (-1, 1):
                a = ang + side * (0.62 + rnd.uniform(-.12, .12))
                L = 22 - 9 * t
                # 葉の裏（白っぽい縁）を少しずらして重ねる
                s, _ = leaf(p, a, L, 2.5, "needle", tone(LEAF_DARK["base"]) | {"shade": UNDER["base"]}, midrib=True)
                o.append(s)
    FL = tone("#a9c3e6", .2, .3)
    for c in [(80, 70), (126, 98), (100, 60), (90, 110)]:
        o.append(_flower_small(c, 7, FL, "#f4f1ff", 4, .4))
    return svg("".join(o), "ローズマリー")

# ---------- 6. ティーツリー：細長い葉と、白いブラシ状の花（精油＝葉と枝先） ----------
def tea_tree():
    o = []; rnd = random.Random(5)
    brs = [[(100, 194), (98, 140), (102, 90), (100, 24)], [(99, 150), (118, 118), (140, 84), (160, 52)], [(99, 160), (82, 130), (62, 100), (44, 70)]]
    for b in brs: o.append(stem(b, 2.2, WOOD))
    flowers = []
    for bi, b in enumerate(brs):
        n = 26 if bi == 0 else 16
        for i in range(3, n):
            t = i / n
            seg = min(len(b) - 2, int(t * (len(b) - 1))); lt = t * (len(b) - 1) - seg
            p0, p1 = b[seg], b[seg + 1]
            pp = (p0[0] + (p1[0] - p0[0]) * lt, p0[1] + (p1[1] - p0[1]) * lt)
            ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
            for side in (-1, 1):
                a = ang + side * (0.42 + rnd.uniform(-.08, .18))
                s, _ = leaf(pp, a, 21 - 7 * t, 2.2, "linear", LEAF, bend=rnd.uniform(-.08, .08), midrib=True)
                o.append(s)
        # 花穂は枝の中ほどに（葉の手前に描く）
        flowers.append(((b[1][0] + b[2][0]) / 2, (b[1][1] + b[2][1]) / 2 + 6))
    CR = tone("#efe9cf", .16, .3)
    for (cx, cy), rr in zip(flowers, (13, 11, 11)):
        for (ox, oy, sc) in [(0, 0, 1), (0, -16, .8), (0, 15, .85)]:
            x0, y0, r0 = cx + ox, cy + oy, rr * sc
            o.append(f'<ellipse cx="{f(x0)}" cy="{f(y0)}" rx="{f(r0 * 1.05)}" ry="{f(r0 * .78)}" fill="{CR["shade"]}" stroke="{OUT}" stroke-width="{OW * .7}"/>')
            for k in range(40):
                a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(.4, 1.0) * r0
                x2, y2 = x0 + math.cos(a) * r * 1.05, y0 + math.sin(a) * r * .78
                o.append(f'<path d="M{f(x0 + math.cos(a) * 2)} {f(y0 + math.sin(a) * 1.5)}L{f(x2)} {f(y2)}" stroke="#fffdf4" stroke-width="1" stroke-linecap="round"/>')
                o.append(f'<circle cx="{f(x2)}" cy="{f(y2)}" r="1.1" fill="#f6e7a6" stroke="#9e9370" stroke-width=".35"/>')
    return svg("".join(o), "ティーツリー")

# ---------- 7. ユーカリ：鎌形に垂れる青緑の葉、赤みのある葉柄（精油＝葉） ----------
def eucalyptus():
    o = []
    PET = tone("#a2584a", .2, .3)
    b = [(40, 30), (90, 46), (130, 64), (168, 96)]
    o.append(stem(b, 3, WOOD))
    specs = [(52, 34, 1.75, 62, 9), (78, 42, 1.45, 70, 10), (104, 51, 1.9, 66, 9.5), (126, 61, 1.3, 64, 9), (146, 74, 1.65, 58, 8.5), (162, 88, 1.15, 48, 7.5)]
    for x, y, a, L, W in specs:
        pt = (x + math.cos(a) * 6, y + math.sin(a) * 6)
        o.append(path(f"M{f(x)} {f(y)}L{f(pt[0])} {f(pt[1])}", stroke=OUT, w=2.6) + path(f"M{f(x)} {f(y)}L{f(pt[0])} {f(pt[1])}", stroke=PET["base"], w=1.6))
        s, _ = leaf(pt, a, L, W, "lanceolate", LEAF_BLUE, bend=-.16 if a > 1.5 else .16, veins=4)
        o.append(s)
    return svg("".join(o), "ユーカリ")

# ---------- 8. パチョリ：幅広い卵形で鋸歯の粗い、やわらかな濃い緑の葉（精油＝乾燥させた葉） ----------
def patchouli():
    o = []
    ST = tone("#6f7f3e", .2, .35)
    o.append(stem([(100, 194), (98, 150), (101, 100), (100, 60)], 3.6, ST))
    for i, (y, L, W) in enumerate([(158, 58, 24), (112, 52, 22), (72, 40, 17)]):
        for side in (-1, 1):
            a = (-0.35 if side > 0 else math.pi + 0.35) + (-.18 * i if side > 0 else .18 * i)
            s, _ = leaf((100, y), a, L, W, "ovate", LEAF_DARK, bend=.05 * -side, serr=.14, teeth=8, veins=4, flip=side < 0)
            o.append(s)
    s, _ = leaf((100, 62), U, 34, 13, "ovate", LEAF_DARK, serr=.14, teeth=6, veins=3)
    o.append(s)
    return svg("".join(o), "パチョリ")

# ---------- 9. フランキンセンス：淡い琥珀色の樹脂の粒（精油＝樹脂） ----------
def frankincense():
    o = []
    R1 = tone("#e5bf74", .18, .45); R2 = tone("#d9a95a", .18, .45); R3 = tone("#efd49a", .15, .4)
    for c, r, pal, sd, sq, rt in [((72, 128), 30, R2, 2, .8, .3), ((128, 124), 33, R1, 3, .78, -.25), ((100, 86), 26, R3, 4, .85, .1), ((150, 160), 18, R1, 6, .8, .5), ((52, 166), 16, R3, 7, .82, -.4), ((104, 162), 22, R2, 8, .75, .1)]:
        o.append(blob(c, r, pal, .14, sd, 11, sq, rt))
        # 表面の白い粉（樹脂に特有のくもり）
        rnd = random.Random(sd)
        for _ in range(5):
            a = rnd.uniform(0, 6.28); rr = rnd.uniform(.2, .7) * r
            o.append(f'<circle cx="{f(c[0] + math.cos(a) * rr)}" cy="{f(c[1] + math.sin(a) * rr * sq)}" r="{f(rnd.uniform(.6, 1.3))}" fill="#fff6e0" opacity=".7"/>')
    return svg("".join(o), "フランキンセンス")

# ---------- 10. オレンジ：果実と葉。精油は果皮（油胞の点）から ----------
def orange():
    o = []
    OR = tone("#ef9124", .18, .38)
    s, _ = leaf((104, 46), -0.35, 52, 15, "lanceolate", LEAF_DARK, bend=-.1, veins=4)
    o.append(stem([(96, 34), (100, 42), (104, 50)], 2.6, WOOD))
    o.append(s)
    o.append(blob((100, 116), 62, OR, .025, seed=40, n=14, sq=.95, gloss=True))
    rnd = random.Random(9)
    for _ in range(90):
        a = rnd.uniform(0, 6.28); rr = math.sqrt(rnd.uniform(.02, .9)) * 58
        x, y = 100 + math.cos(a) * rr, 116 + math.sin(a) * rr * .95
        o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r=".9" fill="{OR["shade"]}" opacity=".55"/>')
    o.append(f'<path d="M96 56c2-3 6-3 8 0" fill="none" stroke="{OUT}" stroke-width="{OW}"/>')
    return svg("".join(o), "オレンジ")

# ---------- 11. ローズ：重なった花びらの花と、鋸歯のある複葉（精油＝花びら） ----------
def rose():
    o = []
    PK = tone("#de5f80", .2, .4)
    o.append(stem([(100, 194), (98, 150), (100, 100)], 3.2, STEM))
    for (x, y, a) in [(98, 160, math.pi + .5), (100, 140, -.45)]:
        for k, (dl, aa) in enumerate([(0, 0), (12, -.5), (12, .5)]):
            bx, by = x + math.cos(a) * dl, y + math.sin(a) * dl
            s, _ = leaf((bx, by), a + aa, 28, 11, "ovate", LEAF_DARK, serr=.16, teeth=7, veins=3, flip=a > 2)
            o.append(s)
    # 花（斜め横から見たカップ形）：奥の花びら → 中心の巻いたつぼみ → 手前の花びら
    c = (100, 78)
    P = lambda pts, col, w=OW: path(smooth(pts, True, .55), col, OUT, w)
    # がく
    for a in (-.9, -.2, .6, 1.2):
        b1 = (c[0] + 8 * math.cos(a + 1.57) , c[1] + 26); tip = (c[0] + 26 * math.cos(a + 1.57) * 1.2, c[1] + 30 + 8 * math.sin(a))
        o.append(P([(c[0] - 5, c[1] + 24), tip, (c[0] + 5, c[1] + 25)], LEAF["base"], OW * .8))
    # 奥の花びら
    o.append(P([(c[0] - 34, c[1] + 2), (c[0] - 40, c[1] - 22), (c[0] - 18, c[1] - 38), (c[0] + 2, c[1] - 30), (c[0] - 8, c[1] - 4)], PK["shade"]))
    o.append(P([(c[0] + 34, c[1] + 2), (c[0] + 42, c[1] - 20), (c[0] + 22, c[1] - 38), (c[0] - 2, c[1] - 32), (c[0] + 8, c[1] - 4)], PK["shade"]))
    o.append(P([(c[0] - 16, c[1] - 14), (c[0] - 14, c[1] - 40), (c[0] + 4, c[1] - 46), (c[0] + 18, c[1] - 38), (c[0] + 16, c[1] - 12)], PK["base"]))
    # 中心の巻いた花びら
    o.append(P([(c[0] - 14, c[1] - 6), (c[0] - 12, c[1] - 28), (c[0] + 2, c[1] - 34), (c[0] + 14, c[1] - 26), (c[0] + 13, c[1] - 6)], PK["light"]))
    o.append(path(f"M{c[0] - 8} {c[1] - 14}c2-12 16-14 17-4c1 7-8 9-11 3", stroke=PK["line"], w=OW * .9))
    o.append(path(f"M{c[0] - 3} {c[1] - 20}c4-6 10-4 9 1", stroke=PK["line"], w=OW * .8))
    # 手前の花びら（カップの前面）
    o.append(P([(c[0] - 38, c[1] - 4), (c[0] - 30, c[1] + 18), (c[0] - 8, c[1] + 28), (c[0] + 2, c[1] + 12), (c[0] - 10, c[1] - 8), (c[0] - 26, c[1] - 14)], PK["base"]))
    o.append(P([(c[0] + 38, c[1] - 4), (c[0] + 30, c[1] + 18), (c[0] + 8, c[1] + 28), (c[0] - 2, c[1] + 12), (c[0] + 10, c[1] - 8), (c[0] + 26, c[1] - 14)], PK["shade"]))
    o.append(P([(c[0] - 18, c[1] + 4), (c[0] - 14, c[1] + 24), (c[0], c[1] + 30), (c[0] + 14, c[1] + 24), (c[0] + 18, c[1] + 4), (c[0], c[1] + 8)], PK["base"]))
    # 花びらの明るい面
    o.append(f'<path d="M{c[0] - 30} {c[1] + 2}c2 8 8 14 16 18" fill="none" stroke="{PK["light"]}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>')
    o.append(f'<path d="M{c[0] - 10} {c[1] - 38}c4-3 10-3 14 0" fill="none" stroke="{PK["light"]}" stroke-width="2" stroke-linecap="round" opacity=".8"/>')
    # とげ
    for y, s in [(170, 1), (128, -1)]:
        o.append(path(f"M{100 + s * 1.5} {y}l{s * 6} -4l{-s * 5.5} -1z", "#7a8a42", OUT, OW * .6))
    return svg("".join(o), "ローズ")

# ---------- 12. ジンジャー：節のある淡い茶色の根茎、切り口は淡い黄色（精油＝根茎） ----------
def ginger():
    o = []
    SK = tone("#d4ad78", .2, .38)
    parts = [((70, 106), 22, .62, -.5), ((96, 118), 32, .55, .05), ((128, 104), 22, .62, .65), ((134, 132), 18, .62, -.3), ((80, 136), 17, .66, .45), ((110, 88), 16, .7, -1.3)]
    for i, (c, r, sq, rt) in enumerate(parts):
        o.append(blob(c, r, SK, .12, 50 + i, 10, sq, rt, gloss=False))
        # 節（輪の線）
        for k in (-.4, .25):
            p1 = rot((c[0] + r * k, c[1] - r * sq * .95), c, rt); p2 = rot((c[0] + r * k + 3, c[1] + r * sq * .95), c, rt)
            o.append(path(f"M{f(p1[0])} {f(p1[1])}Q{f((p1[0] + p2[0]) / 2 + 4)} {f((p1[1] + p2[1]) / 2)} {f(p2[0])} {f(p2[1])}", stroke=SK["line"], w=DW, extra=' opacity=".6"'))
    # 切り口（淡い黄色、繊維の点）
    cc = (50, 96)
    o.append(f'<ellipse cx="{cc[0]}" cy="{cc[1]}" rx="9" ry="12" fill="#f3e4a6" stroke="{OUT}" stroke-width="{OW}"/>')
    o.append(f'<ellipse cx="{cc[0]}" cy="{cc[1]}" rx="6" ry="8.5" fill="none" stroke="#e2c873" stroke-width=".6"/>')
    for dx, dy in [(-2, -3), (2, 1), (-1, 4), (1, -5), (3, -1)]:
        o.append(f'<circle cx="{cc[0] + dx}" cy="{cc[1] + dy}" r=".7" fill="#d9b85c"/>')
    # 新芽（ピンクがかった先）
    for x, y, a in [(110, 76, -1.7), (136, 88, -1.2)]:
        s, _ = leaf((x, y), a, 18, 4, "lanceolate", tone("#e2a0a4", .2, .3), midrib=False)
        o.append(s)
    return svg("".join(o), "ジンジャー")


# ======== 第2弾 ========
def _along(b, t):
    seg = min(len(b) - 2, int(t * (len(b) - 1))); lt = t * (len(b) - 1) - seg
    p0, p1 = b[seg], b[seg + 1]
    return (p0[0] + (p1[0] - p0[0]) * lt, p0[1] + (p1[1] - p0[1]) * lt), math.atan2(p1[1] - p0[1], p1[0] - p0[0])

# シナモンバーク：巻いた樹皮（クイル）と、3本の縦脈がある葉（精油＝樹皮）
def cinnamon():
    o = []
    BK = tone("#a0603a", .22, .32)
    s, _ = leaf((150, 52), 2.3, 70, 17, "ovate", LEAF_DARK, bend=.06, veins=0)
    o.append(s)
    # 3本の縦脈
    for k in (-.5, 0, .5):
        o.append(path(smooth([(147, 58), (128 + k * 14, 80), (104 + k * 6, 98)]), stroke=LEAF_DARK["line"], w=DW, extra=' opacity=".7"'))
    for i, (x, y, L, rt) in enumerate([(52, 150, 120, -.32), (64, 172, 116, -.22), (44, 126, 104, -.42)]):
        dx, dy = math.cos(rt), math.sin(rt); nx, ny = -dy, dx; w = 9
        a = (x, y); b = (x + dx * L, y + dy * L)
        body = [(a[0] + nx * w, a[1] + ny * w), (b[0] + nx * w, b[1] + ny * w), (b[0] - nx * w, b[1] - ny * w), (a[0] - nx * w, a[1] - ny * w)]
        o.append(path("M" + "L".join(f"{f(p[0])} {f(p[1])}" for p in body) + "Z", BK["base"]))
        sh = [(a[0] + nx * w * .1, a[1] + ny * w * .1), (b[0] + nx * w * .1, b[1] + ny * w * .1), (b[0] + nx * w, b[1] + ny * w), (a[0] + nx * w, a[1] + ny * w)]
        o.append(path("M" + "L".join(f"{f(p[0])} {f(p[1])}" for p in sh) + "Z", BK["shade"]))
        o.append(path(f"M{f(a[0] - nx * w * .55)} {f(a[1] - ny * w * .55)}L{f(b[0] - nx * w * .55)} {f(b[1] - ny * w * .55)}", stroke=BK["light"], w=1.6, extra=' opacity=".6"'))
        for k in range(1, 6):
            q = (a[0] + dx * L * k / 6, a[1] + dy * L * k / 6)
            o.append(path(f"M{f(q[0] + nx * w * .9)} {f(q[1] + ny * w * .9)}l{f(dx * 3)} {f(dy * 3)}", stroke=BK["line"], w=DW, extra=' opacity=".5"'))
        o.append(path("M" + "L".join(f"{f(p[0])} {f(p[1])}" for p in body) + "Z", stroke=OUT, w=OW))
        # 巻いた断面（うず）
        o.append(f'<ellipse cx="{f(b[0])}" cy="{f(b[1])}" rx="{f(w * .55)}" ry="{f(w)}" transform="rotate({f(math.degrees(rt))} {f(b[0])} {f(b[1])})" fill="{BK["light"]}" stroke="{OUT}" stroke-width="{OW}"/>')
        o.append(path(f"M{f(b[0])} {f(b[1] - w * .6)}c{f(4)} {f(1)} {f(4)} {f(w)} 0 {f(w * 1.1)}c-3 0-3-5 0-6", stroke=BK["line"], w=OW * .9))
    return svg("".join(o), "シナモン")

# オレガノ：赤みのある茎に丸みのある卵形の小さな葉、ピンクの小花の房（精油＝葉と花のついた枝先）
def oregano():
    o = []; rnd = random.Random(21)
    ST = tone("#8a5a4a", .2, .3); FL = tone("#d58fb8", .18, .35)
    brs = [[(100, 192), (94, 144), (72, 100), (46, 60)], [(100, 192), (106, 142), (128, 100), (154, 62)], [(100, 176), (100, 130), (101, 84), (100, 34)]]
    for b in brs: o.append(stem(b, 2.4, ST))
    for b in brs:
        for i in range(1, 7):
            p, ang = _along(b, i / 7 * .9)
            for side in (-1, 1):
                s, _ = leaf(p, ang + side * 1.15, 17 - 6 * i / 7, 7.5 - 2.4 * i / 7, "ovate", LEAF, flip=side < 0, veins=0)
                o.append(s)
        tip = b[-1]
        for j in range(6):
            c = (tip[0] + rnd.uniform(-7, 7), tip[1] + rnd.uniform(-7, 4))
            o.append(blob(c, 3.4, FL, .1, 60 + j, 7, 1., 0, gloss=False, shade=False))
    return svg("".join(o), "オレガノ")

def palmate(c, R, lobes, depth, pal, rot0=-math.pi / 2, spread=1.7, seed=1, veins=True):
    """切れ込みのある葉（ゼラニウムなど）"""
    rnd = random.Random(seed); pts = []; N = lobes * 16
    for i in range(N + 1):
        u = i / N; a = rot0 - spread * math.pi / 2 + u * spread * math.pi
        lob = abs(math.sin(u * lobes * math.pi)) ** .7
        tooth = .06 * abs(math.sin(u * lobes * 7 * math.pi))
        r = R * (1 - depth + depth * lob) * (1 - tooth) * (.75 + .25 * math.sin(u * math.pi))
        pts.append((c[0] + math.cos(a) * r, c[1] + math.sin(a) * r))
    pts.append(c)
    d = smooth(pts, True, .4)
    o = [path(d, pal["base"])]
    half = pts[len(pts) // 2:]
    o.append(path(smooth(half + [c], True, .4), pal["shade"], extra=' opacity=".85"'))
    if veins:
        for k in range(lobes):
            a = rot0 - spread * math.pi / 2 + (k + .5) / lobes * spread * math.pi
            o.append(path(f"M{f(c[0])} {f(c[1])}L{f(c[0] + math.cos(a) * R * .8)} {f(c[1] + math.sin(a) * R * .8)}", stroke=pal["line"], w=DW, extra=' opacity=".65"'))
    o.append(path(d, stroke=OUT, w=OW))
    return "".join(o)

# ゼラニウム（ローズゼラニウム）：深く切れ込んだ葉と、濃い筋のあるピンクの小花（精油＝葉）
def geranium():
    o = []
    ST = tone("#7a8a46", .2, .3); FL = tone("#e08aa6", .2, .35)
    for top in [(56, 104), (146, 98), (98, 70), (104, 38)]:
        o.append(stem([(100, 194), ((100 + top[0]) / 2, (194 + top[1]) / 2 + 8), top], 2.2, ST))
    for (c, R, rt, sd) in [((56, 108), 40, -2.2, 1), ((146, 102), 40, -.95, 2), ((98, 76), 34, -1.57, 3)]:
        o.append(palmate(c, R, 5, .72, LEAF, rt, 1.75, sd))
    # 花：花茎の先に小花が傘状に集まる
    top = (104, 38)
    for k, a in enumerate([-2.6, -2.0, -1.4, -.8, -.2, -1.7, -1.1]):
        r = 15 if k < 5 else 6
        c = (top[0] + math.cos(a) * r, top[1] + math.sin(a) * r * .8)
        o.append(path(f"M{top[0]} {top[1]}L{f(c[0])} {f(c[1])}", stroke=ST["base"], w=.9))
    for k, a in enumerate([-2.6, -2.0, -1.4, -.8, -.2, -1.7, -1.1]):
        r = 15 if k < 5 else 6
        c = (top[0] + math.cos(a) * r, top[1] + math.sin(a) * r * .8)
        o.append(_flower_small(c, 7, FL, "#f7d8e2", 5, a, k))
        for j in (-.4, .4):
            o.append(path(f"M{f(c[0])} {f(c[1])}l{f(math.cos(a + j) * 3.2)} {f(math.sin(a + j) * 3.2)}", stroke="#a8325c", w=.6))
    return svg("".join(o), "ゼラニウム")

# バジル：つやのある大きな卵形の葉（やや内側に反る）、白い花穂（精油＝葉）
def basil():
    o = []
    ST = tone("#6f9a3e", .2, .35); BL = tone("#5ea43c", .18, .45)
    o.append(stem([(100, 194), (100, 150), (99, 100), (100, 34)], 3.6, ST))
    for i, (y, L, W) in enumerate([(166, 56, 24), (122, 50, 21), (84, 38, 16)]):
        for side in (-1, 1):
            a = (-0.45 if side > 0 else math.pi + 0.45) + (-.15 * i if side > 0 else .15 * i)
            s, _ = leaf((100, y), a, L, W, "ovate", BL, bend=.1 * -side, serr=.04, teeth=6, veins=4, flip=side < 0)
            o.append(s)
    FL = tone("#f1ede3", .15, .3)
    for k in range(7):
        y = 58 - k * 4
        for side in (-1, 1):
            o.append(f'<ellipse cx="{f(100 + side * 4)}" cy="{f(y)}" rx="3.4" ry="2.2" fill="{FL["base"]}" stroke="{OUT}" stroke-width="{OW * .5}"/>')
    return svg("".join(o), "バジル")

# ベルガモット：黄緑色で少し洋梨形の果実と葉（精油＝果皮）
def bergamot():
    o = []
    BG = tone("#c4c63e", .2, .38)
    s, _ = leaf((106, 44), -0.4, 50, 14, "lanceolate", LEAF_DARK, bend=-.1, veins=4)
    o.append(stem([(98, 32), (101, 40), (103, 50)], 2.6, WOOD)); o.append(s)
    o.append(blob((100, 118), 58, BG, .03, seed=44, n=14, sq=1.02))
    rnd = random.Random(12)
    for _ in range(80):
        a = rnd.uniform(0, 6.28); rr = math.sqrt(rnd.uniform(.02, .9)) * 54
        o.append(f'<circle cx="{f(100 + math.cos(a) * rr)}" cy="{f(118 + math.sin(a) * rr)}" r=".9" fill="{BG["shade"]}" opacity=".55"/>')
    o.append(f'<path d="M95 60c3-4 8-4 10 0" fill="none" stroke="{OUT}" stroke-width="{OW}"/>')
    return svg("".join(o), "ベルガモット")

# イランイラン：細長くねじれて垂れ下がる黄色の花びら（精油＝花）
def ylang_ylang():
    o = []
    YL = tone("#e3d14a", .2, .35)
    o.append(stem([(40, 30), (90, 40), (150, 52), (176, 70)], 2.6, WOOD))
    for c0, sc in [((96, 46), 1), ((146, 56), .82)]:
        # 花柄
        cx, cy = c0[0] + 2, c0[1] + 18 * sc
        o.append(stem([c0, (c0[0] + 1, c0[1] + 10 * sc), (cx, cy)], 1.4, STEM))
        for k in range(6):
            a = math.pi / 2 + (k - 2.5) * .36
            L = (56 + (k % 2) * 8) * sc
            pts = []
            for j in range(9):
                tt = j / 8; w = 4.2 * sc * math.sin(math.pi * tt ** .7)
                tw = math.sin(tt * 3.2 + k) * 4 * sc
                x = cx + math.cos(a) * L * tt + tw; y = cy + math.sin(a) * L * tt
                pts.append((x, y, w))
            left = [(x - w, y) for x, y, w in pts]; right = [(x + w * .8, y) for x, y, w in pts]
            d = smooth(left + right[::-1][1:], True)
            o.append(path(d, YL["base"] if k % 2 else YL["light"]))
            o.append(path(smooth([(x + w * .1, y) for x, y, w in pts] + right[::-1], True), YL["shade"], extra=' opacity=".8"'))
            o.append(path(d, stroke=OUT, w=OW * .9))
        o.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(4 * sc)}" fill="#9aa648" stroke="{OUT}" stroke-width="{OW}"/>')
    for x, y, a in [(60, 34, 2.2), (120, 48, .9), (168, 64, 1.8)]:
        s, _ = leaf((x, y), a, 40, 10, "elliptic", LEAF, veins=3, bend=.05)
        o.append(s)
    return svg("".join(o), "イランイラン")

# ターメリック：橙褐色の根茎と、鮮やかなオレンジの切り口（精油＝根茎）
def turmeric():
    o = []
    SK = tone("#b78446", .22, .35)
    parts = [((96, 114), 34, .45, .08), ((62, 100), 24, .46, -.45), ((130, 98), 25, .46, .55), ((136, 128), 21, .46, -.35), ((80, 134), 20, .48, .5), ((112, 90), 15, .55, -1.2)]
    for i, (c, r, sq, rt) in enumerate(parts):
        o.append(blob(c, r, SK, .1, 70 + i, 10, sq, rt, gloss=False))
        for k in (-.5, 0, .5):
            p1 = rot((c[0] + r * k, c[1] - r * sq * .95), c, rt); p2 = rot((c[0] + r * k + 2, c[1] + r * sq * .95), c, rt)
            o.append(path(f"M{f(p1[0])} {f(p1[1])}Q{f((p1[0] + p2[0]) / 2 + 3)} {f((p1[1] + p2[1]) / 2)} {f(p2[0])} {f(p2[1])}", stroke=SK["line"], w=DW, extra=' opacity=".6"'))
    cc = (40, 92)
    o.append(f'<ellipse cx="{cc[0]}" cy="{cc[1]}" rx="10" ry="12" fill="#f08a1c" stroke="{OUT}" stroke-width="{OW}"/>')
    o.append(f'<ellipse cx="{cc[0]}" cy="{cc[1]}" rx="7" ry="8.5" fill="#f5a23a" stroke="#d06f10" stroke-width=".6"/>')
    o.append(f'<ellipse cx="{cc[0] - 2}" cy="{cc[1] - 3}" rx="2" ry="1.2" fill="#fff" opacity=".7"/>')
    return svg("".join(o), "ターメリック")

# リツェア（メイチャン）：細長い葉と、小さな球状の実の房（精油＝果実）
def litsea():
    o = []; rnd = random.Random(31)
    FR = tone("#5f7a3a", .25, .4); FR2 = tone("#3e4a30", .25, .35)
    b = [(30, 40), (80, 58), (130, 76), (176, 104)]
    o.append(stem(b, 2.6, WOOD))
    for t0, side in [(.12, 1), (.3, -1), (.5, 1), (.68, -1), (.86, 1)]:
        p, ang = _along(b, t0)
        s, _ = leaf(p, ang + side * 1.0, 46, 8.5, "lanceolate", LEAF, bend=.08 * side, veins=4)
        o.append(s)
    for cxy in [(70, 80), (118, 98), (150, 122)]:
        for k in range(9):
            a = rnd.uniform(0, 6.28); r = rnd.uniform(3, 11)
            c = (cxy[0] + math.cos(a) * r, cxy[1] + math.sin(a) * r * .8 + 6)
            o.append(path(f"M{cxy[0]} {cxy[1] - 4}L{f(c[0])} {f(c[1])}", stroke=WOOD["base"], w=.8))
            o.append(blob(c, 4.2, FR if k % 3 else FR2, .03, 80 + k, 8, 1.))
    return svg("".join(o), "リツェア")

# ミルラ（没薬）：赤褐色の不規則な樹脂の粒（精油＝樹脂）
def myrrh():
    o = []
    M1 = tone("#a4532c", .2, .38); M2 = tone("#8c4424", .2, .38); M3 = tone("#bd6a3a", .18, .38)
    for c, r, pal, sd, sq, rt in [((76, 126), 30, M1, 12, .82, .4), ((128, 120), 32, M2, 13, .8, -.3), ((100, 82), 24, M3, 14, .86, .2), ((150, 160), 18, M3, 15, .8, .6), ((56, 164), 17, M2, 16, .8, -.4), ((106, 162), 22, M1, 17, .76, .1)]:
        o.append(blob(c, r, pal, .22, sd, 12, sq, rt))
    return svg("".join(o), "ミルラ")

# カルダモン：3つの稜がある緑のさやと、割れたさやの中の黒い種（精油＝種）
def cardamom():
    o = []
    PD = tone("#9fb35a", .2, .38)
    for i, (c, rt) in enumerate([((70, 96), -.5), ((112, 82), .3), ((140, 128), -.2)]):
        o.append(blob(c, 28, PD, .03, 90 + i, 12, .55, rt))
        for k in (-.33, .33):
            p1 = rot((c[0] - 26, c[1] + 15.4 * k), c, rt); p2 = rot((c[0] + 26, c[1] + 15.4 * k), c, rt); m = rot((c[0], c[1] + 15.4 * k * 1.25), c, rt)
            o.append(path(f"M{f(p1[0])} {f(p1[1])}Q{f(m[0])} {f(m[1])} {f(p2[0])} {f(p2[1])}", stroke=PD["line"], w=DW, extra=' opacity=".6"'))
        tipp = rot((c[0] + 30, c[1]), c, rt)
        o.append(f'<circle cx="{f(tipp[0])}" cy="{f(tipp[1])}" r="2" fill="{PD["shade"]}" stroke="{OUT}" stroke-width="{OW * .7}"/>')
    # 割れたさや
    c = (82, 150)
    o.append(path(f"M{c[0] - 30} {c[1]}c8-16 52-16 60 0c-8 10-52 10-60 0z", PD["light"], OUT, OW))
    rnd = random.Random(3)
    for k in range(9):
        x = c[0] - 20 + k * 5 + rnd.uniform(-1, 1); y = c[1] - 1 + rnd.uniform(-3, 3)
        o.append(blob((x, y), 3.4, tone("#3a2c22", .2, .35), .15, 95 + k, 7, .85, rnd.uniform(0, 3), gloss=True, shade=False))
    return svg("".join(o), "カルダモン")

PLANTS = {
    "lavender": lavender, "thyme": thyme, "clove": clove, "peppermint": peppermint, "rosemary": rosemary, "tea-tree": tea_tree,
    "eucalyptus": eucalyptus, "patchouli": patchouli, "frankincense": frankincense, "orange-fruit": orange, "rose": rose, "ginger": ginger,
    "cinnamon": cinnamon, "oregano": oregano, "geranium": geranium, "basil": basil, "bergamot": bergamot, "ylang-ylang": ylang_ylang,
    "turmeric": turmeric, "litsea": litsea, "myrrh": myrrh, "cardamom": cardamom,
}

# クローブとタイムは tools/sci/organic（Paper.js 版）で描く。ここでは書き出さない
ORGANIC = {"basil", "bergamot", "cardamom", "cinnamon", "clove", "eucalyptus", "frankincense", "geranium", "ginger", "lavender", "litsea", "myrrh", "orange-fruit", "oregano", "patchouli", "peppermint", "rose", "rosemary", "tea-tree", "thyme", "turmeric", "ylang-ylang"}

if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "svg")
    os.makedirs(out, exist_ok=True)
    for k, fn in PLANTS.items():
        if k in ORGANIC: continue
        open(os.path.join(out, f"plant-{k}.svg"), "w").write(fn())
    print(len(PLANTS), "枚")
