#!/usr/bin/env python3
"""論文の内容から、使える科学イラスト素材を探す。
使い方: python3 tools/sci/find_asset.py 肝臓 マウス 腸 [--all]
  ・言葉ごとに、名前・別名・タグ・特徴・id と照らして点数を付け、上位を出す
  ・anchors（cellmap / scene で番号を置ける部位名）も表示
  ・見つからないものは「素材なし」と出る。そのときは無理に似た素材を使わず、
    illus.js のコード描画（ギャラリーの「コード描画のみ」）か、グラフ・文字主体の構成にする
"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
reg = json.load(open(os.path.join(R, "data/sci_assets.json")))["assets"]
words = [w for w in sys.argv[1:] if not w.startswith("--")]
if not words:
    print(__doc__); sys.exit(0)
for w in words:
    hits = []
    for a in reg:
        s = 0
        if w == a["id"] or w == a["name"] or a["name"].startswith(w + "（"): s += 20
        if w in a["aliases"]: s += 8
        if w in a["name"]: s += 6
        if any(w in x for x in a["aliases"]): s += 4
        if w in a["tags"]: s += 4
        if any(w in x for x in a["tags"]): s += 2
        if w in a["feature"] or w in a["categoryName"]: s += 1
        if s: hits.append((s, a))
    hits.sort(key=lambda x: (-x[0], x[1]["bytes"]))
    print(f"■ {w}")
    if not hits:
        print("  素材なし → コード描画（illus.js）か、グラフ・文字主体の構成に切り替える")
        continue
    for s, a in hits[: (20 if "--all" in sys.argv else 5)]:
        an = f"  部位: {', '.join(a['anchors'])}" if a.get("anchors") else ""
        print(f"  {a['id']:<16} {a['name']}（{a['categoryName']}）— {a['feature']}{an}")
