/* One live line to the shared database for the whole page (26 Dec 2026).
   Before this, Admin kept 5 lines open and the portal 5 more. A browser allows only 6 per server, counted over ALL tabs, so
   opening Admin and the portal together froze both. Now each tab uses one line for /amber and shares it out:
     AMBER_LIVE.stream("ops")        same events as an EventSource on /amber/ops.json (put, patch, open, error)
     AMBER_LIVE.tree("stock", fn)    fn(whole /amber/stock) now and after every change
     AMBER_LIVE.put("stock/x", v)    save a value; kept on the device and sent again if there is no signal
   A tab nobody has looked at for a minute lets go of its line and catches up when it is opened again. */
window.AMBER_LIVE = (() => {
  const LG = window.AMBER_LOGIN;
  const DB = ((window.AMBER_ADMIN || {}).FIREBASE_DB || "").replace(/\/+$/, ""), on = !!DB;
  const subs = {}; let es = null, snap = null, idleT;
  const segs = (p) => String(p).split("/").filter(Boolean);
  const fire = (name, type, msg) => (subs[name] || []).forEach(s => (s[type] || []).forEach(f => { try { f(msg ? { type, data: JSON.stringify(msg) } : { type }); } catch (e) { console.warn("live", name, e); } }));
  const each = (type) => Object.keys(subs).forEach(n => fire(n, type));
  const setAt = (root, parts, v) => { let o = root; for (let i = 0; i < parts.length - 1; i++) { if (typeof o[parts[i]] !== "object" || !o[parts[i]]) o[parts[i]] = {}; o = o[parts[i]]; } const k = parts[parts.length - 1]; if (v == null) delete o[k]; else o[k] = v; };
  const one = (path, data) => { // a value written at /amber/<path>
    const p = segs(path);
    if (!p.length) { snap = data || {}; Object.keys(subs).forEach(n => fire(n, "put", { path: "/", data: snap[n] ?? null })); return; }
    setAt(snap ||= {}, p, data);
    fire(p[0], "put", { path: "/" + p.slice(1).join("/"), data });
  };
  const open = () => {
    if (!on || es || !window.EventSource || (LG.on && !LG.pass())) return; // new sign-in: nothing is read before the PIN
    es = new EventSource(LG.url(`${DB}/amber.json`));
    es.addEventListener("put", (e) => { try { const { path, data } = JSON.parse(e.data); one(path, data); } catch {} });
    es.addEventListener("patch", (e) => { try { const { path, data } = JSON.parse(e.data); Object.entries(data || {}).forEach(([k, v]) => one(path + "/" + k, v)); } catch {} });
    es.addEventListener("auth_revoked", () => { shut(); each("error"); });
    es.addEventListener("open", () => each("open")); es.addEventListener("error", () => each("error"));
  };
  const shut = () => { if (es) { es.close(); es = null; } };
  const stream = (name) => {
    const s = {}; (subs[name] ||= []).push(s);
    if (snap) queueMicrotask(() => (s.put || []).forEach(f => f({ type: "put", data: JSON.stringify({ path: "/", data: snap[name] ?? null }) })));
    return { addEventListener: (t, f) => (s[t] ||= []).push(f) };
  };
  // ---- saving, with a queue for bad signal ----
  const OK = "amber-outbox"; let Q = []; try { Q = JSON.parse(localStorage.getItem(OK) || "[]") || []; } catch {}
  const keep = () => { try { localStorage.setItem(OK, JSON.stringify(Q)); } catch {} };
  // each saved value remembers who made it (u) and waits for that person: on a shared phone the next one may not be allowed to send it
  const mine = (x) => { if (!LG.on) return true; const p = LG.pass(); return !!p && (!x.u || x.u === p.id); };
  let busy = false;
  const flush = async () => {
    if (busy || !on) return; busy = true;
    for (let x; (x = Q.find(mine));) {
      let r = null;
      try { r = await LG.db(`${DB}/amber/${x.p}.json`, { method: "PUT", body: JSON.stringify(x.v ?? null) }); } catch {}
      if (!r || r.status >= 500 || r.status === 429) break; // no signal or server busy: try again later
      if (!r.ok) console.warn("live: refused", x.p, r.status);
      Q = Q.filter(y => y !== x); keep();
    }
    busy = false;
  };
  const put = (p, v) => { if (!on) return; const u = LG.on ? (LG.pass() || {}).id : undefined; Q = Q.filter(x => x.p !== p || x.u !== u); Q.push({ p, v, u }); keep(); flush(); };
  const tree = (name, fn) => {
    let t; const go = () => { clearTimeout(t); t = setTimeout(() => { const d = JSON.parse(JSON.stringify((snap || {})[name] ?? {})); Q.forEach(x => { const p = segs(x.p); if (p[0] === name && p.length > 1) setAt(d, p.slice(1), x.v); }); fn(d); }, 40); };
    stream(name).addEventListener("put", go);
  };
  document.addEventListener("visibilitychange", () => { clearTimeout(idleT); if (document.hidden) idleT = setTimeout(shut, 60e3); else { open(); flush(); } });
  addEventListener("online", flush); setInterval(() => { if (Q.length && !document.hidden) flush(); }, 20e3);
  // signed in: open the line. Signed out, or another person: close it and forget what it brought
  const again = () => { shut(); snap = null; open(); flush(); };
  document.addEventListener("amber-pass", again); let was = LG.on;
  document.addEventListener("amber-login-state", () => { if (LG.on !== was) { was = LG.on; again(); } });
  open(); flush();
  return { on, stream, tree, put, get pending() { return Q.length; } };
})();
