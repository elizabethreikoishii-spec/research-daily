// 通知とアイコンの赤い数字（バッジ）
const BADGE_KEY = "/__badge-count";
const getCount = async () => { const c = await caches.open("badge"); const r = await c.match(BADGE_KEY); return r ? Number(await r.text()) || 0 : 0; };
const setCount = async n => { const c = await caches.open("badge"); await c.put(BADGE_KEY, new Response(String(n))); };

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil((async () => {
    const n = (await getCount()) + (Number(d.count) || 0);
    await setCount(n);
    if (n > 0 && self.navigator.setAppBadge) { try { await self.navigator.setAppBadge(n); } catch {} }
    await self.registration.showNotification(d.title || "Daily Research", {
      body: d.body || "", icon: "/img/icon/icon-192.png", badge: "/img/icon/icon-192.png",
      tag: "daily-research", renotify: true, data: { url: d.url || "/" }
    });
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) { if ("focus" in c) { await c.focus(); if ("navigate" in c) c.navigate(url); return; } }
    await self.clients.openWindow(url);
  })());
});
