# -*- coding: utf-8 -*-
"""ELIGŌ エディトリアル画風（試作 v0）の描画部品。
  ・黒い輪郭線は使わない。色面の境界で形を出す
  ・色相が変わるグラデーション（ピンク→オレンジ、パープル→ブルー、ブルー→ターコイズ、グリーン→イエロー…）
  ・影と光は「点描（スティップル）」：アルファのグラデーションをノイズと比べ、粒子の密度で濃淡を出す
  ・輪郭付近は粒子になってやわらかく消える（edge=True）
  ・半透明の重なり（opacity・乗算）
  ・全体にごく細かなグレイン
使い方：c = Canvas("ce"); c.shape(d, ["#ffc2d1", "#ff9a5a"], ...); c.svg()
"""
import math, random, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "eligo"))
from draw import smooth, f, rot  # 滑らかな曲線（Catmull-Rom→ベジェ）

# ---- 色（中心の8色と、その明暗） ----
C = {
    "pink": "#ff8fab", "pink_l": "#ffc6d6", "coral": "#ff7a6b", "orange": "#ff9a4d", "yellow": "#ffd65e", "yellow_l": "#fff0a8",
    "purple": "#9b6bff", "purple_d": "#5b2fc9", "blue": "#4f7bff", "blue_d": "#2a3fb8", "turq": "#2ec7c9", "turq_l": "#7fe8e0",
    "mint": "#8fe3c0", "mint_d": "#3fbf95", "green": "#4fbf7a", "green_d": "#2f8f68", "cream": "#fff4e6", "brown": "#b8673f", "brown_d": "#7a3b26",
    "ink": "#2a2440",
}

class Canvas:
    def __init__(self, uid, seed=7, size=200):
        self.u, self.seed, self.size = uid, seed, size
        self.defs, self.body, self.n = [], [], 0

    def _id(self, p="g"):
        self.n += 1
        return f"{self.u}{p}{self.n}"

    def lin(self, stops, x1=0, y1=0, x2=1, y2=1):
        """stops: [(位置, 色, 不透明度)] または 色のリスト（等間隔・不透明）"""
        if isinstance(stops[0], str): stops = [(i / (len(stops) - 1), c, 1) for i, c in enumerate(stops)]
        i = self._id()
        self.defs.append(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">' + "".join(f'<stop offset="{o:.3f}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops) + "</linearGradient>")
        return f"url(#{i})"

    def rad(self, stops, cx=.4, cy=.35, r=.75, fx=None, fy=None):
        if isinstance(stops[0], str): stops = [(i / (len(stops) - 1), c, 1) for i, c in enumerate(stops)]
        i = self._id()
        fxy = f' fx="{fx}" fy="{fy}"' if fx is not None else ""
        self.defs.append(f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"{fxy}>' + "".join(f'<stop offset="{o:.3f}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops) + "</radialGradient>")
        return f"url(#{i})"

    def add(self, s): self.body.append(s)

    def shape(self, d, fill, shade=None, light=True, angle=45, edge=False, opacity=1, blend=None, shade_amt=.8, light_amt=.5, reach=.5, transform=""):
        """1つの形。fill＝色のリスト（グラデーション、angle の向き）か url(...)。
        shade＝点描の影の色（右下側）、light＝点描の明るい面（左上側）、edge＝輪郭が粒子になって消える"""
        a = math.radians(angle)
        dx, dy = math.cos(a) * .5, math.sin(a) * .5
        x1, y1, x2, y2 = .5 - dx, .5 - dy, .5 + dx, .5 + dy
        if isinstance(fill, (list, tuple)): fill = self.lin(list(fill), x1, y1, x2, y2)
        st = f' opacity="{opacity}"' if opacity != 1 else ""
        if blend: st += f' style="mix-blend-mode:{blend}"'
        tr = f' transform="{transform}"' if transform else ""
        o = f'<g{st}{tr}>'
        flt = f' filter="url(#{self.u}E)"' if edge else ""
        o += f'<path d="{d}" fill="{fill}"{flt}/>'
        if shade:
            g = self.lin([(0, shade, 0), (1 - reach, shade, 0), (1, shade, shade_amt)], x1, y1, x2, y2)
            o += f'<path d="{d}" fill="{g}" filter="url(#{self.u}S)"/>'
        if light:
            lc = light if isinstance(light, str) else "#fffaf0"
            g = self.lin([(0, lc, light_amt), (reach * .75, lc, 0), (1, lc, 0)], x1, y1, x2, y2)
            o += f'<path d="{d}" fill="{g}" filter="url(#{self.u}S)"/>'
        o += "</g>"
        self.add(o)

    def dots(self, pts, r, colors, opacity=1, seed=1, jitter=.25):
        """粒子（小胞・分子・花粉など）"""
        rnd = random.Random(seed)
        for (x, y) in pts:
            col = rnd.choice(colors); rr = r * (1 + rnd.uniform(-jitter, jitter))
            self.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rr)}" fill="{col}" opacity="{opacity}"/>')

    def filters(self):
        u, s = self.u, self.seed
        return f'''<filter id="{u}S" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="{s}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -.3" result="na"/>
<feComposite in="SourceAlpha" in2="na" operator="arithmetic" k1="0" k2="1" k3="-1" k4="0" result="df"/>
<feComponentTransfer in="df" result="m"><feFuncA type="linear" slope="40" intercept="0"/></feComponentTransfer>
<feComposite in="SourceGraphic" in2="m" operator="in" result="d"/>
<feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 60 0"/>
</filter>
<filter id="{u}E" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="1" seed="{s + 3}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="{self.size * .018:.2f}" result="soft"/>
<feComposite in="soft" in2="na" operator="arithmetic" k1="0" k2="2.2" k3="-1" k4="-.25" result="df"/>
<feComponentTransfer in="df" result="m"><feFuncA type="linear" slope="40" intercept="0"/></feComponentTransfer>
<feComposite in="SourceGraphic" in2="m" operator="in"/>
</filter>
<filter id="{u}G" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="{s + 1}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -.9 .62" result="w"/>
<feComposite in="w" in2="SourceAlpha" operator="in" result="w2"/>
<feBlend in="w2" in2="SourceGraphic" mode="soft-light" result="b"/>
<feComposite in="b" in2="SourceAlpha" operator="in"/>
</filter>'''

    def svg(self, label="", vb=None):
        vb = vb or f"0 0 {self.size} {self.size}"
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}"><defs>{self.filters()}{"".join(self.defs)}</defs>'
                f'<g filter="url(#{self.u}G)">{"".join(self.body)}</g></svg>')

def blob(c, r, n=12, rough=.1, seed=1, sq=1., rotate=0.):
    rnd = random.Random(seed)
    pts = [(c[0] + math.cos(2 * math.pi * i / n) * r * (1 + rnd.uniform(-rough, rough)), c[1] + math.sin(2 * math.pi * i / n) * r * sq * (1 + rnd.uniform(-rough, rough))) for i in range(n)]
    if rotate: pts = [rot(p, c, rotate) for p in pts]
    return smooth(pts, True)

def ellipse(c, rx, ry, a=0., n=16):
    pts = [rot((c[0] + math.cos(2 * math.pi * i / n) * rx, c[1] + math.sin(2 * math.pi * i / n) * ry), c, a) for i in range(n)]
    return smooth(pts, True)

def leafd(base, angle, L, W, shape=.85, bend=0., n=18, flip=False):
    """葉・花びらの形（パス文字列）"""
    dx, dy = math.cos(angle), math.sin(angle); nx, ny = -dy, dx
    if flip: nx, ny = -nx, -ny
    def ax(t):
        b = bend * L * math.sin(math.pi * t) * t
        return (base[0] + dx * L * t + nx * b, base[1] + dy * L * t + ny * b)
    Lp, Rp = [], []
    for i in range(n + 1):
        t = i / n; a = ax(t); w = W * math.sin(math.pi * t ** shape) ** .85
        Lp.append((a[0] + nx * w, a[1] + ny * w)); Rp.append((a[0] - nx * w * .9, a[1] - ny * w * .9))
    pts = Lp[:-1] + [ax(1)] + Rp[::-1][1:]
    return smooth(pts, True)

def tube(pts, w0, w1=None):
    """太さが変わる管（茎・枝・突起）"""
    w1 = w0 if w1 is None else w1
    L, R = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        q = pts[min(n - 1, i + 1)] if i < n - 1 else p; r0 = pts[max(0, i - 1)]
        tx, ty = q[0] - r0[0], q[1] - r0[1]; m = math.hypot(tx, ty) or 1
        w = w0 + (w1 - w0) * i / (n - 1)
        L.append((p[0] - ty / m * w, p[1] + tx / m * w)); R.append((p[0] + ty / m * w, p[1] - tx / m * w))
    return smooth(L + R[::-1], True)
