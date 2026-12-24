#!/usr/bin/env python3
"""新しいカード画像をサイトのデータに追加する。
使い方: python3 tools/add_cards.py <精油フォルダ> <有害性フォルダ>
- data/*.json の "file" に無い画像だけを追加する（何度実行しても重複しない）
- 画像を cards/ に webp で保存、カテゴリ（バッジの色）・オイル/成分（ファイル名）・DOI（OCR）を自動で入れる
- title / summary / detail は空のまま。あとで埋める
- 新しく追加したファイル名を標準出力に1行ずつ出す
"""
import os, re, json, sys, hashlib, subprocess, shutil
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAT=[((192,120,24),170,"子ども・妊娠"),((40,136,88),160,"菌・ウイルス"),((136,88,56),140,"肝臓・腎臓"),((56,120,104),140,"からだ全般"),((152,128,32),90,"おなか"),((120,80,168),120,"ホルモン"),((192,120,56),40,"肌"),((72,88,176),120,"脳・記憶"),((184,56,72),140,"心臓・血管"),((120,88,152),120,"がん細胞"),((200,128,16),140,"免疫・炎症"),((40,120,176),60,"呼吸"),((72,120,88),90,"安全性"),((192,80,120),170,"こころ・気分"),((176,72,120),170,"女性のからだ"),((88,72,176),90,"ねむり"),((192,64,56),60,"痛み")]
def cat_of(c,w):
    best=None
    for rc,rw,name in CAT:
        d=sum(abs(c[i]-rc[i]) for i in range(3))+abs(w-rw)*0.6
        if best is None or d<best[0]: best=(d,name)
    return best[1]
OILS=["ローマンカモミール","ユーカリプタス","シナモンバーク","フランキンセンス","ティーツリー","ペパーミント","スペアミント","クラリセージ","ヘリクリサム","レモンマートル","ベルガモット","イランイラン","ローズマリー","ラベンダー","ターメリック","ゼラニウム","プチグレン","カルダモン","ジンジャー","オレガノ","メリッサ","クローブ","オレンジ","バジル","タイム","レモン","ミルラ","ヒノキ","カシア","ローズ","シナモン"]
def oils_of(tokens):
    s="".join(tokens); found=[]
    i=0
    pos=[]
    for o in OILS:
        for m in re.finditer(o,s):
            if any(m.start()>=a and m.start()<b for a,b,_ in pos): continue
            pos.append((m.start(),m.end(),o))
    pos.sort()
    for a,b,o in pos:
        o="シナモンバーク" if o=="シナモン" else o
        if o not in found: found.append(o)
    if "ブレンド" in s: found.append("ブレンド")
    if "シソ科" in s and not found: found.append("シソ科")
    return found or tokens
SYN={"BPA":"ビスフェノールA","ナノプラ":"ナノプラスチック","マイクロプラ":"マイクロプラスチック","フタル酸":"フタル酸エステル","PFASの代わり":"PFAS代替品","PFAS代替":"PFAS代替品","メチルパラベン":"パラベン"}
GROUPS=[("PFAS(有機フッ素)",["PFAS","PFOS","PFHxS","PFBS","PFNA","GenX","F-53B","フッ素","テフロン"]),
("ビスフェノール",["ビスフェノール"]),
("フタル酸・可塑剤",["フタル酸","DEHP","DBP","DiNP","DOP","可塑剤","ATBC"]),
("プラスチック粒子",["マイクロプラ","ナノプラ","プラスチック","PET","小さな粒","プラスチック粒"]),
("食品・添加物",["超加工食品","食品添加物","添加物","MSG","うま味","甘味料","スクラロース","アスパルテーム","サッカリン","アセスルファム","エリスリトール","糖アルコール","カラギーナン","硝酸塩","亜硝酸","リン酸塩","TBHQ","サンセットイエロー","加工肉","果糖ぶどう糖","二酸化チタン","子どもの食事"]),
("くすり",["PPI","胃酸","イブプロフェン","ロキソプロフェン","アセトアミノフェン","NSAIDs","痛み止め","市販薬","デキストロメトルファン","ジフェンヒドラミン","アンブロキソール","メラトニン","耳あかの薬"]),
("化粧品・日用品",["パラベン","保存料","日焼け止め","髪染め","香料","ムスク","防腐剤","除菌剤","洗剤","セチルピリジニウム","歯のジェル","重金属","ストロー","ペットボトル"]),]
def ingr_of(tokens):
    out=[]
    for t in tokens:
        parts=[t]
        if "と" in t and not t.startswith("添加物"):
            parts=[p for p in re.split("と",t) if p]
        for p in parts:
            p=SYN.get(p,p)
            if p not in out: out.append(p)
    return out
def groups_of(items, topic):
    s=" ".join(items)+" "+topic
    g=[name for name,keys in GROUPS if any(k in s for k in keys)]
    return g or ["その他"]
def parse(fname):
    stem=fname[:-4]
    t=stem.split("_")
    date=t[0]; rest=t[1:]
    while rest and (rest[0].isdigit() or rest[0] in ("追加","日報","取りこぼし")): rest=rest[1:]
    topic=rest[-1] if rest else ""
    mid=rest[:-1]
    return date, mid, topic
def clean_ocr(s): return re.sub(r"\s+"," ",s).strip()
def study_type(full):
    for k,v in [("人で調べた","人"),("動物で調べた","動物"),("細胞・試験管","試験管"),("試験管","試験管"),("まとめた","まとめ"),("総説","まとめ"),("メタ解析","まとめ")]:
        if k in full: return v
    return ""

def badge_of(path):
    im=Image.open(path).convert("RGB"); y=90
    c=im.getpixel((1005,y))
    def close(a,b): return sum(abs(a[i]-b[i]) for i in range(3))<40
    x=1005; last=x
    while x>600:
        p2=im.getpixel((x,y-20))
        if close(p2,c): last=x
        elif x<last-30: break
        x-=1
    return c,1005-last
def ocr(path):
    if not shutil.which("tesseract"): return ""
    return subprocess.run(["tesseract",path,"-","-l","jpn+eng","--psm","3"],capture_output=True,text=True).stdout
def add_bottle(oil, path):
    bf=os.path.join(R,"data","bottles.json"); b=json.load(open(bf))
    if oil in b: return
    slug=hashlib.md5(oil.encode()).hexdigest()[:8]; out=f"img/bottles/{slug}.webp"
    subprocess.run(["convert",path,"-crop","170x320+88+250","+repage","-alpha","set","-fuzz","7%","-fill","none",
      "-draw","color 0,0 floodfill","-draw","color 169,0 floodfill","-draw","color 0,319 floodfill","-draw","color 169,319 floodfill",
      "-trim","+repage","-quality","90",os.path.join(R,out)],check=True)
    b[oil]=out; json.dump(b,open(bf,"w"),ensure_ascii=False,indent=1)
def add(kind, folder):
    jf=os.path.join(R,"data","seiyu.json" if kind=="seiyu" else "yugai.json")
    data=json.load(open(jf)); have={e["file"] for e in data}; added=[]
    for fname in sorted(os.listdir(folder)):
        if not fname.endswith(".png") or fname in have: continue
        path=os.path.join(folder,fname); full=ocr(path)
        date,mid,topic=parse(fname)
        m=re.search(r"doi\.org/\s*(10\.[^\n]+)", full)
        doi=m.group(1).replace(" ","").rstrip(".,)") if m else ""
        cite=""; i=full.find("doi.org")
        if i>0:
            blk=full[:i].rstrip().split("\n\n")[-1]
            if re.search(r"20\d\d",blk) and re.search(r"[A-Za-z]{4}",blk): cite=clean_ocr(blk)
        c,w=badge_of(path); h=hashlib.md5(fname.encode()).hexdigest()[:10]
        img=f"cards/{kind}/{h}.webp"
        os.makedirs(os.path.join(R,"cards",kind),exist_ok=True)
        subprocess.run(["convert",path,"-resize","760x","-quality","80",os.path.join(R,img)],check=True)
        full=f"full/{kind}/{h}.png"; os.makedirs(os.path.join(R,"full",kind),exist_ok=True)
        shutil.copyfile(path,os.path.join(R,full))
        e={"id":h,"date":date,"file":fname,"image":img,"full":full,"topic":topic,"category":cat_of(c,w),"study":study_type(full),
           "doi":doi,"cite":cite,"title":"","summary":"","detail":"","search":clean_ocr(full)[:600]}
        if kind=="seiyu": e["oils"]=oils_of(mid)
        else: e["ingredients"]=ingr_of(mid); e["groups"]=groups_of(e["ingredients"],topic)
        if kind=="seiyu" and len(mid)==1 and e["oils"]==mid: add_bottle(mid[0], path)
        data.append(e); added.append(fname)
    data.sort(key=lambda e:e["file"]); data.sort(key=lambda e:e["date"], reverse=True)
    json.dump(data,open(jf,"w"),ensure_ascii=False,indent=1)
    return added
if __name__=="__main__":
    s=add("seiyu",sys.argv[1]) if len(sys.argv)>1 and os.path.isdir(sys.argv[1]) else []
    y=add("yugai",sys.argv[2]) if len(sys.argv)>2 and os.path.isdir(sys.argv[2]) else []
    for f in s: print("seiyu\t"+f)
    for f in y: print("yugai\t"+f)
