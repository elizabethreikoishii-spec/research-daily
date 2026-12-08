# -*- coding: utf-8 -*-
"""エディトリアル画風の研究図解（試作）。1枚の構図の中で要素どうしの関係を見せる。
絵（SVG）と文字（HTML で上に重ねる）を分け、文字・矢印・数値は読みやすさを優先する。
python3 figures.py → svg/fig-*.svg と figures.json（見出し・ラベルの位置）"""
import json, math, os, random
from ed import *

def thyme_sprig(c, base, angle, L, seed=1):
    rnd = random.Random(seed)
    dx, dy = math.cos(angle), math.sin(angle)
    pts = [(base[0] + dx * L * t + math.sin(t * 3) * 3, base[1] + dy * L * t) for t in [i / 6 for i in range(7)]]
    c.shape(tube(pts, 1.4, .9), [C["brown"], C["green"]], light=False)
    for i in range(1, 9):
        t = i / 9; p = (base[0] + dx * L * t, base[1] + dy * L * t)
        for s in (-1, 1):
            a = angle + s * (1.25 + rnd.uniform(-.15, .15))
            c.shape(leafd(p, a, 8 - 2.5 * t, 2.6, .8), [C["mint"], C["green"]], light=False, opacity=.92)

def clove_bud(c, base, a, L, k=0):
    dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    tip = (base[0] + dx * L * .82, base[1] + dy * L * .82)
    c.shape(tube([base, ((base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2), tip], 1.8, 5), [C["brown_d"], C["brown"], C["coral"]], shade=C["purple_d"], angle=math.degrees(a) + 90)
    for s in (-1.1, -.35, .35, 1.1):
        b1 = (tip[0] + nx * s * 4.5, tip[1] + ny * s * 4.5); tp = (tip[0] + nx * s * 7 + dx * 8, tip[1] + ny * s * 7 + dy * 8)
        c.shape(smooth([b1, tp, (tip[0] + nx * s * 1.5, tip[1] + ny * s * 1.5)], True, .3), [C["coral"], C["orange"]], light=False, opacity=.9)
    hc = (tip[0] + dx * 7, tip[1] + dy * 7)
    c.shape(blob(hc, 5.6, 9, .05, 30 + k), c.rad([C["yellow"], C["orange"], C["coral"]]), shade=C["brown"])

def rod(c, ctr, ang, L=34, W=11, cols=None, seed=1):
    cols = cols or [C["mint"], C["turq"], C["blue"]]
    dx, dy = math.cos(ang), math.sin(ang); nx, ny = -dy, dx
    pts = []
    for i in range(16):
        a = 2 * math.pi * i / 16; x = math.cos(a); y = math.sin(a)
        ex = (L / 2 - W / 2) * (1 if x > 0 else -1) + x * W / 2
        pts.append((ctr[0] + dx * ex + nx * y * W / 2, ctr[1] + dy * ex + ny * y * W / 2))
    c.shape(smooth(pts, True), cols, shade=C["purple"], angle=math.degrees(ang) + 70, edge=True)

def fig_oral():
    """精油と口の菌・がん細胞（試験管）：シャーレのような円の左に菌・カビ、右にがん細胞。上からタイムとクローブ"""
    c = Canvas("fo", 51, 300)
    # 背景の円（実験の場＝試験管の中）
    c.shape(ellipse((150, 176), 128, 104), c.rad([(0, "#fff4ec", 1), (.7, "#ffe6e9", 1), (1, "#f3dcff", 1)], .45, .4, .7), light=False, edge=True, opacity=.95)
    c.add('<path d="M150 82 V270" stroke="#e8c9e6" stroke-width="1.2" stroke-dasharray="3 4"/>')
    # 左：菌（桿菌・球菌）とカビ（酵母）
    rnd = random.Random(3)
    for i in range(7):
        rod(c, (rnd.uniform(52, 128), rnd.uniform(130, 236)), rnd.uniform(0, 3), 26, 9, seed=i)
    for i in range(5):
        x, y = rnd.uniform(56, 128), rnd.uniform(140, 236)
        c.shape(ellipse((x, y), 7, 6), [C["yellow_l"], C["yellow"], C["orange"]], shade=C["coral"], edge=True)
        c.shape(ellipse((x + 7, y - 5), 3.5, 3), [C["yellow_l"], C["yellow"]], light=False)
    # 右：口のがん細胞（いびつな形・大きな核）
    for i, (x, y, r) in enumerate([(200, 150, 26), (236, 190, 24), (196, 214, 22), (248, 140, 18)]):
        c.shape(blob((x, y), r, 11, .16, 10 + i), [C["pink_l"], C["pink"], C["purple"]], shade=C["purple_d"], edge=True)
        c.shape(blob((x + 2, y + 1), r * .48, 9, .12, 20 + i), [C["purple"], C["blue"]], shade=C["blue_d"])
    # 上：タイム（左へ）とクローブ（右へ）
    thyme_sprig(c, (98, 70), math.radians(115), 58, 2)
    thyme_sprig(c, (112, 64), math.radians(100), 52, 4)
    for k, (x, a) in enumerate([(196, 1.9), (212, 1.62), (228, 1.35)]):
        clove_bud(c, (x, 22), a, 62, k)
    for (x1, y1, x2, y2) in [(100, 132, 92, 150), (214, 92, 214, 118)]:
        c.add(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#7a5cc0" stroke-width="1.4" stroke-dasharray="3 3" marker-end="url(#foa)"/>')
    c.defs.append('<marker id="foa" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7a5cc0"/></marker>')
    svg = c.svg("精油と口の菌・がん細胞", "0 0 300 300")
    labels = [
        {"x": 6, "y": 4, "w": 40, "cls": "tag", "text": "試験管の中の研究"},
        {"x": 3, "y": 76, "w": 44, "cls": "res", "title": "口の菌・カビ", "text": "タイムが最も強く作用"},
        {"x": 53, "y": 76, "w": 45, "cls": "res", "title": "口のがん細胞", "text": "クローブが最も強く増殖を抑え、細胞死を促した"},
    ]
    return svg, labels

def particle(c, ctr, R, broken=False, seed=1):
    rnd = random.Random(seed)
    n = 18
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-.05, .05)
        if broken and rnd.random() < .45: continue
        rr = R * (1 + (rnd.uniform(-.25, .1) if broken else 0))
        p0 = (ctr[0] + math.cos(a) * (rr - 3), ctr[1] + math.sin(a) * (rr - 3)); p1 = (ctr[0] + math.cos(a) * (rr + 12), ctr[1] + math.sin(a) * (rr + 12))
        col = [C["orange"], C["yellow"]] if i % 3 else [C["turq"], C["mint"]]
        c.shape(tube([p0, p1], 1.5, 1.1), col, light=False, opacity=.8 if broken else 1)
        c.shape(ellipse(p1, 4, 3.3, a), col[::-1], light=False, opacity=.8 if broken else 1)
    if broken:
        pts = [(ctr[0] + math.cos(2 * math.pi * i / 14) * R * rnd.uniform(.72, 1.08), ctr[1] + math.sin(2 * math.pi * i / 14) * R * rnd.uniform(.7, 1.05)) for i in range(14)]
        d = smooth(pts, True)
    else:
        d = blob(ctr, R, 16, .03, seed)
    c.shape(d, c.rad([(0, C["pink_l"], 1), (.6, C["pink"], 1), (1, C["purple"], 1)], .38, .34, .8), shade=C["blue"], edge=True, opacity=.85 if broken else 1)
    pts = [(ctr[0] - R * .5 + i * R * .1, ctr[1] + R * .18 * math.sin(i * 1.1)) for i in range(11)]
    c.add(f'<path d="{smooth(pts)}" fill="none" stroke="{C["turq"]}" stroke-width="2.6" stroke-linecap="round" opacity="{.35 if broken else .6}"/>')

def fig_virus():
    """レモン精油とウイルス（試験管）：処理していない粒子 → レモン精油 → 形のくずれた粒子"""
    c = Canvas("fv", 53, 300)
    # 背景のやわらかな帯（左から右への流れ）
    c.shape(smooth([(10, 150), (80, 96), (160, 110), (240, 90), (292, 130), (292, 210), (220, 236), (140, 220), (60, 236), (10, 200)], True), [C["turq_l"], C["yellow_l"], C["pink_l"]], light=False, edge=True, opacity=.5, angle=0)
    particle(c, (70, 160), 40, False, 2)
    particle(c, (230, 160), 40, True, 5)
    # 中央：レモン（輪切り）と精油のしずく
    c.shape(ellipse((150, 84), 26, 26), c.rad([C["yellow_l"], C["yellow"], C["orange"]]), shade=C["orange"], edge=True)
    for k in range(8):
        a = 2 * math.pi * k / 8
        c.shape(smooth([(150, 84), (150 + math.cos(a - .32) * 20, 84 + math.sin(a - .32) * 20), (150 + math.cos(a + .32) * 20, 84 + math.sin(a + .32) * 20)], True, .3), [C["yellow_l"], C["cream"]], light=False, opacity=.8)
    for (x, y, r) in [(140, 128, 5), (156, 144, 4), (146, 160, 3.4), (162, 120, 3)]:
        c.shape(smooth([(x, y - r * 1.6), (x + r, y), (x, y + r), (x - r, y)], True, .6), [C["yellow"], C["orange"]], light=True, opacity=.9)
    svg = c.svg("レモン精油とウイルス", "0 0 300 300")
    labels = [
        {"x": 6, "y": 4, "w": 40, "cls": "tag", "text": "試験管の中の研究"},
        {"x": 4, "y": 76, "w": 40, "cls": "res muted", "title": "処理なし", "text": "形がくずれた粒子 10〜17%"},
        {"x": 56, "y": 76, "w": 42, "cls": "res", "title": "レモン精油で処理", "num": "80〜86%", "text": "の粒子で形がくずれた"},
        {"x": 36, "y": 40, "w": 28, "cls": "mid", "text": "レモン精油"},
    ]
    return svg, labels

def patchouli_sprig(c, base, L=70):
    c.shape(tube([base, (base[0] + 2, base[1] - L * .5), (base[0], base[1] - L)], 2, 1.4), [C["green_d"], C["green"]], light=False)
    for i, (t, l, w) in enumerate([(.3, 30, 13), (.62, 26, 11), (.9, 20, 9)]):
        p = (base[0] + 1, base[1] - L * t)
        for s in (-1, 1):
            a = (-0.4 if s > 0 else math.pi + .4) - (.15 * i if s > 0 else -.15 * i)
            c.shape(leafd(p, a, l, w, .6, .05 * -s, flip=s < 0), [C["green"], C["mint"], C["yellow"]], shade=C["green_d"], angle=60)

def fig_heat():
    """パチョリ精油と熱中症マウス（動物）：熱（背景のグラデーション）・マウス・守られた臓器を1枚に"""
    c = Canvas("fh", 57, 300)
    # 熱：背景の大きな円弧（オレンジ→ピンク）
    for k, r in enumerate([150, 118, 88]):
        c.shape(ellipse((250, 40), r, r), [C["yellow"], C["orange"], C["pink"]], light=False, edge=True, opacity=.18 + k * .06, angle=120)
    # マウス
    c.shape(tube([(70, 196), (46, 216), (40, 244), (60, 262), (96, 264)], 4, 1.4), [C["pink_l"], C["pink"]], light=False)
    body = smooth([(66, 194), (74, 158), (108, 136), (152, 130), (184, 140), (200, 144), (222, 148), (240, 162), (258, 184), (244, 194), (220, 196), (190, 204), (150, 212), (104, 212)], True)
    c.shape(body, [C["purple"], C["blue"], C["turq"]], shade=C["blue_d"], angle=20, edge=True)
    c.shape(ellipse((200, 128), 20, 24, -.35), [C["pink_l"], C["pink"]], shade=C["coral"])
    c.add(f'<circle cx="226" cy="160" r="4" fill="{C["ink"]}"/><circle cx="225" cy="159" r="1.2" fill="#fff"/><circle cx="257" cy="184" r="3.6" fill="{C["pink"]}"/>')
    # 体の中の臓器（半透明で透かす）：肝臓と小腸
    c.shape(smooth([(132, 160), (166, 154), (186, 160), (176, 172), (150, 178), (130, 174)], True), [C["orange"], C["coral"]], light=True, opacity=.92)
    pts = [(110, 178), (122, 170), (130, 184), (118, 194), (104, 188), (100, 176)]
    c.add(f'<path d="{smooth(pts, True)}" fill="none" stroke="{C["yellow"]}" stroke-width="6" opacity=".95" stroke-linecap="round"/>')
    # 拡大の円：腸の細胞どうしのつなぎ目
    c.shape(ellipse((80, 80), 44, 44), c.rad([(0, "#fffaf2", 1), (1, "#ffe9f0", 1)]), light=False, edge=True)
    for i in range(5):
        x = 50 + i * 15
        c.shape(smooth([(x, 52), (x + 13, 52), (x + 13, 108), (x, 108)], True, .25), [C["pink_l"], C["pink"]], light=False, opacity=.9)
        if i < 4: c.add(f'<circle cx="{x + 14}" cy="60" r="2.2" fill="{C["turq"]}"/><circle cx="{x + 14}" cy="66" r="2.2" fill="{C["turq"]}"/>')
    c.add('<path d="M112 108 L118 170" stroke="#9b6bff" stroke-width="1.2" stroke-dasharray="3 3"/>')
    patchouli_sprig(c, (272, 290), 84)
    svg = c.svg("パチョリと熱中症マウス", "0 0 300 300")
    labels = [
        {"x": 50, "y": 4, "w": 46, "cls": "tag", "text": "動物（マウス）での研究"},
        {"x": 36, "y": 14, "w": 30, "cls": "zoom", "text": "拡大：腸の細胞のつなぎ目（模式図）。ZO-1・オクルディンが増え、バリアを保った"},
        {"x": 44, "y": 72, "w": 28, "cls": "res", "title": "肝臓", "text": "組織の傷みが軽い"},
        {"x": 2, "y": 76, "w": 38, "cls": "res", "title": "体温・全身", "text": "体温の回復が早く、炎症物質の急増を抑えた"},
    ]
    return svg, labels

if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, "svg"); os.makedirs(out, exist_ok=True)
    meta = {}
    for k, fn in {"oral": fig_oral, "virus": fig_virus, "heat": fig_heat}.items():
        s, lab = fn(); open(os.path.join(out, f"fig-{k}.svg"), "w").write(s); meta[k] = lab
    json.dump(meta, open(os.path.join(here, "figures.json"), "w"), ensure_ascii=False, indent=1)
    print("ok")
