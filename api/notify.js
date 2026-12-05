// 毎朝（Vercel の定期実行）新しく増えたカードを数えて、登録した人に通知する。
// 何度呼ばれても、同じカードで二度通知しない。
import fs from "node:fs";
import path from "node:path";
import { redis, sendAll } from "./_lib.js";

const load = f => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", f), "utf8"));

export default async function handler(req, res) {
  try {
    const seiyu = load("seiyu.json"), yugai = load("yugai.json");
    const all = [...seiyu.map(e => ({ ...e, kind: "seiyu" })), ...yugai.map(e => ({ ...e, kind: "yugai" }))];
    if (!(await redis("GET", "notified_init"))) {
      for (let i = 0; i < all.length; i += 200) await redis("SADD", "notified", ...all.slice(i, i + 200).map(e => e.id));
      await redis("SET", "notified_init", "1");
      return res.status(200).json({ init: true, cards: all.length });
    }
    const flags = await redis("SMISMEMBER", "notified", ...all.map(e => e.id));
    const unseen = all.filter((e, i) => !flags[i]);
    // さかのぼって足したカード（いちばん新しい日付より3日以上前）は、通知せず「お知らせ済み」にだけする
    const newest = all.map(e => e.date).sort().pop();
    const cut = new Date(new Date(newest + "T00:00:00Z").getTime() - 2 * 86400000).toISOString().slice(0, 10);
    const old = unseen.filter(e => e.date < cut);
    for (let i = 0; i < old.length; i += 200) await redis("SADD", "notified", ...old.slice(i, i + 200).map(e => e.id));
    const fresh = unseen.filter(e => e.date >= cut);
    if (!fresh.length) return res.status(200).json({ sent: 0, fresh: 0, backfilled: old.length });
    if (!(await redis("SET", "notify_lock", "1", "NX", "EX", "120"))) return res.status(200).json({ busy: true });
    const s = fresh.filter(e => e.kind === "seiyu").length, y = fresh.length - s;
    const parts = [s && `精油${s}件`, y && `有害性${y}件`].filter(Boolean).join("・");
    const top = fresh.find(e => e.title) || fresh[0];
    const payload = {
      title: `新しい研究が${fresh.length}件（${parts}）`,
      body: top.title || top.topic || "",
      count: fresh.length,
      url: top.kind === "yugai" ? "/#yugai" : "/"
    };
    const r = await sendAll(payload);
    for (let i = 0; i < fresh.length; i += 200) await redis("SADD", "notified", ...fresh.slice(i, i + 200).map(e => e.id));
    await redis("DEL", "notify_lock");
    res.status(200).json({ fresh: fresh.length, ...r });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
