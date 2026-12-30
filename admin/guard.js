/* Sign-in safety (owner OK'd 21 Dec 2026), shared by Amber Admin and the staff portal.
   1. Lockout: 5 wrong PINs on one account = locked 5 minutes on every device (Firebase /amber/lock/<id>).
      Boss / developer can unlock early in Admin > Tetapan > Akaun disekat.
   2. Auto sign-out after 15 minutes with no taps.
   3. Shop device: a phone or tablet can be tied to one branch (localStorage, set in Admin > Tetapan).
   4. Email link for the boss: after the 6-digit PIN, the boss confirms by email (Firebase Auth email link).
      Settings live in Firebase /amber/cfg/mail {key, h:[sha256 of emails], on}. A device that passed the email
      step is trusted for 30 days. Turned on only after a test link is opened, so nobody gets locked out. */
(() => {
  const DB = ((window.AMBER_ADMIN || {}).FIREBASE_DB || "").replace(/\/+$/, "");
  const MAXF = 5, LOCKMS = 5 * 60e3, IDLEMS = 15 * 60e3, TRUSTMS = 30 * 864e5;
  const LS = localStorage, SS = sessionStorage;
  const jget = (s, k, d) => { try { return JSON.parse(s.getItem(k) || "null") ?? d; } catch { return d; } };
  const jset = (s, k, v) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch {} };
  const timeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(undefined), ms))]);
  const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const lid = (id) => String(id) === "__adm" ? "__boss" : String(id).replace(/[.#$\[\]\/]/g, "_");

  // ---------- 1. lockout ----------
  const LOCAL = "amber-lock";
  const LG = window.AMBER_LOGIN; // new sign-in: the server counts wrong PINs and locks, this page only shows it
  const lockGet = async (id) => {
    if (LG.on) { const l = (await LG.state()).locks[lid(id)]; return l ? { until: l } : {}; }
    const k = lid(id);
    if (DB) { const v = await timeout(fetch(`${DB}/amber/lock/${k}.json`, { cache: "no-store" }).then(r => r.ok ? r.json() : undefined).catch(() => undefined), 2500); if (v !== undefined) return v || {}; }
    return (jget(LS, LOCAL, {})[k]) || {};
  };
  const lockPut = async (id, v) => {
    const k = lid(id), all = jget(LS, LOCAL, {}); if (v) all[k] = v; else delete all[k]; jset(LS, LOCAL, all);
    if (DB) await fetch(`${DB}/amber/lock/${k}.json`, { method: "PUT", body: JSON.stringify(v || null) }).catch(() => {});
  };
  const until = (v) => (v && v.until > Date.now()) ? v.until : 0;
  // a wrong PIN: returns the lock end time (0 = not locked yet) and tries left
  const fail = async (id, name, br) => {
    if (LG.on) return { until: LG.last.until || 0, left: LG.last.left || 0, error: LG.last.error };
    const v = await lockGet(id), n = (until(v) ? 0 : (v.n || 0)) + 1;
    const nv = n >= MAXF ? { n: 0, until: Date.now() + LOCKMS, at: Date.now(), name: name || "", br: br || "" } : { n, at: Date.now(), name: name || "", br: br || "" };
    await lockPut(id, nv); return { until: until(nv), left: n >= MAXF ? 0 : MAXF - n };
  };
  const clear = (id) => LG.on ? LG.unlock(lid(id)) : lockPut(id, null);
  const lockAll = async () => {
    if (!DB) return jget(LS, LOCAL, {});
    const v = await LG.db(`${DB}/amber/lock.json`, { cache: "no-store" }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    return v || {};
  };
  const lockedList = async () => Object.entries(await lockAll()).filter(([, v]) => until(v)).map(([id, v]) => ({ id, ...v }));

  // ---------- 2. auto sign-out ----------
  const ACT = "amber-act";
  const idle = (isIn, onOut) => {
    let last = 0;
    const touch = () => { const t = Date.now(); if (t - last < 4000) return; last = t; SS.setItem(ACT, String(t)); };
    const check = () => { if (!isIn()) { SS.setItem(ACT, String(Date.now())); return; } const t = +SS.getItem(ACT) || Date.now(); if (Date.now() - t > IDLEMS) { SS.setItem(ACT, String(Date.now())); onOut(); } };
    check();
    ["pointerdown", "keydown", "touchstart", "wheel"].forEach(ev => addEventListener(ev, touch, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    setInterval(check, 20e3);
    return touch;
  };

  // ---------- 3. shop device ----------
  const DEV = "amber-dev-br";
  const devBr = () => LS.getItem(DEV) || "";
  const setDevBr = (br) => { if (br) LS.setItem(DEV, br); else LS.removeItem(DEV); };

  // ---------- 4. email link for the boss ----------
  const MC = "amber-mailcfg", PEND = "amber-el-pend", TRUST = "amber-trust";
  const mhash = (e) => sha("amber-mail|" + String(e || "").trim().toLowerCase());
  let mcfg = jget(LS, MC, null);
  const mailCfg = async () => {
    if (DB) { const v = await timeout(LG.db(`${DB}/amber/cfg/mail.json`, { cache: "no-store" }).then(r => r.ok ? r.json() : undefined).catch(() => undefined), 2500); if (v !== undefined) { mcfg = v; jset(LS, MC, v); } }
    return mcfg;
  };
  const mailOn = () => !!(mcfg && mcfg.on && mcfg.key && (mcfg.h || []).length);
  const trusted = () => { const t = jget(LS, TRUST, null); return !!(t && Date.now() - t.t < TRUSTMS && mcfg && (mcfg.h || []).includes(t.h)); };
  const back = () => location.origin + location.pathname;
  const api = (key, path, body) => fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${encodeURIComponent(key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || ("HTTP " + r.status)); return j; });
  // send the sign-in link. enable = test link that turns the feature on when opened (key + email from the form)
  const sendLink = async (email, u, enable) => {
    const h = await mhash(email), key = enable ? enable.key : (mcfg && mcfg.key);
    if (!enable && !(mcfg && (mcfg.h || []).includes(h))) throw new Error("NOT_BOSS");
    await api(key, "sendOobCode", { requestType: "EMAIL_SIGNIN", email: String(email).trim(), continueUrl: back(), canHandleCodeInApp: true });
    jset(LS, PEND, { email: String(email).trim(), u, key, enable: !!enable, t: Date.now() });
  };
  const oob = () => { const q = new URLSearchParams(location.search); return q.get("mode") === "signIn" && q.get("oobCode") ? q.get("oobCode") : ""; };
  const pending = () => { const p = jget(LS, PEND, null); return p && Date.now() - p.t < 3600e3 ? p : null; };
  const cleanUrl = () => { try { history.replaceState(null, "", back() + location.hash); } catch {} };
  // finish with the code from the link. Returns the stored user (or null) once the email is proved
  const finishLink = async (code, email) => {
    const p = pending(), em = email || (p && p.email), key = (p && p.key) || (mcfg && mcfg.key);
    if (!em || !key) throw new Error("NO_EMAIL");
    const h = await mhash(em);
    if (!(p && p.enable) && !(mcfg && (mcfg.h || []).includes(h))) throw new Error("NOT_BOSS");
    await api(key, "signInWithEmailLink", { email: em, oobCode: code });
    if (p && p.enable) {
      const cur = (await mailCfg()) || {}, hs = Array.from(new Set([...(cur.h || []), h]));
      mcfg = { key, h: hs, on: true }; jset(LS, MC, mcfg);
      if (DB) await LG.db(`${DB}/amber/cfg/mail.json`, { method: "PUT", body: JSON.stringify(mcfg) }).catch(() => {});
    }
    jset(LS, TRUST, { h, t: Date.now() }); jset(LS, PEND, null); cleanUrl();
    return p ? p.u : null;
  };
  const mailOff = async () => { mcfg = Object.assign({}, mcfg || {}, { on: false }); jset(LS, MC, mcfg); if (DB) await LG.db(`${DB}/amber/cfg/mail.json`, { method: "PUT", body: JSON.stringify(mcfg) }).catch(() => {}); };
  const forget = () => jset(LS, TRUST, null);
  mailCfg();

  // ---------- branch owners (owner 21 Dec): one person per branch who is admin for that branch ----------
  const OW = "amber-owners";
  // default until the boss changes it in Admin > Tetapan (owner 21 Dec: Airil Shah Alam, Syazwan Tapah, Amal Puncak Alam)
  const OWNERS = { sa: "sa-airil", tp: "tp-syazwan", pa: "pa-amal" };
  const fix = (o) => o && o.pa === "pa-amaan" ? Object.assign({}, o, { pa: "pa-amal" }) : o; // 28 Dec: the old "Amaan" entry is Amal
  let owners = fix(jget(LS, OW, null)) || OWNERS;
  const pullOwners = async () => { if (!DB) return owners; const v = await timeout(LG.db(`${DB}/amber/owners.json`, { cache: "no-store" }).then(r => r.ok ? r.json() : undefined).catch(() => undefined), 2500); if (v !== undefined) { owners = fix(v) || OWNERS; jset(LS, OW, owners); } return owners; };
  // "-" = no owner (kept so the default never comes back by itself)
  const setOwner = async (br, id) => { owners = Object.assign({}, owners, { [br]: id || "-" }); jset(LS, OW, owners); if (!DB) return true; return LG.db(`${DB}/amber/owners/${br}.json`, { method: "PUT", body: JSON.stringify(id || "-") }).then(r => r.ok).catch(() => false); };
  const isOwner = (s) => !!s && owners[s.br] === s.id;
  pullOwners(); document.addEventListener("amber-pass", () => { if (LG.pass()) { pullOwners(); mailCfg(); } });

  window.AMBER_GUARD = { get mcfg() { return mcfg; }, get owners() { return owners; }, pullOwners, setOwner, isOwner, MAXF, LOCKMS, IDLEMS, lockGet, fail, clear, until, lockedList, idle, devBr, setDevBr, mailCfg, mailOn, trusted, sendLink, finishLink, oob, pending, cleanUrl, mailOff, forget, mhash };
})();
