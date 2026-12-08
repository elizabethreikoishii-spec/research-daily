# 植物イラストの描き直し（開発用・本番には置かない）

- `organic.js`：共通部品。Paper.js で形を組み立て（合体・差分・重なり・曲線の当てはめ）、Perfect Freehand で筆の線を作る
- `plants.js`：クローブとタイム、各3案（A 陰影のある色面／B 切り絵の色面／C 構図から作り直し）
- `paper.mjs`・`freehand.mjs`：Paper.js（MIT）と perfect-freehand（MIT）を GitHub のソースから bun で1ファイルにまとめたもの
  - 作り直し方：`cd paper.js && bun build src/index.ts --target=browser --format=esm --outfile=paper.mjs`
- 確認：`python3 run.py board.html out/board.png`（Playwright で撮影）
- `out/*.svg`：書き出した完成 SVG。採用が決まったものだけ assets に移す
