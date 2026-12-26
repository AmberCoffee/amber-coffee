/* Amber staff data + rules, shared by the admin (index.html) and the staff portal (staf.html).
   Staff are students: each has a class timetable, exam weeks and leave, and shifts must not clash with them.
   SAMPLE data until the real staff list comes in; everything is kept in localStorage until the Odoo worker is live. */
window.AMBER_HR = (() => {
  const D = window.AMBER_DATA;
  const KEY = "amber-hr-v1";
  const NEED = 2; // default staff per shift
  // staff per shift per branch [weekday, Sat/Sun] (owner 18 Dec): Shah Alam 2 everywhere; Tapah keeps its sheet
  // (evening 2, Sat/Sun 3; night 3 every day); Puncak Alam set up the same as Tapah
  const NEEDS = { sa: { P: [2, 2], M: [2, 2] }, tp: { P: [2, 3], M: [3, 3] }, pa: { P: [2, 3], M: [3, 3] } };
  const isWE = (d) => d.getUTCDay() === 0 || d.getUTCDay() === 6;
  const need = (br, d, sid) => (NEEDS[br]?.[sid] || [NEED, NEED])[isWE(d) ? 1 : 0];
  const needK = (k) => { const [br, ds, sid] = k.split("|"); return need(br, fromIso(ds), sid); };
  const MAXW = 4; // owner's sheet: maximum 4 shifts per week, no full day (both shifts on one day)
  const POS = { own: ["Owner cawangan", "Branch owner"], br: ["Barista", "Barista"], mgr: ["Manager", "Manager"], sr: ["Senior Barista", "Senior Barista"], jr: ["Junior Barista", "Junior Barista"], mkt: ["Marketing", "Marketing"], rider: ["Rider", "Rider"] };
  const BUFFER = 0.5; // hours between class and shift (walk to the kiosk)
  const SLOTS = [{ id: "P", name: "Petang", en: "Evening", from: 17 }, { id: "M", name: "Malam", en: "Night", from: 20 }];
  const slotEnd = (sid, d) => { const we = d.getUTCDay() === 0 || d.getUTCDay() === 6; return sid === "P" ? 20 : we ? 24 : 23; };
  const DAYS = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"], DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAYS_S = ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"];

  // ---------- dates (Malaysia time, as UTC dates) ----------
  const today = () => { const n = D.myNow(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())); };
  const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
  const isoM = new Map(); // toISOString is slow and the roster asks for the same days thousands of times
  const iso = (d) => { const t = d.getTime(); let v = isoM.get(t); if (!v) { if (isoM.size > 2000) isoM.clear(); isoM.set(t, v = d.toISOString().slice(0, 10)); } return v; };
  const fromIso = (s) => new Date(s + "T00:00:00Z");
  const weekStart = (d) => addDays(d, -((d.getUTCDay() + 6) % 7)); // Monday
  const weekDays = (ws) => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(ws, i));
  const hhmm = (h, en) => { const H = Math.floor(h), M = Math.round((h - H) * 60); const pm = H >= 12 && H < 24; const h12 = H % 12 || 12; return `${h12}${M ? ":" + String(M).padStart(2, "0") : ""}${en ? (pm ? "pm" : "am") : (H >= 24 ? "tgh mlm" : pm ? (H >= 19 ? "mlm" : "ptg") : "pg")}`; };
  const key = (br, d, sid) => `${br}|${iso(d)}|${sid}`;

  // ---------- sample ----------
  const sample = () => {
    const r = D.rng(D.hash("hr-sample"));
    // Shah Alam + Puncak Alam: SAMPLE (12-15 student staff per branch). "*" = supervisor, "^" = senior barista.
    // Tapah: REAL list from the owner (18 Dec), nicknames only (the site is public, so full names stay in the owner's sheet).
    const P = {
      pa: ["Amirul*", "Izzah^", "Farhan", "Danial^", "Aisyah", "Imran", "Syahirah^", "Khairul", "Dania", "Rayyan", "Hanis*", "Arif"]
    };
    const people = Object.entries(P).flatMap(([br, ns]) => ns.map(n => [n.replace(/[*^]/, ""), br, n.endsWith("*") ? "sv" : "st", n.endsWith("*") || n.endsWith("^") ? "sr" : "jr", 0]));
    const TP = [["Izzuddin", "mgr"], ["Arrez", "sr"], ["Nadh", "sr"], ["Dhiah", "sr"], ["Fi", "sr"], ["Kechik", "jr"], ["Aiman", "jr"], ["Nas", "jr"], ["Odah", "jr"], ["Aida", "jr"], ["Dayana", "jr"], ["Shafiqah", "jr"], ["Im", "jr"], ["Syahir", "jr"], ["Fais", "mgr"], ["Qilly", "mkt"], ["Izzati", "mkt"], ["Izzah", "rider"]];
    TP.forEach(([n, p]) => people.push([n, "tp", p === "mgr" ? "sv" : "st", p, 1]));
    // Shah Alam: REAL list from the owner (18 Dec), nicknames only; senior/junior not given yet -> "br" (barista, level unknown)
    ["Airil", "Fahmi", "Kpop", "Anis", "Mima", "Fauzan", "Irfan", "Aliyah", "Hasif", "Aisya", "Kuda", "Amru"].forEach(n => people.push([n, "sa", n === "Airil" ? "sv" : "st", "br", 1]));
    const staff = people.map(([name, br, role, pos, real], i) => ({ id: real ? br + "-" + name.toLowerCase() : "s" + (i + 1), name, br, role, pos, real: !!real, phone: real ? "" : "01" + (2 + i % 8) + "-" + String(1000000 + Math.floor(r() * 8999999)).replace(/(\d{3})(\d{4})/, "$1 $2"), rate: RATE }));
    const tt = {}; // class timetable: [day 1..5, from, to, label]
    const CODES = ["CSC", "MAT", "ACC", "BEL", "CTU", "ECO", "MGT", "FIN", "LCC"];
    staff.forEach(s => {
      const blocks = []; if (s.real) { tt[s.id] = blocks; return; } // real staff fill in their own timetable
      [1, 2, 3, 4, 5].forEach(day => {
        const n = r() < 0.25 ? 0 : 1 + Math.floor(r() * 2);
        let h = 8 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) { const len = 2 + Math.floor(r() * 2); if (h + len > 19) break; blocks.push([day, h, h + len, CODES[Math.floor(r() * CODES.length)] + (100 + Math.floor(r() * 500))]); h += len + 1 + Math.floor(r() * 3); }
      });
      tt[s.id] = blocks;
    });
    // evening classes that clash with the 5pm shift, so the rule can be seen
    const id = (n) => staff.find(x => x.name === n && !x.real).id;
    tt[id("Farhan")].push([2, 16, 18, "CTU552"]); tt[id("Aisyah")].push([4, 17, 19, "ECO415"]); tt[id("Izzah")].push([1, 16, 18, "MAT183"]);
    const ws = weekStart(today());
    // exam weeks: most students sit finals in the same 2 weeks, so those weeks go short
    const exam = {}; staff.forEach(x => { const q = r(); if (x.real) { exam[x.id] = []; return; } exam[x.id] = q < 0.45 ? [iso(addDays(ws, 28)), iso(addDays(ws, 35))] : q < 0.7 ? [iso(addDays(ws, 35))] : q < 0.8 ? [iso(addDays(ws, 28))] : []; });
    const leave = [
      { id: "l1", sid: id("Imran"), kind: "mc", from: iso(addDays(today(), -1)), to: iso(addDays(today(), -1)), note: "Demam", st: "baru", t: Date.now() - 20 * 3600e3, photo: true },
      { id: "l2", sid: id("Izzah"), kind: "cuti", from: iso(addDays(today(), 5)), to: iso(addDays(today(), 6)), note: "Balik kampung", st: "lulus", t: Date.now() - 50 * 3600e3 },
      { id: "l3", sid: id("Khairul"), kind: "tuntutan", amt: 12.5, note: "Beli ais 2 beg", st: "baru", t: Date.now() - 4 * 3600e3, photo: true },
      { id: "l5", sid: id("Dania"), kind: "mc", from: iso(today()), to: iso(today()), note: "Sakit perut", st: "baru", t: Date.now() - 1 * 3600e3, photo: true },
      { id: "l6", sid: id("Rayyan"), kind: "tuntutan", amt: 8.4, note: "Gas tong kecil", st: "lulus", t: Date.now() - 30 * 3600e3, photo: true },
      { id: "l4", sid: id("Danial"), kind: "cuti", from: iso(addDays(today(), 9)), to: iso(addDays(today(), 9)), note: "Majlis keluarga", st: "baru", t: Date.now() - 2 * 3600e3 }
    ];
    const H = { staff, tt, exam, leave, roster: {}, swaps: [], att: {}, v: 5, pickOpen: true };
    // last week and this week arranged by the rules; next week stays EMPTY: staff pick first come first served on Sat/Sun (owner 18 Dec)
    [-7, 0].forEach(o => autoFill(H, addDays(ws, o), true));
    // a swap request waiting for the supervisor
    const fri = addDays(ws, 4), sk = key("pa", fri, "M");
    if (H.roster[sk]?.length) { const fromS = H.roster[sk][0]; const to = staff.find(s => s.br === "pa" && isBarista(s) && !H.roster[sk].includes(s.id) && avail(H, s, fri, "M").ok); if (to) H.swaps.push({ id: "w1", k: sk, from: fromS, to: to.id, st: "setuju", t: Date.now() - 3 * 3600e3, note: "Ada kuiz petang Jumaat" }); }
    // attendance for days already past
    const now = D.myNow(), nowH = now.getUTCHours() + now.getUTCMinutes() / 60;
    Object.entries(H.roster).forEach(([k, ids]) => {
      const [br, ds, sid] = k.split("|"), d = fromIso(ds);
      if (d > today() || (iso(d) === iso(today()) && nowH < SLOTS.find(x => x.id === sid).from)) return;
      ids.forEach(id => {
        if (staff.find(x => x.id === id)?.real) return; // no made-up attendance for real staff
        const rr = D.rng(D.hash(k + id))();
        if (rr < 0.04) return; // no-show
        const late = rr < 0.2 ? 5 + Math.round(rr * 100) : -Math.round(rr * 12);
        const start = SLOTS.find(x => x.id === sid).from;
        (H.att[k] ||= {})[id] = { in: start + late / 60, out: slotEnd(sid, d) + (rr * 10) / 60 };
      });
    });
    return H;
  };

  // ---------- rules ----------
  const overlap = (a1, a2, b1, b2) => a1 < b2 && b1 < a2;
  const onLeave = (H, s, d) => H.leave.find(l => l.sid === s.id && (l.kind === "cuti" || l.kind === "mc") && l.st !== "tolak" && iso(d) >= l.from && iso(d) <= l.to);
  const inExam = (H, s, d) => (H.exam[s.id] || []).includes(iso(weekStart(d)));
  const clash = (H, s, d, sid) => { const from = SLOTS.find(x => x.id === sid).from, to = slotEnd(sid, d), wd = d.getUTCDay(); return (H.tt[s.id] || []).find(b => b[0] === wd && overlap(b[1], b[2] + BUFFER, from, to)); };
  const avail = (H, s, d, sid) => {
    const l = onLeave(H, s, d); if (l) return { ok: false, why: l.kind === "mc" ? "mc" : "cuti" };
    const c = clash(H, s, d, sid); if (c) return { ok: false, why: "kelas", c };
    if (inExam(H, s, d)) return { ok: false, why: "exam" };
    return { ok: true };
  };
  const isBarista = (s) => s && (s.pos === "sr" || s.pos === "jr" || s.pos === "br");
  const hasSeniors = (H, br) => H.staff.some(x => x.br === br && x.pos === "sr");
  const shiftsOf = (H, id, ws) => { const br = staffBr(H, id); return weekDays(ws).reduce((a, d) => a + SLOTS.filter(sl => (H.roster[key(br, d, sl.id)] || []).includes(id)).length, 0); };
  // full rule check for putting s on a shift: barista only, class/exam/leave, no full day, max per week, one senior per shift
  const canTake = (H, s, d, sid) => {
    if (!isBarista(s)) return { ok: false, why: "bukan" };
    const a = avail(H, s, d, sid); if (!a.ok) return a;
    const cur = H.roster[key(s.br, d, sid)] || [];
    if (cur.includes(s.id)) return { ok: true, on: true };
    const n = need(s.br, d, sid); if (cur.length >= n) return { ok: false, why: "penuh" };
    if ((H.roster[key(s.br, d, sid === "P" ? "M" : "P")] || []).includes(s.id)) return { ok: false, why: "fullday" };
    if (shiftsOf(H, s.id, weekStart(d)) >= MAXW) return { ok: false, why: "maks" };
    if (s.pos !== "sr" && hasSeniors(H, s.br) && cur.length === n - 1 && !cur.some(id => H.staff.find(x => x.id === id)?.pos === "sr")) return { ok: false, why: "senior" };
    return { ok: true };
  };
  const hoursOf = (H, sid, ws) => weekDays(ws).reduce((a, d) => a + SLOTS.reduce((b, sl) => b + (Object.keys(H.roster).some(k => k === key(staffBr(H, sid), d, sl.id) && H.roster[k].includes(sid)) ? slotEnd(sl.id, d) - sl.from : 0), 0), 0);
  const staffBr = (H, id) => H.staff.find(s => s.id === id)?.br;
  // arrange a week: hardest slots first, a senior first in every shift, then whoever has the fewest shifts
  function autoFill(H, ws, fresh) {
    let added = 0;
    D.BRANCHES.forEach(b => {
      const team = H.staff.filter(s => s.br === b.id && isBarista(s));
      const slots = weekDays(ws).flatMap(d => SLOTS.map(sl => ({ d, sid: sl.id, k: key(b.id, d, sl.id) })));
      if (fresh) slots.forEach(x => { H.roster[x.k] = []; });
      slots.forEach(x => { H.roster[x.k] ||= []; });
      const free = (x) => team.filter(s => canTake(H, s, x.d, x.sid).ok && !H.roster[x.k].includes(s.id)).length;
      for (let round = 0; round < 3; round++) {
        slots.filter(x => H.roster[x.k].length <= round).sort((a, c) => free(a) - free(c)).forEach(x => {
          const cur = H.roster[x.k]; if (cur.length >= needK(x.k)) return;
          const needSr = hasSeniors(H, b.id) && !cur.some(id => H.staff.find(z => z.id === id)?.pos === "sr");
          const pool = team.filter(s => !cur.includes(s.id) && canTake(H, s, x.d, x.sid).ok)
            .sort((a, c) => (needSr ? (c.pos === "sr") - (a.pos === "sr") : (a.pos === "sr") - (c.pos === "sr")) || shiftsOf(H, a.id, ws) - shiftsOf(H, c.id, ws) || D.hash(x.k + a.id) % 7 - D.hash(x.k + c.id) % 7);
          if (pool.length) { cur.push(pool[0].id); added++; }
        });
      }
    });
    return added;
  }
  const lateMin = (H, k, id) => { const a = H.att[k]?.[id]; if (!a) return null; const from = SLOTS.find(x => x.id === k.split("|")[2]).from; return Math.round((a.in - from) * 60); };
  const GO = "2026-12-21"; // first week real staff check in with the QR
  const ATT_STATE = (H, k, id) => {
    const a = H.att[k]?.[id], [, ds, sid] = k.split("|"), d = fromIso(ds), now = D.myNow(), nowH = now.getUTCHours() + now.getUTCMinutes() / 60;
    const from = SLOTS.find(x => x.id === sid).from;
    if (a) { const m = lateMin(H, k, id); return m > 5 ? { s: "lewat", m } : { s: "ok", m }; }
    if (ds < GO && H.staff.find(x => x.id === id)?.real) return { s: "" }; // before check-in went live: no record, not a no-show
    if (d < today() || (iso(d) === iso(today()) && nowH > from + 0.5)) return { s: "tiada" };
    if (iso(d) === iso(today()) && nowH >= from - 0.5) return { s: "tunggu" };
    return { s: "akan" };
  };
  // daily counter code (staff must scan the QR at the kiosk). The worker will check it on the server later.
  const dayCode = (br, d = today()) => (D.hash("amber-ci-" + br + iso(d)) % 1e6).toString(36).toUpperCase();

  // default hourly rate (owner 21 Dec: RM6.50, was RM9)
  const RATE = 6.5;
  // ---------- store ----------
  let H;
  try { H = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { H = null; }
  if (!H || H.v !== 5) { H = sample(); }
  // owner 21 Dec: pay rate now RM6.50; move everyone still on the old RM9 default (once)
  if (!H.rate65) { H.staff.forEach(x => { if (x.rate === 9) x.rate = RATE; }); H.rate65 = 1; try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} }
  // real staff added after the store was made: add them without wiping the store
  // owner 19 Dec: Airil is the Shah Alam supervisor (pos stays "br" so the senior rule stays off for Shah Alam)
  { const a = H.staff.find(x => x.id === "sa-airil"); if (a && a.role !== "sv") { a.role = "sv"; try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} } }
  // owner 21 Dec: branch admins = Syazwan (Tapah owner), Airil (Shah Alam supervisor), Amaan (Puncak Alam); owners are not rostered
  [["Amru", "sa", "br"], ["Syazwan", "tp", "own"], ["Amaan", "pa", "own"]].forEach(([n, br, pos]) => { const id = br + "-" + n.toLowerCase(); if (!H.staff.some(x => x.id === id)) { H.staff.push({ id, name: n, br, role: "st", pos, real: true, phone: "", rate: RATE }); H.tt[id] = []; H.exam[id] = []; } });
  // 4-digit PIN per staff (owner 18 Dec): pins.js holds only SHA-256 hashes (the site is public); the owner has the list
  const PINS = window.AMBER_PINS || {};
  // PIN changes by the boss (owner 21 Dec) live in Firebase /amber/pins/<id> as the same kind of hash; they win over pins.js
  const PDB = ((window.AMBER_ADMIN || {}).FIREBASE_DB || "").replace(/\/+$/, "");
  let PINX = {}; try { PINX = JSON.parse(localStorage.getItem("amber-pinx") || "{}") || {}; } catch {}
  const pullPins = async () => { if (!PDB) return; try { const r = await fetch(`${PDB}/amber/pins.json`, { cache: "no-store" }); if (!r.ok) return; PINX = (await r.json()) || {}; localStorage.setItem("amber-pinx", JSON.stringify(PINX)); } catch {} };
  pullPins();
  const pinOf = (id) => PINX[id] || PINS[id];
  const pinHash = async (id, p) => { const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`amber-pin|${id}|${p}`)); return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""); };
  const hasPin = (id) => !!pinOf(id);
  const checkPin = async (id, p) => { await Promise.race([pullPins(), new Promise(r => setTimeout(r, 2500))]); const h = pinOf(id); if (!h) return !String(id).startsWith("__"); return (await pinHash(id, p)) === h; };
  // boss only (Admin > Senarai staf > PIN): returns true when saved for every device
  const setPin = async (id, p) => { const h = await pinHash(id, p); PINX[id] = h; try { localStorage.setItem("amber-pinx", JSON.stringify(PINX)); } catch {}
    if (!PDB) return false; try { const r = await fetch(`${PDB}/amber/pins/${id}.json`, { method: "PUT", body: JSON.stringify(h) }); return r.ok; } catch { return false; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} };
  save();
  const reset = () => { H = sample(); save(); return H; };
  // another tab / the picker changed the store: read it again (live view)
  const reload = () => { try { const n = JSON.parse(localStorage.getItem(KEY) || "null"); if (n && n.v === 5) H = n; } catch {} return H; };

  // shared between phones (26 Dec): swap requests and check-in/out. Class times, exam weeks and leave / MC stay on the phone, because
  // the database has no login yet; leave goes to the supervisor by WhatsApp.
  const LV = window.AMBER_LIVE, ek = (k) => k.replace(/\|/g, "~"), dk = (k) => k.replace(/~/g, "|");
  if (LV && LV.on) {
    if (!H.clean1) { H.swaps = H.swaps.filter(w => w.id !== "w1"); H.leave = H.leave.filter(l => !/^l\d$/.test(l.id)); H.clean1 = 1; save(); } // made-up requests from the demo
    LV.tree("hr", (t) => {
      H.swaps = Object.values(t.swaps || {}).filter(w => w && w.id && w.k);
      Object.entries(t.att || {}).forEach(([k, o]) => { const a = (H.att[dk(k)] ||= {}); Object.entries(o || {}).forEach(([id, v]) => { a[id] = v; }); });
      save(); document.dispatchEvent(new CustomEvent("amber-sync", { detail: { status: "live" } }));
    });
  }
  const shareSwap = (w) => LV && LV.put(`hr/swaps/${w.id}`, w);
  const shareAtt = (k, id) => LV && LV.put(`hr/att/${ek(k)}/${id}`, (H.att[k] || {})[id] || null);

  // picking window: every Saturday and Sunday for next week (first come first served); the boss can open it early
  const pickWindow = () => { const t = today(); return isWE(t) || !!H.pickOpen; };
  const pickWeek = () => addDays(weekStart(today()), 7);
  return { get H() { return H; }, shareSwap, shareAtt, save, reset, reload, hasPin, checkPin, setPin, pullPins, KEY, NEED, need, needK, pickWindow, pickWeek, MAXW, POS, isBarista, canTake: (s, d, sid) => canTake(H, s, d, sid), shiftsOf: (id, ws) => shiftsOf(H, id, ws), SLOTS, slotEnd, DAYS, DAYS_EN, DAYS_S, today, addDays, iso, fromIso, weekStart, weekDays, hhmm, key, avail, clash, inExam, onLeave, autoFill: (ws) => autoFill(H, ws), hoursOf: (id, ws) => hoursOf(H, id, ws), lateMin: (k, id) => lateMin(H, k, id), att: (k, id) => ATT_STATE(H, k, id), dayCode };
})();
