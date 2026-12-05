// 共通：Upstash Redis（Vercel のストレージ）と、通知用の鍵（VAPID）
import webpush from "web-push";

const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const RTOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export async function redis(...cmd) {
  if (!RURL || !RTOKEN) throw new Error("storage not connected");
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: `Bearer ${RTOKEN}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// 鍵は最初に一度だけサーバーの中で作り、ストレージに保存する（誰も手で入力しない）
export async function vapid() {
  let v = await redis("GET", "vapid");
  if (!v) {
    const k = webpush.generateVAPIDKeys();
    await redis("SET", "vapid", JSON.stringify(k), "NX");
    v = await redis("GET", "vapid");
  }
  const k = JSON.parse(v);
  webpush.setVapidDetails("https://eligo-daily-research.vercel.app", k.publicKey, k.privateKey);
  return k;
}

export async function sendAll(payload) {
  await vapid();
  const all = (await redis("HGETALL", "subs")) || [];
  let sent = 0, removed = 0;
  for (let i = 0; i < all.length; i += 2) {
    const endpoint = all[i], sub = JSON.parse(all[i + 1]);
    try { await webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 86400 }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await redis("HDEL", "subs", endpoint); removed++; } }
  }
  return { sent, removed, total: all.length / 2 };
}

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let s = ""; for await (const c of req) s += c;
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}
