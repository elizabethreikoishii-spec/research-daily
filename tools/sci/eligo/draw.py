# -*- coding: utf-8 -*-
"""ELIGŌ 科学イラストの描画部品（植物）。デザインルールは tools/sci/eligo/DESIGN.md。

Servier Medical Art と並べて違和感がないように、同じ描き方にそろえる：
  ・グラデーションは使わない。平らな色面を重ねる（基本色 → 影 → 明るい面 → 白いつや）
  ・光は左上から。影は右下側、明るい面は左上側
  ・外形の輪郭線だけ、ほぼ黒（#2b2a30）の細い線。内側の葉脈などは同系色の濃い線
  ・viewBox は 0 0 200 200 を基準に描く（登録時に絵の外接矩形に合わせ直す）
"""
import math, random, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from curves import fit_path, chaikin  # なめらかな曲線（Paper.js の simplify と同じ方法）

OUT = "#2b2a30"     # 輪郭線の色
OW = 0.75           # 輪郭線の太さ（200×200 基準）
DW = 0.5           # 内側の線（葉脈など）の太さ

def _hex(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def _to(a): return "#" + "".join(f"{max(0, min(255, round(v))):02x}" for v in a)
def mix(a, b, t): A, B = _hex(a), _hex(b); return _to([x + (y - x) * t for x, y in zip(A, B)])
def dark(c, t=.2): return mix(c, "#1c1a24", t)
def light(c, t=.35): return mix(c, "#ffffff", t)

def tone(base, sh=.2, li=.38):
    """基本色から、影・明るい面・線の色を作る"""
    return {"base": base, "shade": dark(base, sh), "light": light(base, li), "line": dark(base, .45)}

# 色の基本セット（彩度は中程度。自然な色）
LEAF = tone("#5f9a48")          # ふつうの葉
LEAF_DARK = tone("#4a7f3e")     # 濃い葉（パチョリ・ローズマリー）
LEAF_GREY = tone("#86a07a")     # 灰緑（ラベンダー・セージ）
LEAF_BLUE = tone("#7fa89a")     # 青緑（ユーカリ）
STEM = tone("#6e8a3c")          # 若い茎
WOOD = tone("#8a6a4c")          # 木質の茎

def f(x): return f"{x:.1f}".rstrip("0").rstrip(".") if abs(x - round(x)) > 1e-6 else str(int(round(x)))

FIT_TOL = .12       # ベジェ近似で許す誤差（200×200 基準）

def smooth(pts, closed=False, k=.5):
    """点列を通る滑らかな曲線。
    点が多いとき（計算で作った外形）は、ベジェ曲線で当てはめ直す → カクつきがなく、データも軽い。
    点が少ないとき（手で置いた制御点）は Catmull-Rom で点を通る曲線にする。"""
    n = len(pts)
    if n < 2: return ""
    if n >= 14: return fit_path(pts, closed, FIT_TOL)
    P = (lambda i: pts[i % n]) if closed else (lambda i: pts[max(0, min(n - 1, i))])
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(n if closed else n - 1):
        p0, p1, p2, p3 = P(i - 1), P(i), P(i + 1), P(i + 2)
        c1 = (p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3)
        c2 = (p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3)
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d + ("Z" if closed else "")

def path(d, fill="none", stroke=None, w=None, extra=""):
    s = f'<path d="{d}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{w or OW}" stroke-linecap="round" stroke-linejoin="round"'
    return s + extra + "/>"

def rot(p, c, a):
    x, y = p[0] - c[0], p[1] - c[1]; ca, sa = math.cos(a), math.sin(a)
    return (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca)

# ---------- 葉 ----------
PROFILE = {
    # 幅の形（t=0 付け根 → 1 先端）
    "lanceolate": lambda t: math.sin(math.pi * t ** .85) ** .9,                 # 披針形（ミント・ユーカリ）
    "ovate": lambda t: math.sin(math.pi * t ** .62) ** .8,                      # 卵形（パチョリ・ローズ）
    "linear": lambda t: min(1, t * 9) * (1 - t) ** .35,                         # 線形（ラベンダー・ティーツリー）
    "needle": lambda t: min(1, t * 12) * (1 - t ** 3) ** .6,                    # 針状（ローズマリー）
    "elliptic": lambda t: math.sin(math.pi * t) ** .75,                         # 楕円
    "small": lambda t: (t ** .5) * (1 - t) ** .75 / .44,                        # 小葉：付け根が丸く先がとがる（タイム）
}

def leaf(base, angle, L, W, shape="lanceolate", pal=LEAF, bend=0., serr=0., teeth=0, veins=0, asym=.92, midrib=True, flip=False, n=48):
    """1枚の葉。base=付け根、angle=向き（ラジアン、0=右、-π/2=上）、L=長さ、W=半幅。
    bend=しなり（L に対する比）、serr=鋸歯の深さ（W に対する比）、teeth=鋸歯の数、veins=側脈の対の数"""
    prof = PROFILE[shape]
    small = L < 24
    n = max(40, min(96, int(L * 2.2 * (2 if teeth else 1))))  # 小さな葉も点を多く取り、あとでベジェに当てはめて軽くする
    dx, dy = math.cos(angle), math.sin(angle); nx, ny = -dy, dx
    if flip: nx, ny = -nx, -ny
    def axis(t):
        b = bend * L * math.sin(math.pi * t) * t
        return (base[0] + dx * L * t + nx * b, base[1] + dy * L * t + ny * b)
    def wid(t):
        w = W * prof(t)
        if teeth and .08 < t < .96:
            u = t * teeth; fr = u - math.floor(u)
            w *= 1 - serr * (1 - fr) ** 1.6 * min(1, (t - .08) * 6)
        return w
    L1, R1 = [], []
    for i in range(n + 1):
        t = i / n; a = axis(t); w = wid(t)
        # 軸の向き（しなりを考えた法線）
        a2 = axis(min(1, t + 1e-3)); a1 = axis(max(0, t - 1e-3))
        tx, ty = a2[0] - a1[0], a2[1] - a1[1]; m = math.hypot(tx, ty) or 1
        px, py = -ty / m, tx / m
        L1.append((a[0] + px * w, a[1] + py * w)); R1.append((a[0] - px * w * asym, a[1] - py * w * asym))
    tip = axis(1)
    outline = L1[:-1] + [tip] + R1[::-1][1:]
    mid = [axis(i / n) for i in range(n + 1)]
    o = []
    if small:
        d = smooth(outline, True)
        am = axis(.5); a2 = axis(.501); tx, ty = a2[0] - am[0], a2[1] - am[1]; m = math.hypot(tx, ty) or 1
        side = L1 if (-ty / m + tx / m) > 0 else R1
        o.append(path(d, pal["base"]))
        o.append(path(smooth(mid[::2] + side[::-2], True), pal["shade"]))
        if midrib: o.append(f'<path d="M{f(mid[1][0])} {f(mid[1][1])}L{f(mid[-3][0])} {f(mid[-3][1])}" stroke="{pal["line"]}" stroke-width="{DW}" opacity=".7"/>')
        o.append(path(d, stroke=mix(OUT, pal["base"], .25), w=OW * (.45 + .55 * min(1, L / 24))))   # 小さい葉ほど輪郭を細く（Servier と同じ線の比率）
        return "".join(o), tip
    o.append(path(smooth(outline, True), pal["base"]))
    # 影：光は左上から。法線が右下を向く側を影にする
    am = axis(.5); a2 = axis(.501); tx, ty = a2[0] - am[0], a2[1] - am[1]; m = math.hypot(tx, ty) or 1
    pxm, pym = -ty / m, tx / m
    side_shade = L1 if (pxm + pym) > 0 else R1
    shade = mid + side_shade[::-1]
    o.append(path(smooth(shade, True), pal["shade"], extra=' opacity=".9"'))
    # 明るい面：反対側の内側に細い帯
    other = L1 if side_shade is R1 else R1
    hl = [((m[0] * .55 + e[0] * .45), (m[1] * .55 + e[1] * .45)) for m, e in zip(mid, other)][6:int(n * .8)]
    hl2 = [((m[0] * .12 + e[0] * .88), (m[1] * .12 + e[1] * .88)) for m, e in zip(mid, other)][6:int(n * .8)]
    if len(hl) > 3 and not small: o.append(path(smooth(hl + hl2[::-1], True), pal["light"], extra=' opacity=".55"'))
    # 葉脈
    if midrib: o.append(path(smooth(mid[1:-2]), stroke=pal["line"], w=DW * 1.25, extra=' opacity=".8"'))
    for k in range(veins):
        t0 = .14 + .72 * (k + .5) / veins
        for sgn, side in ((1, L1), (-1, R1)):
            j = int(n * min(.97, t0 + .16)); a = axis(t0); e = side[j]
            c = ((a[0] + e[0]) / 2 + (axis(t0 + .1)[0] - a[0]) * .5, (a[1] + e[1]) / 2 + (axis(t0 + .1)[1] - a[1]) * .5)
            ee = (a[0] + (e[0] - a[0]) * .88, a[1] + (e[1] - a[1]) * .88)
            o.append(path(f"M{f(a[0])} {f(a[1])}Q{f(c[0])} {f(c[1])} {f(ee[0])} {f(ee[1])}", stroke=pal["line"], w=DW, extra=' opacity=".6"'))
    o.append(path(smooth(outline, True), stroke=OUT, w=OW))
    return "".join(o), tip

# ---------- 茎 ----------
def stem(pts, w=3, pal=STEM, k=.5):
    """茎・枝。輪郭（濃い線）→本体→明るい筋 の3層"""
    d = smooth(pts, k=k)
    return (path(d, stroke=OUT, w=w + OW * 2) + path(d, stroke=pal["base"], w=w)
            + path(d, stroke=pal["light"], w=max(.5, w * .28), extra=' opacity=".7" transform="translate(-0.4 -0.3)"'))

def blob(c, r, pal, rough=.12, seed=1, n=10, sq=1., rotate=0., gloss=True, shade=True):
    """丸みのある不定形（樹脂の粒・根茎のこぶ・つぼみ）"""
    rnd = random.Random(seed)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = r * (1 + rnd.uniform(-rough, rough))
        p = (c[0] + math.cos(a) * rr, c[1] + math.sin(a) * rr * sq)
        pts.append(rot(p, c, rotate))
    d = smooth(pts, True)
    # 影は「影の色の全体」の上に、少し縮めて左上にずらした基本色を重ねる → 右下に三日月形の影が残る
    if shade:
        sc = .9
        o = [path(d, pal["shade"]), f'<path d="{d}" fill="{pal["base"]}" transform="translate({f(c[0] - r * .07)} {f(c[1] - r * .07 * sq)}) scale({sc}) translate({f(-c[0])} {f(-c[1])})"/>']
        o.append(f'<path d="{d}" fill="{pal["light"]}" opacity=".45" transform="translate({f(c[0] - r * .22)} {f(c[1] - r * .24 * sq)}) scale(.5) translate({f(-c[0])} {f(-c[1])})"/>')
    else:
        o = [path(d, pal["base"])]
    if gloss:
        g = rot((c[0] - r * .38, c[1] - r * .42 * sq), c, rotate)
        o.append(f'<ellipse cx="{f(g[0])}" cy="{f(g[1])}" rx="{f(r * .22)}" ry="{f(r * .13 * max(.6, sq))}" transform="rotate({f(-35 + math.degrees(rotate))} {f(g[0])} {f(g[1])})" fill="#fff" opacity=".8"/>')
    o.append(path(d, stroke=OUT, w=OW))
    return "".join(o)

def svg(body, label=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="{label}">{body}</svg>'
