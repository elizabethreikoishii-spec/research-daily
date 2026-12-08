# -*- coding: utf-8 -*-
"""ELIGŌ 手描きフラット画風（v2）の描画部品。デザインルールは DESIGN.md。
  ・ベタ塗りの色面が主体。グラデーション・粒子・フィルター・半透明の重ねは使わない
  ・外形は色面で表す。チャコールの線は、構造を分かるようにする箇所だけ（端は丸く、太さはほぼ一定）
  ・白い曲線・白い点でハイライト
  ・曲線にはわずかな揺らぎ（乱数のシード固定。形をゆがめるほどは揺らさない）
"""
import math, random, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "eligo"))
from draw import smooth, f, rot

INK = "#3a3546"     # チャコールの線
LW = 1.7            # 線の太さ（200×200 基準）
WHITE = "#ffffff"

# パレット（本人が用意した参考値）＋識別に必要な色
P = {
    # 植物・葉
    "leaf_l": "#c6eaa6", "leaf": "#72c2a5", "leaf_d": "#428a9a", "leaf_b": "#4d6abd",
    # 花・果実
    "fruit_y": "#f8d897", "fruit_o": "#f2a377", "fruit_r": "#e27488", "fruit_p": "#b36ab9",
    # 細胞・微生物
    "cell_m": "#a3ddcc", "cell_t": "#62b5c9", "cell_i": "#6668d8", "cell_v": "#a383dd",
    # 臓器・組織
    "org_l": "#f6c3af", "org_p": "#e38393", "org_m": "#c75b98", "org_v": "#8c67c7",
    # 樹脂・根茎
    "res_l": "#fbe7ab", "res_y": "#f5c374", "res_b": "#d38e68", "res_d": "#b0697e",
    # 追加（識別に必要な色）
    "lemon": "#f9d65a", "lemon_d": "#efb93a", "mouse": "#f3eff7", "mouse_d": "#ddd4e8", "glass": "#e9f6f8",
}

def wob(pts, amt=.6, seed=1):
    """点列に小さな揺らぎを加える（手描きのニュアンス）"""
    r = random.Random(seed)
    return [(x + r.uniform(-amt, amt), y + r.uniform(-amt, amt)) for x, y in pts]

def shp(d, fill, extra=""):
    return f'<path d="{d}" fill="{fill}"{extra}/>'

def line(d, color=INK, w=LW, extra=""):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{extra}/>'

def hl(d, w=1.8, op=.95):
    """白いハイライトの曲線"""
    return line(d, WHITE, w, f' opacity="{op}"')

def dot(c, r, fill):
    return f'<circle cx="{f(c[0])}" cy="{f(c[1])}" r="{f(r)}" fill="{fill}"/>'

def blobd(c, r, n=12, rough=.08, seed=1, sq=1., rotate=0., k=.5):
    rnd = random.Random(seed)
    pts = [(c[0] + math.cos(2 * math.pi * i / n) * r * (1 + rnd.uniform(-rough, rough)), c[1] + math.sin(2 * math.pi * i / n) * r * sq * (1 + rnd.uniform(-rough, rough))) for i in range(n)]
    if rotate: pts = [rot(p, c, rotate) for p in pts]
    return smooth(pts, True, k)

def ell(c, rx, ry, a=0., n=14, seed=None, amt=.4):
    pts = [rot((c[0] + math.cos(2 * math.pi * i / n) * rx, c[1] + math.sin(2 * math.pi * i / n) * ry), c, a) for i in range(n)]
    if seed is not None: pts = wob(pts, amt, seed)
    return smooth(pts, True)

def leaf(base, angle, L, W, shape=.85, bend=0., n=14, seed=None, asym=.9):
    """葉・花びら（パス文字列）と、中央の筋の点列"""
    dx, dy = math.cos(angle), math.sin(angle); nx, ny = -dy, dx
    def ax(t):
        b = bend * L * math.sin(math.pi * t) * t
        return (base[0] + dx * L * t + nx * b, base[1] + dy * L * t + ny * b)
    Lp, Rp = [], []
    for i in range(n + 1):
        t = i / n; a = ax(t); w = W * math.sin(math.pi * t ** shape) ** .8
        Lp.append((a[0] + nx * w, a[1] + ny * w)); Rp.append((a[0] - nx * w * asym, a[1] - ny * w * asym))
    pts = Lp[:-1] + [ax(1)] + Rp[::-1][1:]
    if seed is not None: pts = wob(pts, .25, seed)
    return smooth(pts, True), [ax(t / 6) for t in range(1, 6)]

def tube(pts, w0, w1=None):
    w1 = w0 if w1 is None else w1
    Lp, Rp = [], []; n = len(pts)
    for i, p in enumerate(pts):
        q = pts[min(n - 1, i + 1)]; r0 = pts[max(0, i - 1)]
        tx, ty = q[0] - r0[0], q[1] - r0[1]; m = math.hypot(tx, ty) or 1
        w = w0 + (w1 - w0) * i / (n - 1)
        Lp.append((p[0] - ty / m * w, p[1] + tx / m * w)); Rp.append((p[0] + ty / m * w, p[1] - tx / m * w))
    return smooth(Lp + Rp[::-1], True)

def svg(body, label="", vb="0 0 200 200"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}">{body}</svg>'
