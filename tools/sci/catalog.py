# -*- coding: utf-8 -*-
"""科学イラスト素材の台帳（人が書く元データ）。
build_assets.py がこれを読み、Bioicons の SVG を整えて assets/sci/ に置き、data/sci_assets.json を作る。

1行 = (Bioicons のパス, id, 日本語名, 別名, カテゴリー, タグ, 科学的な特徴, 置き換える旧イラスト名 or None, 部位の位置 or None)
  ・Bioicons のパス：static/icons/ 以下の「ライセンス/分類/作者/ファイル名」（.svg なし）
  ・部位の位置（anchors）：図の中の位置 [x%, y%]。cellmap / scene / bodymap が番号の点を置くのに使う。
    実際の SVG を見て決めた値。素材を変えたら必ず見直す。
  ・置き換える旧イラスト名：この素材があれば、旧来の illus.js の同名イラストの代わりに使う。
新しい素材を足すときは、ギャラリー（/gallery.html）で見た目と位置を確かめてから。
"""
S = "cc-by-3.0/{}/Servier/{}"
D = "cc-by-4.0/{}/DBCLS/{}"

CAT = {
    "body": "人体・臓器・組織",
    "cell": "細胞・細胞内小器官",
    "membrane": "細胞膜・受容体",
    "immune": "免疫細胞・血液",
    "microbe": "細菌・ウイルス・真菌",
    "molecule": "DNA・タンパク質・分子",
    "animal": "実験動物",
    "plant": "植物・果実",
    "food": "魚・食品",
    "lab": "実験器具",
    "daily": "日用品・暮らし",
    "people": "人",
}

# 精油を取る部位（ELIGŌ の植物）
PART = {"lavender": "花穂", "thyme": "葉と花のついた枝先", "clove": "花のつぼみ（乾燥）", "thyme-whole": "葉と花のついた枝先", "clove-whole": "花のつぼみ（乾燥）", "peppermint": "葉", "rosemary": "葉", "tea-tree": "葉と枝先",
        "eucalyptus": "葉", "patchouli": "葉（乾燥・発酵）", "frankincense": "樹脂", "orange-fruit": "果皮", "rose": "花びら", "ginger": "根茎",
        "cinnamon": "樹皮", "oregano": "葉と花のついた枝先", "geranium": "葉", "basil": "葉と花のついた枝先", "bergamot": "果皮", "ylang-ylang": "花",
        "turmeric": "根茎", "litsea": "果実", "myrrh": "樹脂", "cardamom": "種"}

ITEMS = [
    # ===== 人体・臓器・組織 =====
    (S.format("Human_physiology", "liver"), "liver", "肝臓", ["かんぞう", "肝"], "body", ["臓器", "代謝", "解毒", "脂肪肝"], "右上腹部にある最大の臓器。前から見た形（右葉が大きい）", "liver", None),
    (S.format("Human_physiology", "cirrhosis"), "liver-cirrhosis", "肝硬変の肝臓", ["線維化した肝臓"], "body", ["臓器", "肝臓", "病気"], "表面がでこぼこに硬くなった肝臓", None, None),
    (S.format("Human_physiology", "kidney-1"), "kidney", "腎臓", ["じんぞう"], "body", ["臓器", "尿", "ろ過"], "そら豆形の臓器。くぼみから尿管が出る", "kidney", {"cortex": [22, 30], "glomerulus": [28, 18], "medulla": [44, 44], "tubule": [34, 62], "hilum": [80, 52], "ureter": [88, 72]}),
    (S.format("Human_physiology", "brain-2"), "brain", "脳", ["大脳", "脳の横から見た図"], "body", ["臓器", "神経", "行動", "記憶"], "大脳を横から見た図。しわ（脳回）と小脳", "brain", {"frontal": [16, 36], "prefrontal": [10, 42], "cortex": [40, 18], "temporal": [44, 52], "hippocampus": [50, 47], "cerebellum": [31, 71], "brainstem": [47, 86]}),
    (S.format("Human_physiology", "brain-1"), "brain-gray", "脳（灰色）", ["脳"], "body", ["臓器", "神経"], "大脳を横から見た図（色を抑えた版）", None, None),
    (S.format("Human_physiology", "olfactory-bulb"), "olfactory-bulb", "嗅球と嗅上皮", ["においを感じる場所", "嗅覚"], "body", ["香り", "嗅覚", "神経", "拡大図"], "鼻の奥の嗅上皮から嗅球へ神経がつながる断面", None, None),
    (S.format("Human_physiology", "nasal-cavity"), "nasal-cavity", "鼻腔", ["鼻の中"], "body", ["香り", "吸入", "呼吸"], "鼻の中の空間を横から見た断面", None, None),
    (S.format("Human_physiology", "healthy-lung"), "lung", "肺", ["はい", "気管と肺"], "body", ["臓器", "呼吸", "吸入"], "気管が左右に分かれ、左右の肺につながる", "lung", None),
    (S.format("Human_physiology", "heart-front"), "heart", "心臓", ["しんぞう"], "body", ["臓器", "循環", "血管"], "前から見た心臓と大血管", "heart", None),
    (S.format("Human_physiology", "aorta"), "aorta", "大動脈", ["血管"], "body", ["血管", "循環"], "心臓から出る太い動脈", None, None),
    (S.format("Human_physiology", "capillary"), "capillary", "毛細血管", ["血管"], "body", ["血管", "血液"], "赤血球が一列に通る細い血管", "vessel", {"wall": [36, 74], "lumen": [55, 66], "endothelium": [72, 78], "rbc": [64, 70], "outside": [92, 30]}),
    (S.format("Human_physiology", "stomach"), "stomach", "胃", ["い"], "body", ["臓器", "消化"], "J字形の袋状の臓器", None, None),
    (S.format("Human_physiology", "small-intestine"), "intestine", "小腸", ["腸"], "body", ["臓器", "消化", "腸内細菌"], "折りたたまれた長い管", "gut", None),
    (S.format("Human_physiology", "pancreas"), "pancreas", "膵臓", ["すいぞう"], "body", ["臓器", "インスリン", "血糖"], "胃の後ろにある細長い臓器", None, None),
    (S.format("Human_physiology", "bladder"), "bladder", "膀胱", ["ぼうこう"], "body", ["尿", "臓器"], "尿をためる袋。左右から尿管が入る", None, None),
    (S.format("Human_physiology", "skin"), "skin", "皮膚（断面）", ["肌", "表皮と真皮"], "body", ["皮膚", "塗布", "化粧品", "断面"], "表皮・真皮・皮下組織と毛・汗腺の立体断面", "skin", None),
    (S.format("Human_physiology", "skin-normal"), "skin-layers", "皮膚の層", ["肌"], "body", ["皮膚", "断面"], "表皮・真皮・皮下脂肪の重なり", None, None),
    (S.format("Human_physiology", "fat-tissue"), "fat-tissue", "脂肪組織", ["皮下脂肪"], "body", ["脂肪", "肥満", "組織"], "脂肪細胞が集まった組織のブロック", None, None),
    (S.format("Human_physiology", "eye"), "eye", "目", ["眼"], "body", ["目", "視覚"], "正面から見た目", "eye", None),
    (S.format("Human_physiology", "hand"), "hand", "手", ["て"], "body", ["手", "皮膚"], "手のひら", None, None),
    (S.format("Human_physiology", "muscle-1"), "muscle", "筋肉", ["骨格筋"], "body", ["筋肉", "運動"], "筋線維の束", None, None),
    (S.format("Human_physiology", "bloodstream"), "bloodstream", "全身の血管", ["血流", "循環"], "body", ["血液", "血管", "全身"], "全身を巡る動脈（赤）と静脈（青）", None, None),
    (S.format("Human_physiology", "lymphatic-system"), "lymph-stomach", "胃とリンパ節", ["リンパ"], "body", ["リンパ", "免疫"], "胃のまわりのリンパ管とリンパ節", None, None),

    # ===== 細胞・細胞内小器官 =====
    (S.format("Oncology", "normal-cell-1"), "cell", "細胞", ["ふつうの細胞", "正常細胞"], "cell", ["細胞", "核", "培養細胞"], "細胞膜に囲まれ、中央付近に核がある", "cell", {"membrane": [4, 50], "nucleus": [50, 48], "dna": [52, 52], "mitochondria": [80, 36], "cytoplasm": [74, 72], "surface": [86, 14], "protein": [28, 76], "outside": [97, 97]}),
    (S.format("Oncology", "cancerous-cell-1"), "cancer-cell", "がん細胞", ["腫瘍細胞"], "cell", ["がん", "細胞", "増殖"], "形がいびつで、核が大きい", "cancerCell", {"membrane": [7, 52], "nucleus": [56, 52], "dna": [56, 56], "mitochondria": [80, 30], "cytoplasm": [28, 78], "surface": [80, 10], "protein": [26, 30], "outside": [97, 97]}),
    (S.format("Oncology", "tumor"), "tumor", "腫瘍の断面", ["がんのかたまり"], "cell", ["がん", "組織"], "細胞が増えてできたかたまりの断面", None, None),
    (S.format("Intracellular_components", "mitochondrium-1"), "mitochondria", "ミトコンドリア", ["ミトコンドリア"], "cell", ["細胞小器官", "エネルギー", "酸化ストレス", "膜電位"], "二重膜と内側のひだ（クリステ）", "mitochondria", None),
    (S.format("Intracellular_components", "nucleus-full-3d"), "nucleus", "核", ["細胞核"], "cell", ["細胞小器官", "DNA", "遺伝子"], "核膜に囲まれた球。核膜孔が点で見える", None, None),
    (S.format("Intracellular_components", "endoplasmatic-reticulum-rough"), "er", "小胞体", ["粗面小胞体"], "cell", ["細胞小器官", "タンパク質", "ストレス"], "リボソームがついた平たい膜の重なり", None, None),
    (S.format("Intracellular_components", "golgi-3d-1"), "golgi", "ゴルジ体", ["ゴルジ装置"], "cell", ["細胞小器官", "分泌"], "平たい袋の重なりと小胞", None, None),
    (S.format("Tissues", "fibroblast-1"), "fibroblast", "線維芽細胞", ["歯ぐきの細胞", "皮膚の細胞"], "cell", ["細胞", "正常細胞", "結合組織"], "細長い紡錘形の細胞", None, None),
    (S.format("Tissues", "epithelium-cell-column"), "epithelium", "上皮細胞の列", ["粘膜の細胞"], "cell", ["組織", "上皮", "腸"], "円柱状の細胞が一列に並ぶ", None, None),
    (S.format("Tissues", "tight-junction"), "tight-junction", "タイトジャンクション", ["密着結合", "細胞どうしのつなぎ目", "腸のバリア"], "cell", ["腸", "バリア", "上皮", "ZO-1", "オクルディン", "拡大図"], "隣り合う上皮細胞の膜どうしを、タンパク質がすき間なく留めている模式図", None, None),
    (S.format("Human_physiology", "keratinocyte-1"), "keratinocyte", "表皮の細胞（ケラチノサイト）", ["角化細胞"], "cell", ["皮膚", "細胞"], "表皮をつくる細胞", None, None),
    (S.format("Human_physiology", "melanocyte"), "melanocyte", "メラノサイト", ["色素細胞"], "cell", ["皮膚", "細胞", "シミ", "メラニン"], "枝を伸ばしてメラニンを渡す細胞", None, None),
    (S.format("Human_physiology", "adipocyte-1"), "adipocyte", "脂肪細胞", ["脂肪"], "cell", ["脂肪", "肥満", "細胞"], "大きな脂肪滴で満たされた細胞", None, None),
    (S.format("Human_physiology", "cardiac-muscle-cell"), "cardiomyocyte", "心筋細胞", ["心臓の細胞"], "cell", ["心臓", "細胞"], "枝分かれした心筋の細胞", None, None),
    (D.format("Human_physiology", "Interneuron"), "neuron", "神経細胞", ["ニューロン"], "cell", ["神経", "脳", "細胞"], "細胞体から樹状突起と軸索が伸びる", "neuron", None),
    (S.format("Cell_membrane", "phagocytosis"), "phagocytosis", "取り込み（食作用）", ["エンドサイトーシス"], "cell", ["細胞", "取り込み", "粒子"], "細胞膜がへこんで粒子を包み込む", None, None),

    # ===== 細胞膜・受容体 =====
    (S.format("Cell_membrane", "membrane-3d-red"), "membrane", "細胞膜（脂質二重層）", ["細胞膜", "リン脂質"], "membrane", ["細胞膜", "脂質"], "リン脂質が二層に並んだ膜", None, None),
    (S.format("Receptors_channels", "receptor-membrane-ligand"), "receptor-ligand", "受容体と結合する物質", ["受容体", "リガンド"], "membrane", ["受容体", "ホルモン", "結合"], "膜にささった受容体に小さな分子がくっつく", None, None),
    (S.format("Receptors_channels", "7helix-receptor-membrane"), "gpcr", "7回膜貫通型受容体", ["Gタンパク質共役受容体", "においの受容体"], "membrane", ["受容体", "嗅覚", "細胞膜"], "膜を7回つらぬくタンパク質", None, None),
    (S.format("Receptors_channels", "ionchannel-membrane"), "ion-channel", "イオンチャネル", ["チャネル"], "membrane", ["細胞膜", "神経", "イオン"], "膜に開いたイオンの通り道", None, None),

    # ===== 免疫細胞・血液 =====
    (S.format("Blood_Immunology", "macrophage"), "macrophage", "マクロファージ", ["免疫細胞", "貪食細胞"], "immune", ["免疫", "炎症", "細胞"], "不定形で、異物を食べる大きな免疫細胞", "immuneCell", {"membrane": [9, 40], "nucleus": [52, 56], "dna": [52, 56], "mitochondria": [72, 30], "cytoplasm": [72, 82], "surface": [92, 22], "protein": [26, 78], "outside": [97, 97]}),
    (S.format("Blood_Immunology", "t-lymphocyte"), "t-cell", "T細胞", ["リンパ球"], "immune", ["免疫", "リンパ球"], "核が大きい丸い細胞", None, None),
    (S.format("Blood_Immunology", "b-lymphocyte"), "b-cell", "B細胞", ["リンパ球"], "immune", ["免疫", "抗体"], "抗体をつくるリンパ球", None, None),
    (S.format("Blood_Immunology", "neutrophil-granulocyte"), "neutrophil", "好中球", ["白血球"], "immune", ["免疫", "炎症", "白血球"], "核がいくつかに分かれた白血球", None, None),
    (S.format("Blood_Immunology", "nk-cell"), "nk-cell", "NK細胞", ["ナチュラルキラー細胞"], "immune", ["免疫"], "がん細胞などを攻撃するリンパ球", None, None),
    (S.format("Blood_Immunology", "dendritic-cell-1"), "dendritic-cell", "樹状細胞", ["免疫細胞"], "immune", ["免疫"], "枝のような突起をもつ免疫細胞", None, None),
    (S.format("Blood_Immunology", "erythrocyte"), "rbc", "赤血球", ["せっけっきゅう"], "immune", ["血液", "貧血", "ヘモグロビン"], "中央がくぼんだ円盤形", "rbc", {"rim": [10, 62], "center": [46, 52], "surface": [84, 22], "outside": [98, 98]}),
    (S.format("Blood_Immunology", "platetelet-1"), "platelet", "血小板", ["けっしょうばん"], "immune", ["血液", "凝固"], "小さな不定形の細胞のかけら", None, None),
    (S.format("Blood_Immunology", "igG-immunoglobulin"), "antibody", "抗体（IgG）", ["免疫グロブリン"], "immune", ["免疫", "抗体"], "Y字形のタンパク質", None, None),

    # ===== 細菌・ウイルス・真菌 =====
    (S.format("Microbiology", "bacterium"), "bacteria", "細菌（桿菌）", ["ばい菌", "菌"], "microbe", ["細菌", "抗菌", "感染"], "棒状の細菌。表面の線毛と1本の鞭毛", "bacteriaRod", None),
    (S.format("Microbiology", "bacterium-interior"), "bacteria-inside", "細菌の内部", ["細菌の断面"], "microbe", ["細菌", "断面", "細胞壁", "DNA"], "細胞壁・細胞膜・中のDNA（核様体）が見える断面", "bacteria", None),
    (S.format("Viruses", "influenza-virus"), "virus", "ウイルス（エンベロープ型）", ["インフルエンザウイルス"], "microbe", ["ウイルス", "感染", "抗ウイルス"], "脂質の膜（エンベロープ）に突起（スパイク）が並ぶ球形", "virus", {"surface": [79, 15], "envelope": [9, 62], "inside": [50, 52], "outside": [98, 98]}),
    (S.format("Viruses", "influenza-virus-interior"), "virus-inside", "ウイルスの内部", ["ウイルスの断面"], "microbe", ["ウイルス", "断面", "遺伝子"], "エンベロープの中にRNA（遺伝子）が収まる断面", None, None),
    (S.format("Viruses", "herpes-simplex-virus"), "herpes-virus", "ヘルペスウイルス", ["単純ヘルペス"], "microbe", ["ウイルス", "口唇ヘルペス"], "エンベロープに細かな突起が密に並ぶ", None, None),
    (S.format("Viruses", "adeno-virus"), "adenovirus", "アデノウイルス", ["エンベロープのないウイルス"], "microbe", ["ウイルス"], "正二十面体の殻と、角から伸びる繊維", None, None),
    (S.format("Viruses", "phage-2"), "phage", "バクテリオファージ", ["ファージ"], "microbe", ["ウイルス", "細菌"], "頭部・尾部・脚をもつ、細菌に感染するウイルス", None, None),
    ("cc-0/Microbiology/Ewa-Oz/Yeast", "yeast", "酵母・カンジダ", ["真菌", "カビ"], "microbe", ["真菌", "カンジダ"], "出芽している丸い細胞（顕微鏡の円形視野。画風が違うので主役には使わない）", None, None),
    ("cc-by-4.0/Microbiology/Andi-Wilson/Mycelium_orange", "mycelium", "菌糸", ["カビ"], "microbe", ["真菌", "カビ"], "枝分かれした糸状の菌糸（顕微鏡で見た円形視野。画風が違うので主役には使わない）", None, None),

    # ===== DNA・タンパク質・分子 =====
    ("cc-0/Nucleic_acids/James-Lloyd/DNA_double_helix", "dna", "DNA（二重らせん）", ["遺伝子"], "molecule", ["DNA", "遺伝子", "発現"], "2本の鎖がらせん状にねじれる", "dna", None),
    (S.format("Genetics", "chromosome-blue"), "chromosome", "染色体", ["せんしょくたい"], "molecule", ["DNA", "遺伝子"], "X字形の染色体", None, None),
    (S.format("Intracellular_components", "enzyme-blue-3d"), "enzyme", "酵素", ["タンパク質"], "molecule", ["酵素", "タンパク質", "活性"], "くぼみ（活性部位）をもつタンパク質の模式図", None, None),
    (S.format("Intracellular_components", "protein-1"), "protein", "タンパク質", ["たんぱく質"], "molecule", ["タンパク質"], "丸みのあるタンパク質の模式図", None, None),
    (S.format("Human_physiology", "triglyceride"), "triglyceride", "中性脂肪", ["トリグリセリド"], "molecule", ["脂質", "肥満"], "グリセロールに3本の脂肪酸がつく", None, None),

    # ===== 実験動物 =====
    (S.format("Animals", "mouse-gray"), "mouse", "マウス", ["ねずみ", "ハツカネズミ"], "animal", ["動物実験", "マウス"], "実験用の白いマウス", "mouse", {"head": [72, 30], "brain": [68, 22], "eye": [78, 35], "body": [38, 36], "lung": [52, 38], "heart": [56, 44], "liver": [53, 44], "stomach": [46, 46], "kidney": [28, 38], "gut": [38, 52], "abdomen": [40, 55], "skin": [22, 30], "blood": [44, 42], "leg": [64, 66], "tail": [70, 90]}),
    (S.format("Animals", "rat-white"), "rat", "ラット", ["ねずみ", "ドブネズミ"], "animal", ["動物実験", "ラット"], "実験用の白いラット（マウスより大きい）", None, None),
    (S.format("Animals", "mouse-fat"), "mouse-fat", "太ったマウス", ["肥満マウス"], "animal", ["動物実験", "肥満"], "体の丸い肥満モデルのマウス", None, None),
    (D.format("Animals", "zebrafish_simplified"), "zebrafish", "ゼブラフィッシュ", ["小型魚"], "animal", ["動物実験", "魚", "発生"], "体に青い縞のある小型の魚", None, None),
    (S.format("Animals", "monkey"), "monkey", "サル（チンパンジー）", ["霊長類", "チンパンジー"], "animal", ["動物", "霊長類", "動物園"], "座っている類人猿", None, None),
    (S.format("Animals", "rabbit-brown"), "rabbit", "ウサギ", ["うさぎ"], "animal", ["動物実験", "皮膚刺激"], "実験用のウサギ", None, None),
    (S.format("Animals", "pig-pink"), "pig", "ブタ", ["豚"], "animal", ["動物", "家畜"], "家畜のブタ", None, None),
    (S.format("Animals", "ox"), "cow", "ウシ", ["牛"], "animal", ["家畜", "乳", "牛"], "家畜のウシ", "cow", None),
    (S.format("Animals", "dog"), "dog", "イヌ", ["犬"], "animal", ["動物", "ペット"], "イヌ", None, None),
    (S.format("Animals", "cat"), "cat", "ネコ", ["猫"], "animal", ["動物", "ペット"], "ネコ", None, None),
    (S.format("Animals", "horse"), "horse", "ウマ", ["馬"], "animal", ["動物"], "ウマ", None, None),

    # ===== 植物・果実 =====
    (S.format("Plants_Algae", "lemon"), "lemon", "レモン", ["柑橘", "シトラス"], "plant", ["柑橘", "果実", "精油の原料"], "黄色い柑橘の実と切り口", "citrus", None),
    (S.format("Plants_Algae", "orange"), "orange", "オレンジ", ["柑橘", "ワイルドオレンジ"], "plant", ["柑橘", "果実", "精油の原料"], "オレンジの実と切り口", None, None),
    (S.format("Plants_Algae", "olive"), "olive", "オリーブ", ["オリーブの実"], "plant", ["果実", "油"], "オリーブの実と葉", None, None),
    (S.format("Plants_Algae", "tomato"), "tomato", "トマト", ["野菜"], "plant", ["野菜", "果実"], "ヘタのついたトマト", None, None),
    (S.format("Plants_Algae", "strawberry"), "strawberry", "イチゴ", ["果物"], "plant", ["果物"], "イチゴの実", None, None),
    (S.format("Plants_Algae", "cabbage"), "cabbage", "キャベツ", ["野菜"], "plant", ["野菜"], "葉が重なったキャベツ", None, None),
    (S.format("Plants_Algae", "carrot"), "carrot", "ニンジン", ["野菜"], "plant", ["野菜", "根"], "オレンジの根と葉", None, None),
    ("cc-0/Plants_Algae/Gina-Vong/DicotSeedling", "seedling", "芽生え", ["植物の芽"], "plant", ["植物", "成長"], "双葉の芽生え", None, None),
    (S.format("General_items", "mushroom"), "mushroom", "キノコ", ["きのこ"], "plant", ["食品", "真菌"], "かさと柄のあるキノコ", None, None),
    (S.format("General_items", "herb-jar-1"), "herb-jar", "乾燥ハーブのびん", ["ハーブ", "タイム（乾燥）"], "plant", ["ハーブ", "スパイス", "食品"], "乾燥ハーブを入れたガラスびん（ラベル「Thyme」）", None, None),
    (S.format("General_items", "spices-1"), "spices", "スパイス", ["香辛料"], "plant", ["スパイス", "食品"], "袋に入った粉のスパイス", None, None),

    # --- ELIGŌ オリジナルの植物（精油の原料）。tools/sci/eligo/plants.py で描画 ---
    ("eligo:plant-lavender", "lavender", "ラベンダー", ["真正ラベンダー", "Lavandula angustifolia"], "plant", ["精油の原料", "シソ科", "花"], "灰緑の細長い葉と、長い花茎の先の紫の花穂", "lavender", None),
    ("eligo:plant-thyme", "thyme", "タイム", ["タチジャコウソウ", "Thymus vulgaris"], "plant", ["精油の原料", "シソ科", "葉"], "細い茎が根元から扇形に広がり、外側ほどしなる。先のとがった小さな葉が十字対生し、枝先ほど小さく詰まる", "thyme", None),
    ("eligo:plant-clove", "clove", "クローブ", ["チョウジ", "丁子", "Syzygium aromaticum"], "plant", ["精油の原料", "フトモモ科", "つぼみ", "スパイス"], "乾燥した花のつぼみ。根元へ細る軸の先に、頭を包むように開く4枚のがくと、丸い花びらの頭（釘の形）。1本ずつ長さや曲がりが違う", "clove", None),
    ("eligo:plant-clove-whole", "clove-whole", "クローブ（つぼみの房と乾燥）", ["チョウジ", "丁子", "クローブの木", "Syzygium aromaticum"], "plant", ["精油の原料", "フトモモ科", "つぼみ", "植物全体"], "枝先に房になってつく赤いつぼみと、それを乾燥させたクローブ。原料がつぼみであることを示す", None, None),
    ("eligo:plant-thyme-whole", "thyme-whole", "タイム（花の咲く株）", ["タチジャコウソウ", "Thymus vulgaris", "タイムの花"], "plant", ["精油の原料", "シソ科", "花", "植物全体"], "根元から細い枝が広がる株。枝先に淡いピンクの小さな花が穂のように集まる", None, None),
    ("eligo:plant-peppermint", "peppermint", "ペパーミント", ["西洋ハッカ", "ミント", "Mentha × piperita"], "plant", ["精油の原料", "シソ科", "葉"], "紫がかった四角い茎に、鋸歯と目立つ葉脈のある葉が対生。先に淡い紫の花穂", "mint", None),
    ("eligo:plant-rosemary", "rosemary", "ローズマリー", ["マンネンロウ", "Salvia rosmarinus"], "plant", ["精油の原料", "シソ科", "葉"], "木質の茎に、裏が白っぽい針状の葉が密につき、淡い青の小花", "rosemary", None),
    ("eligo:plant-tea-tree", "tea-tree", "ティーツリー", ["メラレウカ", "Melaleuca alternifolia"], "plant", ["精油の原料", "フトモモ科", "葉"], "細長い線形の葉が密につく枝と、白いブラシ状の花穂", None, None),
    ("eligo:plant-eucalyptus", "eucalyptus", "ユーカリ", ["ユーカリプタス", "Eucalyptus globulus"], "plant", ["精油の原料", "フトモモ科", "葉"], "赤みのある葉柄から垂れ下がる、鎌形で青緑の葉", None, None),
    ("eligo:plant-patchouli", "patchouli", "パチョリ", ["パチュリ", "Pogostemon cablin"], "plant", ["精油の原料", "シソ科", "葉"], "幅広い卵形で鋸歯の粗い、やわらかな濃い緑の葉が対生", None, None),
    ("eligo:plant-frankincense", "frankincense", "フランキンセンス（乳香）", ["乳香", "オリバナム", "Boswellia"], "plant", ["精油の原料", "カンラン科", "樹脂"], "幹の傷から出て固まった、淡い琥珀色の樹脂の粒（表面が白くくもる）", None, None),
    ("eligo:plant-orange-fruit", "orange-fruit", "オレンジ（果実）", ["ワイルドオレンジ", "スイートオレンジ", "Citrus sinensis"], "plant", ["精油の原料", "ミカン科", "果皮", "柑橘"], "丸い果実と葉。果皮の小さな点が精油をためる油胞", None, None),
    ("eligo:plant-rose", "rose", "ローズ（ダマスクローズ）", ["バラ", "ダマスクローズ", "Rosa × damascena"], "plant", ["精油の原料", "バラ科", "花びら"], "淡いピンクの花びらが何重にも重なる、ゆるく開いた平たいカップ形の花。枝先に数輪かたまって咲き、つぼみには細く長い萼片。灰緑の5枚の小葉と、とげのある枝", None, None),
    ("eligo:plant-ginger", "ginger", "ジンジャー", ["ショウガ", "生姜", "Zingiber officinale"], "plant", ["精油の原料", "ショウガ科", "根茎"], "節のある淡い茶色の根茎がこぶ状に連なり、切り口は淡い黄色", None, None),

    ("eligo:plant-cinnamon", "cinnamon", "シナモン（樹皮）", ["シナモンバーク", "セイロンシナモン", "カシア", "Cinnamomum"], "plant", ["精油の原料", "クスノキ科", "樹皮", "スパイス"], "巻いて乾燥させた樹皮（スティック）と、3本の縦脈がある葉", None, None),
    ("eligo:plant-oregano", "oregano", "オレガノ", ["ハナハッカ", "Origanum vulgare"], "plant", ["精油の原料", "シソ科", "葉"], "赤みのある茎に丸みのある卵形の葉が対生し、枝先にピンクの小花の房", None, None),
    ("eligo:plant-geranium", "geranium", "ゼラニウム（ローズゼラニウム）", ["ペラルゴニウム", "Pelargonium graveolens"], "plant", ["精油の原料", "フウロソウ科", "葉"], "深く切れ込んだ手のひら形の葉と、濃い筋のあるピンクの小花が傘状に集まる", None, None),
    ("eligo:plant-basil", "basil", "バジル", ["スイートバジル", "メボウキ", "Ocimum basilicum"], "plant", ["精油の原料", "シソ科", "葉"], "つやのある大きな卵形の葉が対生し、先に白い小花の穂", None, None),
    ("eligo:plant-bergamot", "bergamot", "ベルガモット", ["Citrus bergamia"], "plant", ["精油の原料", "ミカン科", "果皮", "柑橘"], "黄緑色の丸い果実と葉。果皮の小さな点が油胞", None, None),
    ("eligo:plant-ylang-ylang", "ylang-ylang", "イランイラン", ["Cananga odorata"], "plant", ["精油の原料", "バンレイシ科", "花"], "細長くねじれて垂れ下がる、黄色い6枚の花びら", None, None),
    ("eligo:plant-turmeric", "turmeric", "ターメリック", ["ウコン", "Curcuma longa"], "plant", ["精油の原料", "ショウガ科", "根茎", "スパイス"], "節のある橙褐色の根茎。切り口は鮮やかなオレンジ", None, None),
    ("eligo:plant-litsea", "litsea", "リツェア", ["メイチャン", "Litsea cubeba"], "plant", ["精油の原料", "クスノキ科", "果実"], "細長い葉と、こしょうの粒のような小さな球形の実の房", None, None),
    ("eligo:plant-myrrh", "myrrh", "ミルラ（没薬）", ["没薬", "Commiphora myrrha"], "plant", ["精油の原料", "カンラン科", "樹脂"], "赤褐色で不規則な形の樹脂の粒", None, None),
    ("eligo:plant-cardamom", "cardamom", "カルダモン", ["ショウズク", "Elettaria cardamomum"], "plant", ["精油の原料", "ショウガ科", "種", "スパイス"], "3つの稜がある緑のさやと、中の黒い種", None, None),

    # ===== 魚・食品 =====
    (S.format("Animals", "fish-1"), "fish", "魚", ["さかな"], "food", ["魚", "食品", "水産物"], "横から見た魚", None, None),
    (D.format("Animals", "Common_carp"), "carp", "コイ", ["淡水魚"], "food", ["魚", "淡水"], "コイの写実的な図", None, None),
    (S.format("General_items", "fish-cooked"), "fish-cooked", "焼き魚", ["調理した魚"], "food", ["魚", "食品", "料理"], "皿の上の焼き魚とレモン", None, None),
    (S.format("General_items", "steak"), "meat", "肉", ["ステーキ", "赤身肉"], "food", ["食品", "肉"], "生の赤身肉", None, None),
    (S.format("General_items", "chicken"), "chicken", "鶏肉（ロースト）", ["チキン"], "food", ["食品", "肉"], "丸焼きの鶏", None, None),
    (S.format("General_items", "egg"), "egg", "卵", ["たまご"], "food", ["食品"], "鶏卵", None, None),
    (S.format("General_items", "milk-carton"), "milk", "牛乳", ["乳製品"], "food", ["食品", "乳"], "牛乳パック", None, None),
    (S.format("General_items", "cheese"), "cheese", "チーズ", ["乳製品"], "food", ["食品", "乳"], "チーズのかたまり", None, None),
    (S.format("General_items", "rice"), "rice", "ごはん", ["米"], "food", ["食品", "主食"], "茶わんのごはんと箸", None, None),
    (S.format("General_items", "bread"), "bread", "パン", ["食パン"], "food", ["食品", "主食"], "パン", None, None),
    (S.format("General_items", "burger"), "burger", "ハンバーガー", ["ファストフード", "超加工食品"], "food", ["食品", "超加工食品", "包装"], "紙の箱に入ったハンバーガー", None, None),
    (S.format("General_items", "french-fries"), "fries", "フライドポテト", ["揚げ物", "ファストフード"], "food", ["食品", "超加工食品"], "紙容器のフライドポテト", None, None),
    (S.format("General_items", "can-soda"), "soda", "缶の炭酸飲料", ["ジュース", "缶"], "food", ["飲料", "缶", "超加工食品"], "アルミ缶の炭酸飲料", None, None),
    (S.format("General_items", "salad"), "salad", "サラダ", ["野菜"], "food", ["食品", "野菜"], "トマトと葉野菜のサラダ", None, None),
    (S.format("General_items", "oil"), "cooking-oil", "食用油のびん", ["油"], "food", ["油", "食品"], "細長いびんに入った油", None, None),
    (S.format("General_items", "hot-tea-cup"), "tea", "温かい飲み物", ["お茶", "コーヒー"], "food", ["飲料"], "湯気の立つカップ", None, None),
    (S.format("General_items", "glass-water"), "glass-water", "コップの水", ["飲み水"], "food", ["水", "飲料"], "水の入ったコップ", "water", None),
    (S.format("General_items", "waterbottle"), "plastic-bottle", "ペットボトル", ["PETボトル", "プラスチック容器"], "food", ["プラスチック", "水", "容器"], "水の入ったペットボトル", None, None),

    # ===== 実験器具 =====
    (S.format("Microbiology", "petri-dish-with-colony-red"), "dish", "シャーレ（菌の集落）", ["ペトリ皿", "培地"], "lab", ["試験管内", "細菌", "抗菌"], "寒天培地に菌の集落（コロニー）", "dish", None),
    (S.format("Microbiology", "petri-dish-with-bacteria-yellow"), "dish-lawn", "シャーレ（一面の菌）", ["ペトリ皿"], "lab", ["細菌", "抗菌"], "培地一面に菌が広がったシャーレ", None, None),
    (S.format("Microbiology", "petri-dish-blue"), "dish-empty", "シャーレ", ["ペトリ皿"], "lab", ["培養"], "ふた付きのシャーレ", None, None),
    (S.format("Microbiology", "24-well-plate"), "plate", "マルチウェルプレート", ["培養プレート"], "lab", ["細胞培養", "試験管内"], "穴がたくさん並んだ培養用の板", "plate", None),
    (S.format("Microbiology", "culture-flask-filled-lid"), "culture-flask", "培養フラスコ", ["細胞培養"], "lab", ["細胞培養"], "培養液の入った平たいフラスコ", None, None),
    (S.format("Chemistry", "testtube-yellow"), "tube", "試験管", ["しけんかん"], "lab", ["試験管内", "測定"], "液の入った試験管", "tube", None),
    (S.format("Microbiology", "falcon-50ml-pink"), "falcon", "遠沈管", ["チューブ"], "lab", ["測定", "試料"], "目盛りのある細長いチューブ", None, None),
    (S.format("Microbiology", "microtube-closed-blue"), "microtube", "マイクロチューブ", ["エッペンドルフ"], "lab", ["測定", "試料"], "ふた付きの小さなチューブ", None, None),
    (S.format("Chemistry", "micropipette"), "pipette", "マイクロピペット", ["ピペット"], "lab", ["実験"], "少量の液を量りとる器具", "pipette", None),
    (S.format("Chemistry", "erlenmeyer-glass"), "flask", "三角フラスコ", ["フラスコ"], "lab", ["実験", "抽出"], "底の広いガラスのフラスコ", None, None),
    (S.format("Chemistry", "beaker-empty"), "beaker", "ビーカー", ["ガラス容器"], "lab", ["実験"], "目盛りのついたビーカー", None, None),
    (S.format("Chemistry", "condensers-spiral"), "distiller", "冷却管（蒸留）", ["蒸留"], "lab", ["蒸留", "抽出", "精油の製造"], "らせん状の冷却管", None, None),
    ("cc-0/Lab_apparatus/Derek-Croote/microscope-cartoon", "microscope", "顕微鏡", ["けんびきょう"], "lab", ["観察", "組織"], "光学顕微鏡（線画。ほかの素材と画風が違うので図の主役には使わない）", None, None),
    ("cc-0/Blood_Immunology/Marcel_Tisch/blood_sample_tube", "blood-tube", "採血管", ["血液検体"], "lab", ["血液", "測定"], "血液の入った採血管", None, None),
    (S.format("Human_physiology", "syringe"), "syringe", "注射器", ["シリンジ"], "lab", ["注射", "投与"], "針のついた注射器", None, None),
    (S.format("General_items", "labbook"), "notebook", "研究ノート", ["記録"], "lab", ["記録"], "緑の表紙のノート", None, None),
    (S.format("General_items", "stopwatch"), "stopwatch", "ストップウォッチ", ["時間"], "lab", ["時間", "期間"], "アナログのストップウォッチ", None, None),
    ("cc-0/General_items/kehan/thermometer", "thermometer", "温度計", ["体温計"], "lab", ["温度", "熱"], "赤い液の温度計", None, None),
    (S.format("General_items", "scale-balanced"), "scale", "天びん", ["はかり"], "lab", ["比較", "量"], "つりあった天びん", None, None),

    # ===== 日用品・暮らし =====
    (S.format("Human_physiology", "drug-capsule-1"), "capsule", "カプセル", ["薬", "サプリメント"], "daily", ["薬", "サプリメント"], "2色のカプセル", "pill", None),
    (S.format("Human_physiology", "drug-blister"), "blister", "錠剤のシート", ["薬"], "daily", ["薬"], "錠剤が並んだシート", None, None),
    (S.format("Human_physiology", "lotion"), "lotion", "ローションのボトル", ["化粧水", "化粧品"], "daily", ["化粧品", "皮膚", "塗布"], "ポンプ式のボトル", "cosmetic", None),
    (S.format("Human_physiology", "ointment"), "ointment", "塗り薬のチューブ", ["クリーム", "軟膏"], "daily", ["塗布", "皮膚"], "チューブの塗り薬", None, None),
    (S.format("Human_physiology", "spray"), "spray", "スプレー", ["噴霧"], "daily", ["噴霧", "吸入"], "スプレー式のボトル", "spray", None),
    (S.format("Human_physiology", "atomizer"), "dropper-bottle", "点滴びん・スポイトびん", ["点眼びん"], "daily", ["液体"], "細い口のプラスチックびん", None, None),
    (S.format("General_items", "sunscreen"), "sunscreen", "日焼け止め", ["UVクリーム"], "daily", ["化粧品", "紫外線"], "チューブの日焼け止め", None, None),
    (S.format("General_items", "hand-washing"), "hand-washing", "手洗い", ["せっけん"], "daily", ["衛生", "せっけん"], "水で手を洗う", None, None),
    (S.format("General_items", "bath"), "bath", "入浴", ["お風呂"], "daily", ["入浴", "皮膚"], "浴槽に入る人", None, None),
    (S.format("General_items", "faucet"), "tap", "水道の蛇口", ["水道水"], "daily", ["水道水", "水"], "金色の蛇口", "tap", None),
    (S.format("General_items", "cigarette"), "cigarette", "たばこ", ["喫煙"], "daily", ["喫煙"], "箱入りのたばこ", None, None),
    (S.format("General_items", "uv-radition"), "uv", "紫外線", ["日光"], "daily", ["紫外線", "光"], "表面に当たる紫外線の矢印", None, None),
    (S.format("General_items", "heat"), "heat", "暑さ", ["熱中症", "高温"], "daily", ["暑さ", "熱中症"], "強い日差しを受ける人", None, None),
    (S.format("General_items", "earth"), "earth", "地球", ["環境"], "daily", ["環境", "世界"], "地球", None, None),
    (S.format("General_items", "night"), "night", "夜・睡眠", ["睡眠"], "daily", ["睡眠", "夜"], "月と星", None, None),
    (S.format("General_items", "clock"), "clock", "時計", ["時間"], "daily", ["時間"], "掛け時計", None, None),

    # ===== 人 =====
    (S.format("Human_physiology", "old-man"), "elderly-man", "高齢の男性", ["高齢者"], "people", ["高齢者"], "杖を持たない高齢の男性の立ち姿", "elderly", None),
    (S.format("Human_physiology", "old-women"), "elderly-woman", "高齢の女性", ["高齢者"], "people", ["高齢者"], "かばんを持った高齢の女性", None, None),
    (S.format("Human_physiology", "obese-female"), "obese-woman", "肥満の女性", ["肥満"], "people", ["肥満", "体重"], "体格の大きい女性", None, None),
    (S.format("Human_physiology", "runner"), "runner", "走る人", ["運動"], "people", ["運動"], "走っている人", None, None),
    (S.format("People-Other", "desk-job"), "office-worker", "座って働く人", ["デスクワーク"], "people", ["仕事", "座りがち"], "いすに座る人", None, None),
    (S.format("Human_physiology", "cough-1"), "cough", "せきをする人", ["せき"], "people", ["呼吸器", "症状"], "口をおさえてせきをする人", None, None),
    (D.format("People-Other", "Examination_Woman"), "consultation", "医師と患者", ["診察"], "people", ["診察", "臨床研究"], "医師と向かい合う患者", None, None),
    (D.format("People-Other", "taking-blood-sample"), "blood-draw", "採血", ["血液検査"], "people", ["血液", "測定", "臨床研究"], "腕から採血される人", None, None),
    ("eligo:goods-receipt", "receipt", "レシートの感熱紙", ["レシート", "感熱紙"], "daily", ["身近な製品", "化学物質の例"], "紙の下がぎざぎざに切れた細長いレシート。印字は短い線", None, None),
    ("eligo:goods-foam-tray", "foam-tray", "発泡スチロールの食品トレー", ["食品トレー", "白トレー", "発泡スチロール"], "daily", ["身近な製品", "化学物質の例"], "角の丸い浅い白いトレーを斜め上から。ふちに厚みがある", None, None),
    ("eligo:goods-can-lining", "can-lining", "缶詰（内側のコーティング）", ["缶詰", "缶", "缶の内側"], "daily", ["身近な製品", "化学物質の例"], "ふたを開けた缶。口の内側だけが別の色で、内面のコーティングを示す", None, None),
    ("eligo:goods-nonstick-pan", "nonstick-pan", "フッ素加工の調理器具", ["フライパン", "こげつかない鍋"], "daily", ["身近な製品", "化学物質の例"], "斜め上から見た黒い加工面のフライパンと柄", None, None),
    ("eligo:goods-floor-vinyl", "floor-vinyl", "ビニールの床材", ["床材", "クッションフロア", "塩ビの床"], "daily", ["身近な製品", "化学物質の例"], "奥から手前へ広がる板の継ぎ目。表面に光の帯", None, None),
    ("eligo:goods-old-paint", "old-paint", "古い塗料", ["はがれた塗装", "古い壁"], "daily", ["身近な製品", "化学物質の例"], "壁の下側で塗装がはがれ、下地が出ている。足元に落ちた破片", None, None),
    ("eligo:goods-old-pipe", "old-pipe", "古い水道管", ["水道管", "配管", "はんだ"], "daily", ["身近な製品", "化学物質の例"], "2本の管を継手でつないだ横向きの配管。さびの染み", None, None),
    ("eligo:goods-waterproof", "waterproof", "防水・撥水加工の衣類", ["レインウェア", "防水の服", "撥水"], "daily", ["身近な製品", "化学物質の例"], "上着の正面。表面に水玉がはじかれている", None, None),
    ("eligo:goods-grease-paper", "grease-paper", "耐油紙・食品の包み紙", ["包み紙", "耐油紙", "ワックスペーパー"], "daily", ["身近な製品", "化学物質の例"], "角のある紙。折り目と、油がしみた半透明の跡", None, None),
    ("eligo:goods-cosmetics", "cosmetics", "化粧品・香料入りの製品", ["化粧品", "ボトル", "ローション"], "daily", ["身近な製品", "化学物質の例"], "ポンプ付きの容器。正面にラベル", None, None),
    ("eligo:goods-sweets", "sweets", "菓子・清涼飲料", ["お菓子", "キャンディ", "飴"], "daily", ["身近な製品", "化学物質の例"], "両端をひねって包んだ飴", None, None),
    ("eligo:goods-food-wrap", "food-wrap", "食品の包装・ラップ", ["ラップ", "包装", "フィルム"], "daily", ["身近な製品", "化学物質の例"], "トレーに透明フィルムをかけた状態。しわの光", None, None),
    ("eligo:goods-cushioning", "cushioning", "緩衝材・梱包材", ["プチプチ", "気泡シート", "梱包材"], "daily", ["身近な製品", "化学物質の例"], "気泡の並んだシート", None, None),
    ("eligo:goods-cup-lid", "cup-lid", "使い捨てカップのふた", ["カップのふた", "ドリンクのふた"], "daily", ["身近な製品", "化学物質の例"], "ドーム形のふたをしたカップ。飲み口の穴", None, None),
    ("eligo:goods-pickles", "pickles", "漬物（たくあん）", ["漬物", "たくあん"], "daily", ["身近な製品", "化学物質の例"], "小皿に少しずつ重ねて並べた黄色い輪切り", None, None),
    ("eligo:goods-soil-dust", "soil-dust", "土やほこり", ["土", "ほこり", "粉じん"], "daily", ["身近な製品", "化学物質の例"], "低い土の山と、舞い上がる粒", None, None),
    ("eligo:goods-tap-water", "tap-water", "飲み水", ["水道", "蛇口", "飲料水"], "daily", ["身近な製品", "化学物質の例"], "蛇口から注がれる水と、水の入ったコップ", None, None),
    ("eligo:goods-instant-noodle", "instant-noodle", "カップ麺などの容器", ["カップ麺", "即席麺の容器"], "daily", ["身近な製品", "化学物質の例"], "ふたをめくった発泡タイプのカップ", None, None),
    ("eligo:goods-painted-plate", "painted-plate", "絵付けの食器", ["食器", "絵付け", "輸入食器"], "daily", ["身近な製品", "化学物質の例"], "ふちと中央に模様のある平皿", None, None),
    ("eligo:goods-poly-bottle", "poly-bottle", "かたい透明なプラスチック容器", ["ポリカーボネート", "透明ボトル", "プラスチック容器"], "daily", ["身近な製品", "化学物質の例"], "肩の張った透明な容器とキャップ", None, None),
]


# ---- 配色（12/8 本人決定：Servier の形と質感はそのまま、色をパレットに寄せてカラフルに）----
# 指定がない素材は recolor.auto_mapping（色相・明るさの近いパレット色）。指定は {色相: 目標色, "grey": 目標色}
RECOLOR = {
    "pig": {333: "#f0a3b4", 347: "#d9b3bb"}, "tomato": {0: "#e2584f", 20: "#e8794f", 139: "#72c2a5"},
    "mouse": {"grey": "#d6c9ee"}, "mouse-fat": {"grey": "#d6c9ee"}, "rat": {"grey": "#e7d9f0"},
    "macrophage": {105: "#72c2a5", 330: "#8c67c7"},
    "cell": {40: "#a3ddcc", 190: "#6668d8"},
    "virus": {195: "#62b5c9", 279: "#a383dd", 65: "#f8d897", 342: "#e27488"},
    "bacteria": {64: "#62b5c9", 198: "#6668d8", 132: "#c6eaa6", 330: "#e27488", 210: "#a3ddcc"},
    "liver": {345: "#b0697e"}, "kidney": {350: "#e38393"}, "brain": {15: "#e38393", 205: "#a3ddcc"},
    "rbc": {8: "#e27488"}, "intestine": {347: "#e38393"}, "lung": {340: "#f6c3af", 50: "#fbe7ab", 190: "#a3ddcc"},
    "lemon": {48: "#f9d65a", 35: "#d38e68"}, "dish": {197: "#62b5c9", 57: "#f8d897", 28: "#e27488", 345: "#fbe7ab"},
    "tube": {192: "#62b5c9", 45: "#f5c374"},
    "clove": {24: "#d38e68"},
}
KEEP_COLOR = {"receipt", "foam-tray", "can-lining", "nonstick-pan", "floor-vinyl", "old-paint", "old-pipe", "waterproof", "grease-paper", "cosmetics", "sweets", "food-wrap", "cushioning", "cup-lid", "pickles", "soil-dust", "tap-water", "instant-noodle", "painted-plate", "poly-bottle", "basil", "bergamot", "cardamom", "cinnamon", "clove", "clove-whole", "dna", "eucalyptus", "frankincense", "geranium", "ginger", "lavender", "litsea", "myrrh", "orange-fruit", "oregano", "patchouli", "peppermint", "rose", "rosemary", "tea-tree", "thyme", "thyme-whole", "turmeric", "ylang-ylang"}   # clove＝乾燥したつぼみの茶色が見分けに必要   # 塗り替えない素材
