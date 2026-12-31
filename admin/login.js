/* Sign-in through the Amber worker (30 Dec 2026), shared by Amber Admin and the staff portal.
   The PIN is checked on the server. A right PIN gives this tab a 12-hour pass, and every read or write to the shared
   database carries it; the database rules decide what that person may see and change.
   AMBER_LOGIN.on = the boss has switched the new sign-in on (Admin > Tetapan > PIN baru). Until then the old PINs in
   pins.js keep working, so the shops never stop. A device that has seen it on stays on, also without signal. */
window.AMBER_LOGIN = (() => {
  const CFG = window.AMBER_ADMIN || {}, API = (CFG.WORKER || "").replace(/\/+$/, "");
  const LS = localStorage, SS = sessionStorage, CK = "amber-login";
  // Admin and the portal can be open one after the other in the same tab, each with its own person
  const TK = "amber-pass-" + (document.body.classList.contains("ps") ? "staf" : "admin");
  let C = { on: false, ready: false, who: [], locks: {} };
  try { C = Object.assign(C, JSON.parse(LS.getItem(CK) || "{}")); } catch {}
  let P = null; try { P = JSON.parse(SS.getItem(TK) || "null"); } catch {}
  const pass = () => P && P.exp > Date.now() + 5000 ? P : null;
  const say = (name) => document.dispatchEvent(new CustomEvent(name));

  const call = async (path, body, bearer) => {
    let r; const c = new AbortController(), t = setTimeout(() => c.abort(), 15e3);
    try { r = await fetch(API + path, { method: body ? "POST" : "GET", cache: "no-store", signal: c.signal, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(bearer ? { Authorization: "Bearer " + bearer } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); }
    catch { return { ok: false, error: "net" }; } finally { clearTimeout(t); }
    const j = await r.json().catch(() => null);
    return j && typeof j.ok === "boolean" ? j : { ok: false, error: "net" };
  };
  const state = async () => {
    if (!API) return C;
    const j = await call("/staff/state");
    if (j.ok) { const was = JSON.stringify(C); C = { on: !!j.on, ready: !!j.ready, who: j.who || [], locks: j.locks || {} }; if (JSON.stringify(C) !== was) { try { LS.setItem(CK, JSON.stringify(C)); } catch {} say("amber-login-state"); } }
    return C;
  };
  const first = state();

  // result: { ok, user } or { ok: false, error: pin | lock | none | slow | net | ..., left, until }
  let last = {};
  const signIn = async (id, pin) => {
    const j = await call("/staff/login", { id, pin });
    if (j.ok) { P = { t: j.token, exp: j.exp, id: j.user.id, role: j.user.role, br: j.user.br }; SS.setItem(TK, JSON.stringify(P)); say("amber-pass"); }
    last = j; return j;
  };
  const drop = () => { if (!P) return; P = null; SS.removeItem(TK); say("amber-pass"); };
  // a database address with the pass on it
  const url = (u) => { const p = C.on && pass(); return p ? u + (u.includes("?") ? "&" : "?") + "auth=" + p.t : u; };
  const db = (u, o) => fetch(url(u), o);
  // the pass ran out while the page was open
  setInterval(() => { if (P && !pass()) { drop(); say("amber-pass-end"); } }, 20e3);
  setInterval(() => { if (!document.hidden) state(); }, 5 * 60e3);

  const own = (path, body) => { const p = pass(); return p ? call(path, body, p.t) : Promise.resolve({ ok: false, error: "pass" }); };
  return {
    get on() { return C.on; }, get ready() { return C.ready; }, get who() { return C.who; }, get locks() { return C.locks; }, get last() { return last; },
    first, state, signIn, drop, pass, url, db,
    setPin: async (id, pin, role) => { const j = await own("/staff/pin", { id, pin, role }); if (j.ok) await state(); return j; },
    unlock: (id) => own("/staff/unlock", { id }),
    setup: (people, owners, code) => call("/staff/setup", { people, owners }, code),
    turnOn: async (pin, code) => { const j = await call("/staff/on", { pin }, code); if (j.ok) await state(); return j; },
    // plain words for what went wrong (BM, EN)
    why: (e) => ({ net: ["Tiada sambungan. Semak internet dan cuba lagi.", "No connection. Check the internet and try again."], slow: ["Terlalu banyak cubaan. Tunggu seminit.", "Too many tries. Wait a minute."], none: ["Belum ada PIN. Minta bos atau owner cawangan buat.", "No PIN yet. Ask the boss or branch owner to make one."], weak: ["PIN terlalu mudah diteka. Pilih nombor lain.", "That PIN is too easy to guess. Pick another."], code: ["Kod jualan tak sepadan dengan SALES_KEY dalam Cloudflare.", "The sales code does not match SALES_KEY in Cloudflare."], no_key: ["SALES_KEY belum ada dalam Cloudflare.", "SALES_KEY is not in Cloudflare yet."], no_secret: ["FB_SECRET belum ada dalam Cloudflare.", "FB_SECRET is not in Cloudflare yet."], pass: ["Pas log masuk tak diterima. Semak FB_SECRET, atau log masuk semula.", "The sign-in pass was refused. Check FB_SECRET, or sign in again."], role: ["Akaun ini tak boleh buat perubahan itu.", "This account can't make that change."], pin: ["PIN salah.", "Wrong PIN."] }[e] || ["Ada masalah. Cuba lagi sebentar.", "Something went wrong. Try again shortly."])
  };
})();
