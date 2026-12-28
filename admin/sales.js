/* Real POS sales for Amber Admin, read from the Odoo worker (odoo-worker/worker.js, BAHAGIAN 13).
   The worker answers only with a sales code: the boss code (Cloudflare secret SALES_KEY) sees every branch,
   a branch code (made by the worker from the boss code) sees that branch only.
   The code is typed or made once per person per device and kept in localStorage. It is never in this public repo.
   There are no made-up numbers here: without a working code the screens show how to connect instead. */
(() => {
  const API = ((window.AMBER_ADMIN || {}).WORKER || "").replace(/\/+$/, "");
  const LS = localStorage, me = () => window.AMBER_AUTH.user() || {};
  const slot = () => `amber-sales-code:${me().id || ""}`;
  const code = () => { try { return LS.getItem(slot()) || ""; } catch { return ""; } };
  const setCode = (c) => { try { c ? LS.setItem(slot(), c) : LS.removeItem(slot()); } catch {} X.data = null; X.codes = null; X.err = ""; sold.clear(); };
  // 32 random letters and digits, without look-alikes (0/O, 1/l)
  const make = () => { const abc = "abcdefghjkmnpqrstuvwxyz23456789"; let out = ""; while (out.length < 32) for (const b of crypto.getRandomValues(new Uint8Array(48))) if (b < 248 && out.length < 32) out += abc[b % 31]; return "amber-" + out; };

  // err: "" | none (no code yet) | code (wrong code) | no_key (SALES_KEY not set) | slow | net (unreachable, or the old worker.js) | odoo
  const X = { data: null, err: "", busy: false, codes: null };
  const get = async (path) => {
    const c = code(); if (!c) throw new Error("none");
    let r; try { r = await fetch(API + path, { headers: { Authorization: "Bearer " + c }, cache: "no-store" }); } catch { throw new Error("net"); }
    const j = await r.json().catch(() => null);
    if (r.ok && j && j.ok) return j;
    throw new Error(r.status === 401 || r.status === 403 ? "code" : r.status === 404 ? "net" : j && ["no_key", "slow"].includes(j.error) ? j.error : "odoo");
  };
  const kind = (e) => ["none", "code", "no_key", "slow", "net"].includes(e.message) ? e.message : "odoo";

  let run = 0;
  const load = async () => {
    const my = ++run; X.busy = true;
    try { const d = await get("/admin/sales"); if (my !== run) return;
      // a code for another branch, or a branch code on the boss account, would show wrong zeros
      const u = me(); if (d.scope !== "all" && d.scope !== u.br) throw new Error("code");
      X.data = d; X.err = "";
      if (d.scope === "all" && !X.codes) get("/admin/codes").then(j => { X.codes = j.codes; }).catch(() => {}); }
    catch (e) { if (my !== run) return; X.err = kind(e); if (["none", "code", "no_key"].includes(X.err)) X.data = null; }
    finally { if (my === run) X.busy = false; }
  };

  // cups and RM per drink for periods (UTC ms). Answers are kept until the page closes.
  const sold = new Map(), key = (from, to) => `${from}-${to}`;
  let soldP = null;
  const soldOf = (from, to) => to > from ? sold.get(key(from, to)) || null : {};
  const loadSold = (ranges) => {
    const need = [...new Set(ranges.filter(([a, b]) => b > a && !sold.has(key(a, b))).map(([a, b]) => key(a, b)))];
    if (!need.length) return Promise.resolve(false);
    return (soldP ||= get("/admin/sold?r=" + need.join(",")).then(j => { need.forEach((k, i) => sold.set(k, j.list[i])); return true; }).finally(() => { soldP = null; }));
  };
  window.AMBER_SALES = { X, code, setCode, make, load, soldOf, loadSold, kind };
})();
