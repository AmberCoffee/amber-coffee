/* Amber staff data + rules, shared by the admin (index.html) and the staff portal (staf.html).
   Staff are students: each has a class timetable, exam weeks and leave, and shifts must not clash with them.
   SAMPLE data until the real staff list comes in; everything is kept in localStorage until the Odoo worker is live. */
window.AMBER_HR = (() => {
  const D = window.AMBER_DATA;
  const KEY = "amber-hr-v1";
  const NEED = 2; // staff per shift
  const BUFFER = 0.5; // hours between class and shift (walk to the kiosk)
  const SLOTS = [{ id: "P", name: "Petang", en: "Evening", from: 17 }, { id: "M", name: "Malam", en: "Night", from: 20 }];
  const slotEnd = (sid, d) => { const we = d.getUTCDay() === 0 || d.getUTCDay() === 6; return sid === "P" ? 20 : we ? 24 : 23; };
  const DAYS = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"], DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAYS_S = ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"];

  // ---------- dates (Malaysia time, as UTC dates) ----------
  const today = () => { const n = D.myNow(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())); };
  const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
  const iso = (d) => d.toISOString().slice(0, 10);
  const fromIso = (s) => new Date(s + "T00:00:00Z");
  const weekStart = (d) => addDays(d, -((d.getUTCDay() + 6) % 7)); // Monday
  const weekDays = (ws) => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(ws, i));
  const hhmm = (h, en) => { const H = Math.floor(h), M = Math.round((h - H) * 60); const pm = H >= 12 && H < 24; const h12 = H % 12 || 12; return `${h12}${M ? ":" + String(M).padStart(2, "0") : ""}${en ? (pm ? "pm" : "am") : (H >= 24 ? "tgh mlm" : pm ? (H >= 19 ? "mlm" : "ptg") : "pg")}`; };
  const key = (br, d, sid) => `${br}|${iso(d)}|${sid}`;

  // ---------- sample ----------
  const sample = () => {
    const r = D.rng(D.hash("hr-sample"));
    // SAMPLE: 12-15 student staff per branch (owner, 18 Dec), 1-2 supervisors each
    const P = {
      sa: ["Amaan*", "Aiman", "Nadia", "Hana", "Irfan", "Sofea", "Luqman", "Balqis", "Hakim", "Amirah", "Danish", "Farah*", "Zikri"],
      tp: ["Syazwan*", "Hafiz", "Aqilah", "Haziq", "Nurul", "Syafiq", "Alya", "Iman", "Faris", "Qistina", "Adam", "Batrisya", "Harith", "Mira"],
      pa: ["Amirul*", "Izzah", "Farhan", "Danial", "Aisyah", "Imran", "Syahirah", "Khairul", "Dania", "Rayyan", "Hanis*", "Arif"]
    };
    const people = Object.entries(P).flatMap(([br, ns]) => ns.map(n => [n.replace("*", ""), br, n.endsWith("*") ? "sv" : ""]));
    const staff = people.map(([name, br, role], i) => ({ id: "s" + (i + 1), name, br, role: role || "st", phone: "01" + (2 + i % 8) + "-" + String(1000000 + Math.floor(r() * 8999999)).replace(/(\d{3})(\d{4})/, "$1 $2"), rate: 9 }));
    const tt = {}; // class timetable: [day 1..5, from, to, label]
    const CODES = ["CSC", "MAT", "ACC", "BEL", "CTU", "ECO", "MGT", "FIN", "LCC"];
    staff.forEach(s => {
      const blocks = [];
      [1, 2, 3, 4, 5].forEach(day => {
        const n = r() < 0.25 ? 0 : 1 + Math.floor(r() * 2);
        let h = 8 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) { const len = 2 + Math.floor(r() * 2); if (h + len > 19) break; blocks.push([day, h, h + len, CODES[Math.floor(r() * CODES.length)] + (100 + Math.floor(r() * 500))]); h += len + 1 + Math.floor(r() * 3); }
      });
      tt[s.id] = blocks;
    });
    // evening classes that clash with the 5pm shift, so the rule can be seen
    const id = (n) => staff.find(x => x.name === n).id;
    tt[id("Aiman")].push([2, 16, 18, "CTU552"]); tt[id("Hafiz")].push([4, 17, 19, "ECO415"]); tt[id("Izzah")].push([1, 16, 18, "MAT183"]); tt[id("Nadia")].push([3, 16, 17.5, "BEL311"]);
    const ws = weekStart(today());
    // exam weeks: most students sit finals in the same 2 weeks, so those weeks go short
    const exam = {}; staff.forEach(x => { const q = r(); exam[x.id] = q < 0.45 ? [iso(addDays(ws, 28)), iso(addDays(ws, 35))] : q < 0.7 ? [iso(addDays(ws, 35))] : q < 0.8 ? [iso(addDays(ws, 28))] : []; });
    const leave = [
      { id: "l1", sid: id("Hafiz"), kind: "mc", from: iso(addDays(today(), -1)), to: iso(addDays(today(), -1)), note: "Demam", st: "baru", t: Date.now() - 20 * 3600e3, photo: true },
      { id: "l2", sid: id("Izzah"), kind: "cuti", from: iso(addDays(today(), 5)), to: iso(addDays(today(), 6)), note: "Balik kampung", st: "lulus", t: Date.now() - 50 * 3600e3 },
      { id: "l3", sid: id("Aiman"), kind: "tuntutan", amt: 12.5, note: "Beli ais 2 beg", st: "baru", t: Date.now() - 4 * 3600e3, photo: true },
      { id: "l5", sid: id("Mira"), kind: "mc", from: iso(today()), to: iso(today()), note: "Sakit perut", st: "baru", t: Date.now() - 1 * 3600e3, photo: true },
      { id: "l6", sid: id("Rayyan"), kind: "tuntutan", amt: 8.4, note: "Gas tong kecil", st: "lulus", t: Date.now() - 30 * 3600e3, photo: true },
      { id: "l4", sid: id("Danial"), kind: "cuti", from: iso(addDays(today(), 9)), to: iso(addDays(today(), 9)), note: "Majlis keluarga", st: "baru", t: Date.now() - 2 * 3600e3 }
    ];
    const H = { staff, tt, exam, leave, roster: {}, swaps: [], att: {}, v: 2 };
    // roster for last week, this week and next week
    [-7, 0, 7].forEach(o => autoFill(H, addDays(ws, o), true));
    // leave one slot short next week so the warning shows
    const nk = key("tp", addDays(ws, 9), "M"); if (H.roster[nk]) H.roster[nk] = H.roster[nk].slice(0, 1);
    // a swap request waiting for the supervisor
    const fri = addDays(ws, 4), sk = key("sa", fri, "M");
    if (H.roster[sk]?.length) { const fromS = H.roster[sk][0]; const to = staff.find(s => s.br === "sa" && !H.roster[sk].includes(s.id) && avail(H, s, fri, "M").ok); if (to) H.swaps.push({ id: "w1", k: sk, from: fromS, to: to.id, st: "setuju", t: Date.now() - 3 * 3600e3, note: "Ada kuiz petang Jumaat" }); }
    // attendance for days already past
    const now = D.myNow(), nowH = now.getUTCHours() + now.getUTCMinutes() / 60;
    Object.entries(H.roster).forEach(([k, ids]) => {
      const [br, ds, sid] = k.split("|"), d = fromIso(ds);
      if (d > today() || (iso(d) === iso(today()) && nowH < SLOTS.find(x => x.id === sid).from)) return;
      ids.forEach(id => {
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
  const hoursOf = (H, sid, ws) => weekDays(ws).reduce((a, d) => a + SLOTS.reduce((b, sl) => b + (Object.keys(H.roster).some(k => k === key(staffBr(H, sid), d, sl.id) && H.roster[k].includes(sid)) ? slotEnd(sl.id, d) - sl.from : 0), 0), 0);
  const staffBr = (H, id) => H.staff.find(s => s.id === id)?.br;
  function autoFill(H, ws, fresh) {
    let added = 0;
    D.BRANCHES.forEach(b => weekDays(ws).forEach(d => SLOTS.forEach(sl => {
      const k = key(b.id, d, sl.id), cur = H.roster[k] ||= [];
      if (fresh) cur.length = 0;
      const pool = H.staff.filter(s => s.br === b.id && !cur.includes(s.id) && avail(H, s, d, sl.id).ok && !(H.roster[key(b.id, d, sl.id === "P" ? "M" : "P")] || []).includes(s.id))
        .sort((a, c) => hoursOf(H, a.id, ws) - hoursOf(H, c.id, ws) || D.hash(k + a.id) % 7 - D.hash(k + c.id) % 7);
      while (cur.length < NEED && pool.length) { cur.push(pool.shift().id); added++; }
    })));
    return added;
  }
  const lateMin = (H, k, id) => { const a = H.att[k]?.[id]; if (!a) return null; const from = SLOTS.find(x => x.id === k.split("|")[2]).from; return Math.round((a.in - from) * 60); };
  const ATT_STATE = (H, k, id) => {
    const a = H.att[k]?.[id], [, ds, sid] = k.split("|"), d = fromIso(ds), now = D.myNow(), nowH = now.getUTCHours() + now.getUTCMinutes() / 60;
    const from = SLOTS.find(x => x.id === sid).from;
    if (a) { const m = lateMin(H, k, id); return m > 5 ? { s: "lewat", m } : { s: "ok", m }; }
    if (d < today() || (iso(d) === iso(today()) && nowH > from + 0.5)) return { s: "tiada" };
    if (iso(d) === iso(today()) && nowH >= from - 0.5) return { s: "tunggu" };
    return { s: "akan" };
  };
  // daily counter code (staff must scan the QR at the kiosk). The worker will check it on the server later.
  const dayCode = (br, d = today()) => (D.hash("amber-ci-" + br + iso(d)) % 1e6).toString(36).toUpperCase();

  // ---------- store ----------
  let H;
  try { H = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { H = null; }
  if (!H || H.v !== 2) { H = sample(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} };
  save();
  const reset = () => { H = sample(); save(); return H; };

  return { get H() { return H; }, save, reset, NEED, SLOTS, slotEnd, DAYS, DAYS_EN, DAYS_S, today, addDays, iso, fromIso, weekStart, weekDays, hhmm, key, avail, clash, inExam, onLeave, autoFill: (ws) => autoFill(H, ws), hoursOf: (id, ws) => hoursOf(H, id, ws), lateMin: (k, id) => lateMin(H, k, id), att: (k, id) => ATT_STATE(H, k, id), dayCode };
})();
