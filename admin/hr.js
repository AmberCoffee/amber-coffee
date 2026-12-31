/* Amber staff data + rules, shared by the admin (index.html) and the staff portal (staf.html).
   Staff are students: each has a class timetable, exam weeks and leave, and shifts must not clash with them.
   Staff lists are real for all three branches; what is shared between phones is listed further down. */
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

  // ---------- staff ----------
  // REAL lists from the owner, short names only: the site is public, so full names and phone numbers stay in the owner's sheet.
  // pos "br" = barista, senior/junior not given yet. role "sv" = supervisor / manager.
  const TEAM = {
    tp: [["Izzuddin", "mgr"], ["Arrez", "sr"], ["Nadh", "sr"], ["Dhiah", "sr"], ["Fi", "sr"], ["Kechik", "jr"], ["Aiman", "jr"], ["Nas", "jr"], ["Odah", "jr"], ["Aida", "jr"], ["Dayana", "jr"], ["Shafiqah", "jr"], ["Im", "jr"], ["Syahir", "jr"], ["Fais", "mgr"], ["Qilly", "mkt"], ["Izzati", "mkt"], ["Izzah", "rider"], ["Syazwan", "own"]],
    sa: ["Airil", "Fahmi", "Kpop", "Anis", "Mima", "Fauzan", "Irfan", "Aliyah", "Hasif", "Aisya", "Kuda", "Amru"].map(n => [n, "br"]),
    // owner 28 Dec: Amal is the supervisor and branch admin (listed as "Amaan" before; same person)
    pa: ["Amal", "Syawal", "Fatheeya", "Lukman", "Farzana", "Danial", "Syahmina", "Syazreen", "Hakimi", "Haikal", "Ain"].map(n => [n, "br"])
  };
  const SV = ["sa-airil", "pa-amal"]; // supervisors who also work shifts (managers are "sv" too)
  const newStaff = () => Object.entries(TEAM).flatMap(([br, l]) => l.map(([name, pos]) => { const id = br + "-" + name.toLowerCase(); return { id, name, br, role: pos === "mgr" || SV.includes(id) ? "sv" : "st", pos, real: true, phone: "", rate: RATE }; }));
  const fresh = () => { const staff = newStaff(), none = () => Object.fromEntries(staff.map(x => [x.id, []])); return { staff, tt: none(), exam: none(), leave: [], roster: {}, swaps: [], att: {}, v: 5, pickOpen: true }; };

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
  if (!H || H.v !== 5) { H = fresh(); }
  // owner 21 Dec: pay rate now RM6.50; move everyone still on the old RM9 default (once)
  if (!H.rate65) { H.staff.forEach(x => { if (x.rate === 9) x.rate = RATE; }); H.rate65 = 1; try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} }
  // a phone that already has a store: drop the made-up Puncak Alam staff (and the old "Amaan" entry, who is Amal) and everything of theirs, add real staff that are missing, set supervisors
  {
    const gone = new Set(H.staff.filter(x => !x.real || x.id === "pa-amaan").map(x => x.id));
    if (gone.size) {
      H.staff = H.staff.filter(x => !gone.has(x.id));
      gone.forEach(id => { delete H.tt[id]; delete H.exam[id]; });
      H.leave = H.leave.filter(l => !gone.has(l.sid)); H.swaps = H.swaps.filter(w => !gone.has(w.from) && !gone.has(w.to));
      Object.keys(H.roster).forEach(k => { H.roster[k] = H.roster[k].filter(id => !gone.has(id)); });
      Object.values(H.att).forEach(o => gone.forEach(id => delete o[id]));
    }
    newStaff().forEach(n => { const c = H.staff.find(x => x.id === n.id); if (!c) { H.staff.push(n); H.tt[n.id] = []; H.exam[n.id] = []; } else if (SV.includes(n.id)) c.role = "sv"; });
  }
  // 4-digit PIN per staff (owner 18 Dec): pins.js holds only SHA-256 hashes (the site is public); the owner has the list
  const PINS = window.AMBER_PINS || {};
  // PIN changes by the boss (owner 21 Dec) live in Firebase /amber/pins/<id> as the same kind of hash; they win over pins.js
  const PDB = ((window.AMBER_ADMIN || {}).FIREBASE_DB || "").replace(/\/+$/, "");
  let PINX = {}; try { PINX = JSON.parse(localStorage.getItem("amber-pinx") || "{}") || {}; } catch {}
  const LG = window.AMBER_LOGIN; // new sign-in: PINs live on the server only and pins.js is ignored
  const pullPins = async () => { await LG.first; if (LG.on || !PDB) return; try { const r = await fetch(`${PDB}/amber/pins.json`, { cache: "no-store" }); if (!r.ok) return; PINX = (await r.json()) || {}; localStorage.setItem("amber-pinx", JSON.stringify(PINX)); } catch {} };
  pullPins();
  const pinOf = (id) => PINX[id] || PINS[id];
  const pinHash = async (id, p) => { const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`amber-pin|${id}|${p}`)); return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""); };
  const hasPin = (id) => LG.on ? LG.who.includes(id) : !!pinOf(id);
  const checkPin = async (id, p) => { await Promise.race([pullPins(), new Promise(r => setTimeout(r, 2500))]); const h = pinOf(id); if (!h) return !String(id).startsWith("__"); return (await pinHash(id, p)) === h; };
  // boss only (Admin > Senarai staf > PIN): returns true when saved for every device
  const setPin = async (id, p) => { if (LG.on) { const s = H.staff.find(x => x.id === id), j = await LG.setPin(id, p, s && s.role); return j.ok || j.error; }
    const h = await pinHash(id, p); PINX[id] = h; try { localStorage.setItem("amber-pinx", JSON.stringify(PINX)); } catch {}
    if (!PDB) return false; try { const r = await fetch(`${PDB}/amber/pins/${id}.json`, { method: "PUT", body: JSON.stringify(h) }); return r.ok; } catch { return false; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} };
  save();
  const reset = () => { H = fresh(); save(); return H; };
  // another tab / the picker changed the store: read it again (live view)
  const reload = () => { try { const n = JSON.parse(localStorage.getItem(KEY) || "null"); if (n && n.v === 5) H = n; } catch {} return H; };

  // shared between phones (26 Dec): swap requests and check-in/out. Class times, exam weeks and leave / MC stay on the phone
  // (private, and everyone signed in can read this database); leave goes to the supervisor by WhatsApp.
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
