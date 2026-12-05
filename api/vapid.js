import { vapid } from "./_lib.js";
export default async function handler(req, res) {
  try { const k = await vapid(); res.setHeader("Cache-Control", "no-store"); res.status(200).json({ publicKey: k.publicKey }); }
  catch (e) { res.status(503).json({ error: e.message }); }
}
