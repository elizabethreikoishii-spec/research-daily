// 登録したその端末だけにテスト通知を送る
import { redis, readBody, vapid } from "./_lib.js";
import webpush from "web-push";
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const b = await readBody(req);
    const ep = b.endpoint;
    const raw = ep && await redis("HGET", "subs", ep);
    if (!raw) return res.status(404).json({ error: "not subscribed" });
    await vapid();
    await webpush.sendNotification(JSON.parse(raw), JSON.stringify({ title: "Daily Research", body: "通知の設定ができました。新しい研究が増えた朝にお知らせします。", count: 0, url: "/" }), { TTL: 600 });
    res.status(200).json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
