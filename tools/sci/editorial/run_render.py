#!/usr/bin/env python3
"""spec/*.json を render.html で A・B・C の3方式に描き分け、out/ に保存して容量と描画時間を測る。
使い方: python3 run_render.py [名前 ...]"""
import json, os, sys, time, io
from playwright.sync_api import sync_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
names = sys.argv[1:] or [f[:-5] for f in sorted(os.listdir(os.path.join(HERE, "spec")))]
SCALE = 3  # 200 → 600px

def trim_save(png_bytes, path_webp, path_png=None):
    im = Image.open(io.BytesIO(png_bytes)).convert("RGBA")
    bb = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if bb:
        pad = int(max(bb[2] - bb[0], bb[3] - bb[1]) * .02)
        im = im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad)))
    im.save(path_webp, "WEBP", quality=88, method=6)
    if path_png: im.save(path_png)
    return im.size

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto("file://" + os.path.join(HERE, "render.html")); pg.wait_for_selector("body[data-ready]", state="attached")
    rep = {}
    for n in names:
        spec = json.load(open(os.path.join(HERE, "spec", f"{n}.json")))
        t0 = time.time()
        data_url = pg.evaluate("s => ED.renderC(s, %d).toDataURL('image/png')" % SCALE, spec)
        tc = time.time() - t0
        import base64
        size = trim_save(base64.b64decode(data_url.split(",")[1]), os.path.join(OUT, f"{n}-C.webp"))
        a = pg.evaluate("([s,u]) => ED.renderA(s, u)", [spec, 'a' + n[:3]]); open(os.path.join(OUT, f"{n}-A.svg"), "w").write(a)
        bb = pg.evaluate("([s,u]) => ED.renderB(s, 1.6, u)", [spec, 'b' + n[:3]]); open(os.path.join(OUT, f"{n}-B.svg"), "w").write(bb)
        rep[n] = {"C_webp": os.path.getsize(os.path.join(OUT, f"{n}-C.webp")), "A_svg": len(a.encode()), "B_svg": len(bb.encode()), "C_build_s": round(tc, 1), "C_px": size}
    b.close()
json.dump(rep, open(os.path.join(OUT, "report.json"), "w"), indent=1)
for k, v in rep.items(): print(k, v)
