# -*- coding: utf-8 -*-
"""なめらかな曲線を作る道具（開発用。本番には完成した SVG だけを置く）。

- fit_curves: 点列を少ない数の3次ベジェで近似する。
  Paper.js（MIT 互換ライセンス）の Path#simplify と同じ Schneider 法を Python に移植したもの。
  元：paper.js/src/values/fit.ts（"An Algorithm for Automatically Fitting Digitized Curves",
  Philip J. Schneider, Graphics Gems, 1990）
- get_stroke: 太さが変わる線（入り抜き）の外形を作る。perfect-freehand（MIT）の考え方を移植し、
  筆圧の代わりに「位置 t → 太さ」の関数を渡せるようにしたもの。
"""
import math

def _sub(a, b): return (a[0] - b[0], a[1] - b[1])
def _add(a, b): return (a[0] + b[0], a[1] + b[1])
def _mul(a, s): return (a[0] * s, a[1] * s)
def _dot(a, b): return a[0] * b[0] + a[1] * b[1]
def _len(a): return math.hypot(a[0], a[1])
def _norm(a, L=1.0):
    m = _len(a)
    return (a[0] * L / m, a[1] * L / m) if m else (0.0, 0.0)
def _dist(a, b): return _len(_sub(a, b))

EPS = 1e-12

def _evaluate(degree, curve, t):
    tmp = list(curve)
    for i in range(1, degree + 1):
        for j in range(degree - i + 1):
            tmp[j] = _add(_mul(tmp[j], 1 - t), _mul(tmp[j + 1], t))
    return tmp[0]

def _chord_params(pts, first, last):
    u = [0.0]
    for i in range(first + 1, last + 1):
        u.append(u[-1] + _dist(pts[i], pts[i - 1]))
    m = u[-1] or 1
    return [x / m for x in u]

def _generate_bezier(pts, first, last, u, t1, t2):
    p1, p2 = pts[first], pts[last]
    C = [[0, 0], [0, 0]]; X = [0, 0]
    for i in range(last - first + 1):
        t = u[i]; ti = 1 - t
        b = 3 * t * ti; b0 = ti ** 3; b1 = b * ti; b2 = b * t; b3 = t ** 3
        a1 = _norm(t1, b1); a2 = _norm(t2, b2)
        tmp = _sub(_sub(pts[first + i], _mul(p1, b0 + b1)), _mul(p2, b2 + b3))
        C[0][0] += _dot(a1, a1); C[0][1] += _dot(a1, a2); C[1][0] = C[0][1]; C[1][1] += _dot(a2, a2)
        X[0] += _dot(a1, tmp); X[1] += _dot(a2, tmp)
    det = C[0][0] * C[1][1] - C[1][0] * C[0][1]
    if abs(det) > EPS:
        d1 = C[0][0] * X[1] - C[1][0] * X[0]
        d2 = X[0] * C[1][1] - X[1] * C[0][1]
        alpha1, alpha2 = d2 / det, d1 / det
    else:
        c0 = C[0][0] + C[0][1]; c1 = C[1][0] + C[1][1]
        alpha1 = alpha2 = X[0] / c0 if abs(c0) > EPS else (X[1] / c1 if abs(c1) > EPS else 0)
    seg = _dist(p2, p1); eps = EPS * seg
    h1 = h2 = None
    if alpha1 < eps or alpha2 < eps:
        alpha1 = alpha2 = seg / 3
    else:
        line = _sub(p2, p1)
        h1 = _norm(t1, alpha1); h2 = _norm(t2, alpha2)
        if _dot(h1, line) - _dot(h2, line) > seg * seg:
            alpha1 = alpha2 = seg / 3; h1 = h2 = None
    return [p1, _add(p1, h1 or _norm(t1, alpha1)), _add(p2, h2 or _norm(t2, alpha2)), p2]

def _find_root(curve, point, u):
    c1 = [_mul(_sub(curve[i + 1], curve[i]), 3) for i in range(3)]
    c2 = [_mul(_sub(c1[i + 1], c1[i]), 2) for i in range(2)]
    pt = _evaluate(3, curve, u); pt1 = _evaluate(2, c1, u); pt2 = _evaluate(1, c2, u)
    diff = _sub(pt, point)
    df = _dot(pt1, pt1) + _dot(diff, pt2)
    return u if abs(df) < EPS else u - _dot(diff, pt1) / df

def _max_error(pts, first, last, curve, u):
    index = (last - first + 1) // 2; mx = 0
    for i in range(first + 1, last):
        d = _sub(_evaluate(3, curve, u[i - first]), pts[i]); e = d[0] ** 2 + d[1] ** 2
        if e >= mx: mx, index = e, i
    return mx, index

def _fit_cubic(pts, first, last, t1, t2, err, out):
    if last - first == 1:
        p1, p2 = pts[first], pts[last]; d = _dist(p1, p2) / 3
        out.append([p1, _add(p1, _norm(t1, d)), _add(p2, _norm(t2, d)), p2]); return
    u = _chord_params(pts, first, last)
    mx = max(err, err * err); split = first
    for _ in range(5):
        curve = _generate_bezier(pts, first, last, u, t1, t2)
        e, idx = _max_error(pts, first, last, curve, u)
        if e < err:
            out.append(curve); return
        split = idx
        if e >= mx: break
        u = [_find_root(curve, pts[first + i], u[i]) for i in range(len(u))]
        if any(u[i] <= u[i - 1] for i in range(1, len(u))): break
        mx = e
    tc = _sub(pts[split - 1], pts[split + 1])
    _fit_cubic(pts, first, split, t1, tc, err, out)
    _fit_cubic(pts, split, last, _mul(tc, -1), t2, err, out)

def _dedupe(pts, closed):
    o = []
    for p in pts:
        if not o or _dist(o[-1], p) > 1e-6: o.append(p)
    if closed and len(o) > 1 and _dist(o[0], o[-1]) < 1e-6: o.pop()
    return o

def fit_curves(points, closed=False, tolerance=0.25):
    """点列 → ベジェ曲線のリスト [[p0,c1,c2,p3], ...]。tolerance は許す誤差（座標の単位）。"""
    pts = _dedupe([tuple(map(float, p)) for p in points], closed)
    if len(pts) < 2: return []
    if closed:
        # 閉曲線は始点に戻る開いた点列として当てはめ、つなぎ目の接線を前後の点からそろえる
        tan = _sub(pts[1], pts[-1])
        seq = pts + [pts[0]]
        out = []
        _fit_cubic(seq, 0, len(seq) - 1, tan, _mul(tan, -1), tolerance * tolerance, out)
        return out
    out = []
    _fit_cubic(pts, 0, len(pts) - 1, _sub(pts[1], pts[0]), _sub(pts[-2], pts[-1]), tolerance * tolerance, out)
    return out

def _f(x):
    s = f"{x:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s

def to_path(curves, closed=False):
    if not curves: return ""
    d = f"M{_f(curves[0][0][0])} {_f(curves[0][0][1])}"
    for c in curves:
        d += "C" + " ".join(f"{_f(p[0])} {_f(p[1])}" for p in c[1:])
    return d + ("Z" if closed else "")

def fit_path(points, closed=False, tolerance=0.25):
    """点列 → なめらかな SVG パス文字列"""
    return to_path(fit_curves(points, closed, tolerance), closed)

def resample(points, step=1.0, closed=False):
    """折れ線を等間隔に打ち直す（カクつきを消す下ごしらえ）"""
    pts = list(points) + ([points[0]] if closed else [])
    out = [pts[0]]; acc = 0.0
    for a, b in zip(pts, pts[1:]):
        seg = _dist(a, b); pos = step - acc
        while pos <= seg:
            t = pos / seg; out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); pos += step
        acc = (acc + seg) % step
    if not closed and _dist(out[-1], pts[-1]) > 1e-6: out.append(pts[-1])
    return out

def chaikin(points, n=2, closed=False):
    """角を丸める（Chaikin 法）。ベジェ化の前に使うと、細かい凹凸が消える"""
    pts = list(points)
    for _ in range(n):
        q = [] if closed else [pts[0]]
        rng = range(len(pts)) if closed else range(len(pts) - 1)
        for i in rng:
            a, b = pts[i], pts[(i + 1) % len(pts)]
            q += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
        if not closed: q.append(pts[-1])
        pts = q
    return pts

# ---------- 入り抜きのある線（perfect-freehand の移植・簡略版） ----------
def get_stroke(points, size=3.0, width=None, taper_start=0.25, taper_end=0.25, cap=True, step=None):
    """中心線の点列 → 太さが変わる線の外形（閉じた点列）。
    width(t) を渡すと t∈[0,1] での太さの倍率を自由に決められる。渡さないときは両端をなめらかに細くする。"""
    pts = resample(chaikin(points, 2), step or max(.35, size / 6))
    if len(pts) < 2: return []
    acc = [0.0]
    for a, b in zip(pts, pts[1:]): acc.append(acc[-1] + _dist(a, b))
    total = acc[-1] or 1
    def w(t):
        if width: return size * width(t) / 2
        k = 1.0
        if taper_start and t < taper_start: k *= math.sin(math.pi / 2 * t / taper_start) ** .8
        if taper_end and t > 1 - taper_end: k *= math.sin(math.pi / 2 * (1 - t) / taper_end) ** .8
        return size * max(k, .04) / 2
    left, right = [], []
    for i, p in enumerate(pts):
        a = pts[max(0, i - 2)]; b = pts[min(len(pts) - 1, i + 2)]
        tx, ty = _norm(_sub(b, a)); nx, ny = -ty, tx
        r = w(acc[i] / total)
        left.append((p[0] + nx * r, p[1] + ny * r)); right.append((p[0] - nx * r, p[1] - ny * r))
    outline = left
    if cap:
        # 端を半円でつなぐ
        r1 = w(1.0); t1 = _norm(_sub(pts[-1], pts[-2]))
        base = math.atan2(left[-1][1] - pts[-1][1], left[-1][0] - pts[-1][0])
        cap_end = [(pts[-1][0] + math.cos(base - math.pi * k / 6) * r1, pts[-1][1] + math.sin(base - math.pi * k / 6) * r1) for k in range(1, 6)] if r1 > .2 else []
        r0 = w(0.0)
        base0 = math.atan2(right[0][1] - pts[0][1], right[0][0] - pts[0][0])
        cap_start = [(pts[0][0] + math.cos(base0 - math.pi * k / 6) * r0, pts[0][1] + math.sin(base0 - math.pi * k / 6) * r0) for k in range(1, 6)] if r0 > .2 else []
        outline = left + cap_end + right[::-1] + cap_start
    else:
        outline = left + right[::-1]
    return outline

def stroke_path(points, size=3.0, width=None, taper_start=.25, taper_end=.25, tolerance=.12):
    """入り抜きのある線を、塗りつぶし用のなめらかなパスで返す"""
    return fit_path(get_stroke(points, size, width, taper_start, taper_end), True, tolerance)
