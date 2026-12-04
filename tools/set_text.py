#!/usr/bin/env python3
"""title / summary / detail を書き込む。
使い方: python3 tools/set_text.py texts.json
texts.json = {"<ファイル名.png>": {"title": "...", "summary": "...", "detail": "...", "doi": "(直す場合のみ)"}}
"""
import json, sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T=json.load(open(sys.argv[1])); n=0
for f in ("seiyu.json","yugai.json"):
    p=os.path.join(R,"data",f); d=json.load(open(p))
    for e in d:
        if e["file"] in T:
            for k,v in T[e["file"]].items():
                if k in ("title","summary","detail","doi","category","study") and v: e[k]=v
            n+=1
    json.dump(d,open(p,"w"),ensure_ascii=False,indent=1)
print(n,"件更新")
