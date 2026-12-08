#!/usr/bin/env python3
"""科学イラスト素材の「色だけ」を ELIGŌ のパレットに寄せて塗り替える（形・陰影・線はそのまま）。
考え方：素材の色を色相ごとのグループに分け、グループごとに目標の色（パレット）を決める。
各色の「グループ内での明るさの差」は保つので、Servier の陰影（基本色・影・明るい面）はそのまま残る。
  ・ほぼ黒の線（#333 など）→ チャコール #3a3546
  ・白はそのまま
  ・灰色のグループは "grey" で目標を指定（指定しなければそのまま）
使い方: from recolor import recolor; recolor(svg文字列, {"hue角度 or 'grey'": "#目標色", ...}, sat=1.0)
"""
import re, colorsys

INK = "#3a3546"

def _hex(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

def _to(rgb): return "#" + "".join(f"{max(0, min(255, round(v * 255))):02x}" for v in rgb)

def _hls(h): return colorsys.rgb_to_hls(*_hex(h))

COLOR_RE = re.compile(r'((?:fill|stroke|stop-color)\s*[:=]\s*"?)(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\b')

def recolor(svg, mapping, sat=1.0, keep_light=True):
    cols = set(m.group(2).lower() for m in COLOR_RE.finditer(svg))
    hue_keys = [k for k in mapping if k != "grey"]
    groups = {}
    info = {}
    for c in cols:
        h, l, s = _hls(c)
        if l > .97 and s < .3: info[c] = ("white", None); continue
        if l < .26 and s < .35: info[c] = ("ink", None); continue
        if s < .12 or (l > .85 and s < .2):
            key = "grey" if "grey" in mapping else None
        else:
            hd = h * 360
            key = min(hue_keys, key=lambda k: min(abs(hd - k), 360 - abs(hd - k))) if hue_keys else None
        info[c] = ("map", key)
        if key is not None: groups.setdefault(key, []).append(l)
    med = {k: sorted(v)[len(v) // 2] for k, v in groups.items()}
    out = {}
    for c, (kind, key) in info.items():
        if kind == "white": out[c] = c; continue
        if kind == "ink": out[c] = INK; continue
        if key is None: out[c] = c; continue
        th, tl, ts = _hls(mapping[key])
        h, l, s = _hls(c)
        nl = tl + (l - med[key]) * (1.0 if keep_light else .7)
        nl = max(.12, min(.97, nl))
        ns = max(0, min(1, ts * sat * (1 if nl < .9 else .8)))
        out[c] = _to(colorsys.hls_to_rgb(th, nl, ns))
    return COLOR_RE.sub(lambda m: m.group(1) + out.get(m.group(2).lower(), m.group(2)), svg)

def palette_of(svg):
    """素材の色の一覧（色相・明るさ・彩度）を調べる"""
    res = []
    for c in sorted(set(m.group(2).lower() for m in COLOR_RE.finditer(svg))):
        h, l, s = _hls(c); res.append((c, round(h * 360), round(l, 2), round(s, 2)))
    return res


PALETTE = ["#c6eaa6", "#72c2a5", "#428a9a", "#4d6abd", "#f8d897", "#f2a377", "#e27488", "#b36ab9", "#a3ddcc", "#62b5c9", "#6668d8", "#a383dd",
           "#f6c3af", "#e38393", "#c75b98", "#8c67c7", "#fbe7ab", "#f5c374", "#d38e68", "#b0697e"]

def auto_mapping(svg, palette=PALETTE):
    """指定がない素材用：色相のグループごとに、色相も明るさも近いパレットの色を選ぶ（淡い色は淡いまま）"""
    groups = {}
    for c, h, l, s in palette_of(svg):
        if s < .12 or l < .26 or l > .97: continue
        groups.setdefault(int(h // 24) * 24 + 12, []).append(l)
    ph = [(p, _hls(p)) for p in palette]
    m = {}
    for k, ls in groups.items():
        L = sorted(ls)[len(ls) // 2]
        m[k] = min(ph, key=lambda x: min(abs(x[1][0] * 360 - k), 360 - abs(x[1][0] * 360 - k)) / 30 + abs(x[1][1] - L) * 4)[0]
    return m
