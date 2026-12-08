import sys
from playwright.sync_api import sync_playwright
ROOT="/home/claude/drawlib"
with sync_playwright() as p:
  b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':900})
  logs=[]; pg.on("console",lambda m:logs.append(m.text)); pg.on("pageerror",lambda e:logs.append(str(e)))
  pg.route("http://d.test/**", lambda r: r.fulfill(path=ROOT+"/"+r.request.url.split("d.test/")[1].split("?")[0]))
  pg.goto("http://d.test/"+sys.argv[1]); pg.wait_for_function("window.OUT!==undefined",timeout=20000)
  print(str(pg.evaluate("window.OUT"))[:300]); print(logs[:5])
  if len(sys.argv)>2: pg.screenshot(path=sys.argv[2],full_page=True)
  b.close()
