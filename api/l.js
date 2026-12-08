// 送る用のリンク（/l/<id>）。LINE などで貼ったときに、差出人と1本目の論文がプレビューに出るよう、
// letter.html に見出しと画像の情報（OGP）を入れて返す。本文はページ側で /api/letter から読む。
import fs from "node:fs";
import path from "node:path";
import { redis } from "./_lib.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SITE = "https://eligo-daily-research.vercel.app";

export default async function handler(req, res) {
  const url = new URL(req.url, "http://x");
  const id = (url.searchParams.get("id") || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 16);
  let html = fs.readFileSync(path.join(process.cwd(), "letter.html"), "utf8");
  let title = "研究のおすそ分けが届きました", desc = "毎日の最新研究ライブラリから、気になる研究をまとめて届けます。", image = SITE + "/img/icon/apple-touch-icon.png";
  try {
    const v = id && await redis("GET", "letter:" + id);
    if (v) {
      const L = JSON.parse(v);
      const load = f => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", f), "utf8"));
      const all = [...load("seiyu.json"), ...load("yugai.json")];
      const first = all.find(e => e.id === L.cards[0]);
      title = `${L.from ? L.from + "さんから" : ""}研究のおすそ分けが届きました`;
      desc = `${L.cards.length}本の研究${first?.title ? "・" + first.title : ""}`;
      if (first?.full) image = SITE + "/" + first.full;
    }
  } catch { /* プレビューが作れなくても、ページは返す */ }
  const meta = `<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(image)}"><meta property="og:url" content="${SITE}/l/${esc(id)}"><meta name="twitter:card" content="summary_large_image">`;
  html = html.replace("<!--OGP-->", meta).replace("<title>研究のおすそ分け</title>", `<title>${esc(title)}</title>`);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=60");
  res.status(200).send(html);
}
