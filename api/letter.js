// 研究のおすそ分けカード（RESEARCH LETTER）の保存・読み出し・編集・削除。
// ログインはなし。作った人には「編集用の鍵」を渡し、その鍵を持つ人だけが直したり消したりできる。
// 読むためのリンク（id）と、直すための鍵（key）は別のもの。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { redis, readBody } from "./_lib.js";

const TTL = 60 * 60 * 24 * 400;          // 保存期間：約1年1か月
const MAX_CARDS = 6, MAX_MSG = 600, MAX_NAME = 30;
const THEMES = ["lavender", "mint", "rose", "sun"];

let IDS = null;
const cardIds = () => {
  if (IDS) return IDS;
  const load = f => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", f), "utf8"));
  IDS = new Set([...load("seiyu.json"), ...load("yugai.json")].map(e => e.id));
  return IDS;
};
const rand = n => { const A = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const b = crypto.randomBytes(n); return [...b].map(x => A[x % A.length]).join(""); };
const hash = k => crypto.createHash("sha256").update(String(k)).digest("hex");
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, n);

function validate(b) {
  const ids = cardIds();
  const cards = [...new Set((Array.isArray(b.cards) ? b.cards : []).map(String))].filter(id => ids.has(id)).slice(0, MAX_CARDS);
  if (!cards.length) throw Object.assign(new Error("論文を1つ以上選んでください"), { code: 400 });
  return {
    cards,
    to: clean(b.to, MAX_NAME),
    from: clean(b.from, MAX_NAME),
    message: clean(b.message, MAX_MSG),
    notes: Object.fromEntries(cards.map(id => [id, clean((b.notes || {})[id], 140)]).filter(([, v]) => v)),
    theme: THEMES.includes(b.theme) ? b.theme : "lavender",
  };
}
const pub = (id, L) => ({ id, cards: L.cards, to: L.to, from: L.from, message: L.message, notes: L.notes || {}, theme: L.theme, created: L.created, updated: L.updated });

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const url = new URL(req.url, "http://x");
    const id = (url.searchParams.get("id") || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 16);

    if (req.method === "GET") {
      if (!id) return res.status(400).json({ error: "id がありません" });
      const v = await redis("GET", "letter:" + id);
      if (!v) return res.status(404).json({ error: "見つかりません（期限切れか、削除されました）" });
      return res.status(200).json(pub(id, JSON.parse(v)));
    }

    const b = await readBody(req);

    if (req.method === "POST") {
      // 作りすぎの防止：同じ接続元から1日30通まで
      const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
      const day = new Date().toISOString().slice(0, 10);
      const k = `letter_rate:${hash(ip).slice(0, 16)}:${day}`;
      const n = await redis("INCR", k); if (n === 1) await redis("EXPIRE", k, 90000);
      if (n > 30) return res.status(429).json({ error: "今日はこれ以上作れません。明日またお試しください" });
      const L = validate(b);
      const key = rand(24);
      let nid = rand(10);
      for (let i = 0; i < 3 && !(await redis("SET", "letter:" + nid, JSON.stringify({ ...L, keyHash: hash(key), created: Date.now(), updated: Date.now() }), "NX", "EX", TTL)); i++) nid = rand(10);
      return res.status(200).json({ id: nid, key });
    }

    if (req.method === "PUT" || req.method === "DELETE") {
      if (!id) return res.status(400).json({ error: "id がありません" });
      const v = await redis("GET", "letter:" + id);
      if (!v) return res.status(404).json({ error: "見つかりません" });
      const old = JSON.parse(v);
      const given = hash(b.key || url.searchParams.get("key") || "");
      if (!crypto.timingSafeEqual(Buffer.from(given), Buffer.from(old.keyHash))) return res.status(403).json({ error: "編集用の鍵が違います" });
      if (req.method === "DELETE") { await redis("DEL", "letter:" + id); return res.status(200).json({ ok: true }); }
      const L = validate(b);
      await redis("SET", "letter:" + id, JSON.stringify({ ...L, keyHash: old.keyHash, created: old.created, updated: Date.now() }), "EX", TTL);
      return res.status(200).json({ ok: true, id });
    }
    res.status(405).end();
  } catch (e) { res.status(e.code || 503).json({ error: e.message }); }
}
