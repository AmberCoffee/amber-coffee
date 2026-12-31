/* Shared live roster (owner 18 Dec): every phone and the Admin see the same shifts within seconds.
   Uses a Firebase Realtime Database over plain REST + the shared live line in live.js (no SDK). Set FIREBASE_DB in config.js.
   Server = source of truth for shifts from SYNC_FROM onwards (the first real picking week) and for "pickOpen".
   Taking a slot is first come first served: read the slot with its ETag, check the rules, write with if-match. */
window.AMBER_SYNC = (() => {
  const HR = window.AMBER_HR, DB = ((window.AMBER_ADMIN || {}).FIREBASE_DB || "").replace(/\/+$/, "");
  const SYNC_FROM = "2026-12-21";
  const on = !!DB;
  const LG = window.AMBER_LOGIN, DBF = LG.db; // fetch with the sign-in pass
  const url = (p) => `${DB}/amber/${p}.json`;
  const enc = (k) => k.replace(/\|/g, "~"), dec = (k) => k.replace(/~/g, "|");
  const mine = (k) => k.split("|")[1] >= SYNC_FROM;
  let status = on ? "connecting" : "off", es = null;
  const fire = () => document.dispatchEvent(new CustomEvent("amber-sync", { detail: { status } }));
  const H = () => HR.H;
  // apply the whole server roster: server wins for synced weeks
  const applyAll = (data) => {
    const r = H().roster;
    Object.keys(r).forEach(k => { if (mine(k)) delete r[k]; });
    Object.entries(data || {}).forEach(([ek, v]) => { const k = dec(ek); if (mine(k)) r[k] = Array.isArray(v) ? v.filter(Boolean) : Object.values(v || {}).filter(Boolean); });
  };
  const applyPath = (path, data) => {
    const parts = path.split("/").filter(Boolean);
    if (!parts.length) return applyAll(data);
    const k = dec(parts[0]); if (!mine(k)) return;
    if (parts.length === 1) { if (data == null) delete H().roster[k]; else H().roster[k] = (Array.isArray(data) ? data : Object.values(data)).filter(Boolean); }
    else { HR.reload(); } // nested change: refetch below
  };
  const refetch = async () => { const r = await DBF(url("roster")); if (r.ok) { applyAll(await r.json()); HR.save(); fire(); } };
  const start = () => {
    if (!on || es) return;
    try {
      es = window.AMBER_LIVE.stream("roster");
      const handle = (ev) => { try { const { path, data } = JSON.parse(ev.data); if (ev.type === "put") applyPath(path, data); else Object.entries(data || {}).forEach(([p2, v]) => applyPath((path === "/" ? "" : path) + "/" + p2, v)); HR.save(); status = "live"; fire(); if (path.split("/").filter(Boolean).length > 1) refetch(); } catch {} };
      es.addEventListener("put", handle); es.addEventListener("patch", handle);
      es.addEventListener("open", () => { status = "live"; fire(); });
      es.addEventListener("error", () => { status = "connecting"; fire(); });
      const ps = window.AMBER_LIVE.stream("pickOpen");
      ps.addEventListener("put", (ev) => { try { const { data } = JSON.parse(ev.data); H().pickOpen = data == null ? !!H().pickOpen : !!data; HR.save(); fire(); } catch {} });
    } catch { status = "off"; }
  };
  // read one slot with its ETag
  const readSlot = async (k) => { const r = await DBF(url("roster/" + enc(k)), { headers: { "X-Firebase-ETag": "true" } }); const v = await r.json(); return { etag: r.headers.get("ETag"), ids: (Array.isArray(v) ? v : Object.values(v || {})).filter(Boolean) }; };
  const writeSlot = (k, ids, etag) => DBF(url("roster/" + enc(k)), { method: "PUT", headers: etag ? { "if-match": etag } : {}, body: JSON.stringify(ids.length ? ids : null) });
  // change a slot atomically: fn(ids) returns new ids or {err}
  const change = async (k, fn) => {
    if (!on || !mine(k)) { const res = fn((H().roster[k] || []).slice()); if (res.err) return res; H().roster[k] = res; HR.save(); return { ok: true }; }
    for (let i = 0; i < 5; i++) {
      const { etag, ids } = await readSlot(k);
      H().roster[k] = ids; // latest server state so the rule check sees it
      const res = fn(ids.slice()); if (res.err) { HR.save(); fire(); return res; }
      const w = await writeSlot(k, res, etag);
      if (w.ok) { H().roster[k] = res; HR.save(); fire(); return { ok: true }; }
      if (w.status !== 412) return { err: "net" };
    }
    return { err: "busy" };
  };
  const setSlot = (k, ids) => change(k, () => ids);
  // push many slots as they are now on this device (admin autofill / clear)
  const pushKeys = (keys) => Promise.all(keys.filter(k => on && mine(k) && (!LG.on || !LG.pass()?.br || k.startsWith(LG.pass().br + "|"))).map(k => writeSlot(k, H().roster[k] || [])));
  const setPickOpen = (v) => { H().pickOpen = !!v; HR.save(); if (on) DBF(url("pickOpen"), { method: "PUT", body: JSON.stringify(!!v) }); };
  if (on) start(); // the first message carries the whole roster
  return { on, change, setSlot, pushKeys, setPickOpen, get status() { return status; }, SYNC_FROM };
})();
