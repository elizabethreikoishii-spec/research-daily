"""身近な製品の絵を書き出して、素材のフォルダに置く。
使い方: python3 export_goods.py  （goods.js の関数をすべて）"""
import re, json
from playwright.sync_api import sync_playwright
ROOT = "/home/claude/drawlib"; DST = "/home/claude/research-daily/tools/sci/eligo/svg/"
PAIRS = [("receipt","receipt"),("foamTray","foam-tray"),("canLining","can-lining"),("nonstickPan","nonstick-pan"),
         ("floorVinyl","floor-vinyl"),("oldPaint","old-paint"),("oldPipe","old-pipe"),("waterproof","waterproof"),
         ("greasePaper","grease-paper"),("cosmetics","cosmetics"),("sweets","sweets"),("foodWrap","food-wrap"),
         ("cushioning","cushioning"),("cupLid","cup-lid"),("pickles","pickles"),("soilDust","soil-dust"),
         ("tapWater","tap-water"),("instantNoodle","instant-noodle"),("paintedPlate","painted-plate"),("polyBottle","poly-bottle")]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.route("http://d.test/**", lambda r: r.fulfill(path=ROOT + "/" + r.request.url.split("d.test/")[1].split("?")[0]))
    pg.goto("http://d.test/sp.html?m=goods&k=" + ",".join(f for f, _ in PAIRS))
    pg.wait_for_function("window.OUT!==undefined", timeout=30000)
    print(pg.evaluate("window.OUT")[:200])
    S = pg.evaluate("window.SVGS"); b.close()
for f, aid in PAIRS:
    svg = re.sub(r"\s+", " ", S[f])
    svg = re.sub(r"-?\d+\.\d+", lambda m: (f"{float(m.group()):.1f}".rstrip("0").rstrip(".") or "0"), svg)
    for i in set(re.findall(r'id="([^"]+)"', svg)):   # 同じページに複数並べてもIDがぶつからないようにする
        svg = svg.replace(f'id="{i}"', f'id="{aid}-{i}"').replace(f'url(#{i})', f'url(#{aid}-{i})')
    open(DST + f"goods-{aid}.svg", "w").write(svg); print("→", aid, len(svg) // 1024, "KB")
