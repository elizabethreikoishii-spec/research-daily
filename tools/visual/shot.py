"""サイトのファイルをその場で配信して（サーバーを立てずに）ページを撮影する。
使い方: python3 shot.py <パス?クエリ> <出力png> [幅] [CSSセレクター]"""
import sys, os, mimetypes
from playwright.sync_api import sync_playwright
ROOT = "/home/claude/research-daily"
path, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1240
sel = sys.argv[4] if len(sys.argv) > 4 else None

def handle(route):
    u = route.request.url.split("://", 1)[1].split("/", 1)[1].split("?")[0]
    f = os.path.join(ROOT, u or "index.html")
    if os.path.isfile(f):
        route.fulfill(path=f, content_type=mimetypes.guess_type(f)[0] or "application/octet-stream")
    else:
        route.fulfill(status=404, body="")

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2 if w < 500 else 1)
    logs = []
    pg.on("console", lambda m: logs.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: logs.append(str(e)))
    pg.route("http://site.test/**", handle)
    pg.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="", content_type="text/css"))
    pg.goto("http://site.test/" + path)
    pg.wait_for_timeout(1500)
    # 遅延読み込みの画像を読ませるため、下までゆっくりスクロールしてから撮る
    hgt = pg.evaluate("document.body.scrollHeight")
    for yy in range(0, hgt, 600): pg.evaluate(f"window.scrollTo(0,{yy})"); pg.wait_for_timeout(120)
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(1200)
    if sel:
        pg.locator(sel).first.screenshot(path=out)
    else:
        pg.screenshot(path=out, full_page=True)
    b.close()
    if logs: print("console:", logs[:5])
