"""描いた植物を書き出して、素材のフォルダ（tools/sci/eligo/svg）に置く。
使い方: python3 export.py species1 lavender:lavender peppermint:peppermint ..."""
import sys, re
from playwright.sync_api import sync_playwright
ROOT = "/home/claude/drawlib"; DST = "/home/claude/research-daily/tools/sci/eligo/svg/"
mod, pairs = sys.argv[1], [a.split(":") for a in sys.argv[2:]]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.route("http://d.test/**", lambda r: r.fulfill(path=ROOT + "/" + r.request.url.split("d.test/")[1].split("?")[0]))
    pg.goto(f"http://d.test/sp.html?m={mod}&k=" + ",".join(f for f, _ in pairs)); pg.wait_for_function("window.OUT!==undefined")
    print(pg.evaluate("window.OUT")[:200])
    S = pg.evaluate("window.SVGS"); b.close()
for f, aid in pairs:
    svg = re.sub(r"\s+", " ", S[f])
    svg = re.sub(r"-?\d+\.\d+", lambda m: (f"{float(m.group()):.1f}".rstrip("0").rstrip(".") or "0"), svg)   # 座標は小数1桁で十分（200×200 基準）
    open(DST + f"plant-{aid}.svg", "w").write(svg); print("→", aid, len(svg) // 1024, "KB")
