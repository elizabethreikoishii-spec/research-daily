// 「通知」ボタン：登録・解除と、開いたときに赤い数字を消す
(() => {
  const $ = s => document.querySelector(s);
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  const clearBadge = async () => {
    try { if (navigator.clearAppBadge) await navigator.clearAppBadge(); } catch {}
    try { const c = await caches.open("badge"); await c.put("/__badge-count", new Response("0")); } catch {}
  };
  clearBadge();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") clearBadge(); });

  const b64ToU8 = s => { const p = "=".repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
  let reg = null;
  const btn = $("#bellBtn");
  if (!btn) return;
  const setUI = on => { btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on); btn.querySelector("span").textContent = on ? "通知オン" : "通知"; };

  const sheet = (html) => {
    let el = $("#bellSheet");
    if (!el) { el = document.createElement("div"); el.id = "bellSheet"; el.className = "bell-sheet"; document.body.appendChild(el); el.addEventListener("click", e => { if (e.target === el || e.target.closest(".bell-close")) el.hidden = true; }); }
    el.innerHTML = `<div class="bell-card"><button class="bell-close" aria-label="閉じる">×</button>${html}</div>`;
    el.hidden = false;
    return el;
  };

  const init = async () => {
    if (!supported) return;
    try { reg = await navigator.serviceWorker.register("/sw.js"); } catch { return; }
    const sub = await reg.pushManager.getSubscription();
    setUI(!!sub && Notification.permission === "granted");
  };
  init();

  btn.addEventListener("click", async () => {
    if (isIOS && !standalone) {
      sheet(`<h3>iPhoneで通知を受け取るには</h3><ol><li>Safariの共有ボタン <b>□↑</b> をタップ</li><li>「<b>ホーム画面に追加</b>」</li><li>ホーム画面の <b>Daily Research</b> のアイコンから開いて、もう一度この「通知」ボタンを押してね</li></ol><p class="bell-note">新しい研究が増えた朝に、アイコンに赤い数字が付きます。</p>`);
      return;
    }
    if (!supported) { sheet(`<h3>このブラウザでは通知が使えません</h3><p>Chrome や Safari の新しいバージョンでお試しください。</p>`); return; }
    if (!reg) await init();
    const cur = await reg.pushManager.getSubscription();
    if (cur && Notification.permission === "granted") {
      const el = sheet(`<h3>通知はオンになっています</h3><p>新しい研究が増えた朝に、お知らせとアイコンの赤い数字でお知らせします。</p><div class="bell-actions"><button class="bell-test">テスト通知を送る</button><button class="bell-off">通知をオフにする</button></div>`);
      el.querySelector(".bell-test").onclick = async () => { await fetch("/api/test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: cur.endpoint }) }); el.hidden = true; };
      el.querySelector(".bell-off").onclick = async () => { await fetch("/api/subscribe", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: cur.toJSON() }) }).catch(() => {}); await cur.unsubscribe(); setUI(false); el.hidden = true; };
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { sheet(`<h3>通知が許可されませんでした</h3><p>あとで受け取りたくなったら、端末やブラウザの設定でこのサイトの通知を許可してから、もう一度押してね。</p>`); return; }
    try {
      const { publicKey } = await fetch("/api/vapid").then(r => r.json());
      const sub = cur || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(publicKey) });
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON() }) });
      if (!r.ok) throw new Error("subscribe failed");
      setUI(true);
      sheet(`<h3>通知をオンにしました 🔔</h3><p>新しい研究が増えた朝に、お知らせとアイコンの赤い数字でお知らせします。サイトを開くと数字は消えます。</p>`);
    } catch (e) { sheet(`<h3>うまく設定できませんでした</h3><p>時間をおいて、もう一度お試しください。</p>`); }
  });
})();
