# -*- coding: utf-8 -*-
"""新しい画風（グレインのあるグラデーション）の描画技術の試作"""
import sys, math, random
sys.path.insert(0, "../eligo")
from draw import smooth, f

def defs(uid, seed=7):
    return f'''<defs>
  <!-- 点描（スティップル）：色面のアルファをノイズと比べ、粒子の密度で濃淡を出す -->
  <filter id="{uid}s" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="{seed}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -.3" result="na"/>
    <feComposite in="SourceAlpha" in2="na" operator="arithmetic" k1="0" k2="1" k3="-1" k4="0" result="diff"/>
    <feComponentTransfer in="diff" result="m"><feFuncA type="linear" slope="40" intercept="0"/></feComponentTransfer>
    <feComposite in="SourceGraphic" in2="m" operator="in" result="dots"/>
    <feColorMatrix in="dots" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 60 0"/>
  </filter>
  <!-- ごく細かなグレイン（全体にうっすら） -->
  <filter id="{uid}g" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="{seed + 1}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -.9 .62" result="w"/>
    <feComposite in="w" in2="SourceAlpha" operator="in" result="w2"/>
    <feBlend in="w2" in2="SourceGraphic" mode="soft-light" result="b"/>
    <feComposite in="b" in2="SourceAlpha" operator="in"/>
  </filter>
</defs>'''

def grad(uid, gid, stops, kind="linear", **kw):
    st = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    if kind == "linear":
        return f'<linearGradient id="{uid}{gid}" x1="{kw.get("x1",0)}" y1="{kw.get("y1",0)}" x2="{kw.get("x2",1)}" y2="{kw.get("y2",1)}">{st}</linearGradient>'
    return f'<radialGradient id="{uid}{gid}" cx="{kw.get("cx",.4)}" cy="{kw.get("cy",.35)}" r="{kw.get("r",.75)}">{st}</radialGradient>'

def blobpts(c, r, n=12, rough=.1, seed=1, sq=1.):
    rnd = random.Random(seed)
    return [(c[0] + math.cos(2 * math.pi * i / n) * r * (1 + rnd.uniform(-rough, rough)), c[1] + math.sin(2 * math.pi * i / n) * r * sq * (1 + rnd.uniform(-rough, rough))) for i in range(n)]

def layer(d, u, fill_id, shade_id=None, hl_id=None, extra=""):
    """1つの形：グラデーションの面 → 点描の影 → 点描の明るい面"""
    o = f'<path d="{d}" fill="url(#{u}{fill_id})" {extra}/>'
    if shade_id: o += f'<path d="{d}" fill="url(#{u}{shade_id})" filter="url(#{u}s)"/>'
    if hl_id: o += f'<path d="{d}" fill="url(#{u}{hl_id})" filter="url(#{u}s)"/>'
    return o

def cell():
    u = "ce"
    G = [grad(u, "m", [(0, "#ffc2d1", 1), (.6, "#ff8fa3", 1), (1, "#ff9a5a", 1)], x1=.1, y1=0, x2=.9, y2=1),
         # 外縁に向かってアルファを落とし、点描で輪郭が粒子になって消える
         grad(u, "mr", [(0, "#ff8fa3", 0), (.78, "#ff8fa3", 0), (1, "#ff8fa3", 0)], "radial", cx=.5, cy=.5, r=.5),
         grad(u, "ms", [(0, "#8a3cff", 0), (.55, "#8a3cff", 0), (1, "#7a2ccf", .85)], x1=.2, y1=.1, x2=.85, y2=1),
         grad(u, "mh", [(0, "#fff6e8", .9), (.4, "#fff6e8", 0), (1, "#fff6e8", 0)], x1=.1, y1=0, x2=.7, y2=.8),
         grad(u, "n", [(0, "#c49bff", .95), (1, "#4f7bff", .95)], x1=0, y1=0, x2=1, y2=1),
         grad(u, "ns", [(0, "#1d2a8f", 0), (.5, "#1d2a8f", 0), (1, "#1d2a8f", .8)], x1=.2, y1=.1, x2=.9, y2=1),
         grad(u, "k", [(0, "#ffe27a", .95), (1, "#ff7a5c", .95)], x1=0, y1=0, x2=1, y2=0),
         grad(u, "e", [(0, "#5ee3d6", .8), (1, "#4aa8ff", .6)], x1=0, y1=0, x2=1, y2=1),
         grad(u, "v", [(0, "#c9f7dc", .95), (1, "#4fcf9f", .85)], "radial")]
    o = []
    mem = smooth(blobpts((100, 100), 84, 14, .07, 4, .92), True)
    o.append(layer(mem, u, "m", "ms", "mh"))
    # 細胞膜（内側に半透明の帯）
    o.append(f'<path d="{mem}" fill="none" stroke="#fff3e6" stroke-width="5" opacity=".35"/>')
    for k in range(4):
        pts = [(58 + k * 6, 60 + k * 9), (80, 54 + k * 10), (104, 70 + k * 8), (126, 62 + k * 11), (146, 76 + k * 9)]
        o.append(f'<path d="{smooth(pts)}" fill="none" stroke="url(#{u}e)" stroke-width="5.5" stroke-linecap="round" style="mix-blend-mode:multiply"/>')
    nuc = smooth(blobpts((92, 114), 30, 12, .06, 9), True)
    o.append(layer(nuc, u, "n", "ns"))
    o.append(f'<circle cx="98" cy="108" r="9" fill="#2f3fbf" opacity=".45"/>')
    for (x, y, a) in [(142, 122, 20), (60, 142, -30), (128, 152, 60)]:
        o.append(f'<g transform="rotate({a} {x} {y})" style="mix-blend-mode:multiply"><ellipse cx="{x}" cy="{y}" rx="15" ry="7" fill="url(#{u}k)"/><path d="M{x-10} {y}q3-5 6 0t6 0t6 0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/></g>')
    rnd = random.Random(2)
    for _ in range(9):
        x, y = rnd.uniform(52, 150), rnd.uniform(48, 160)
        o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(3, 6))}" fill="url(#{u}v)" opacity=".9"/>')
    body = "".join(o)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">{defs(u)}<defs>{"".join(G)}</defs><g filter="url(#{u}g)">{body}</g></svg>'

if __name__ == "__main__":
    open("proto_cell.svg", "w").write(cell())
