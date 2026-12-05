// 通知の登録・解除（ブラウザから送られる宛先を保存するだけ）
import { redis, readBody } from "./_lib.js";
const OK_HOST = /(^|\.)(push\.apple\.com|googleapis\.com|mozilla\.com|mozaws\.net|notify\.windows\.com)$/;
export default async function handler(req, res) {
  try {
    const b = await readBody(req);
    const sub = b.subscription || {};
    let host = ""; try { host = new URL(sub.endpoint).hostname; } catch {}
    if (!sub.endpoint || !sub.endpoint.startsWith("https://") || !OK_HOST.test(host)) return res.status(400).json({ error: "bad subscription" });
    if (req.method === "DELETE") { await redis("HDEL", "subs", sub.endpoint); return res.status(200).json({ ok: true }); }
    if (req.method !== "POST") return res.status(405).end();
    if (!sub.keys || !sub.keys.p256dh || !sub.keys.auth) return res.status(400).json({ error: "bad subscription" });
    await redis("HSET", "subs", sub.endpoint, JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }));
    res.status(200).json({ ok: true });
  } catch (e) { res.status(503).json({ error: e.message }); }
}
