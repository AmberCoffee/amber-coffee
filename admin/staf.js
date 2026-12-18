/* Amber staff portal (phone). Shifts, QR check-in, class timetable, exam weeks, swap requests, leave/MC/claims.
   Uses the same store as the admin (hr.js). Until sign-in is ready (19 Dis) the staff member picks their own name. */
(() => {
  const D = window.AMBER_DATA, HR = window.AMBER_HR;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const en = () => window.AmberLang && window.AmberLang.lang === "en";
  const L = (bm, e) => en() ? e : bm;
  const tn = (bm, e) => `<span translate="no">${esc(L(bm, e))}</span>`;
  const BR = Object.fromEntries(D.BRANCHES.map(b => [b.id, b]));
  const P = { back: "M19 12H5M11 6l-6 6 6 6", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4", home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z", cal: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7", file: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6", check: "M5 12.5l4.5 4.5L19 7", x: "M6 6l12 12M18 6 6 18", plus: "M12 5v14M5 12h14", swap: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7", box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", bell: "M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", users: "M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", alert: "M12 3.5 2.5 20h19zM12 10v4M12 17h.01", cash: "M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", img: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5h.01", out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11", right: "M5 12h14M13 6l6 6-6 6", lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11", qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ""}"/></svg>`;
  const MON = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"], MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dS = (d) => `${d.getUTCDate()} ${(en() ? MON_EN : MON)[d.getUTCMonth()]}`;
  const dayL = (d) => `${(en() ? HR.DAYS_EN : HR.DAYS)[d.getUTCDay()]}, ${dS(d)}`;
  const nowH = () => { const n = D.myNow(); return n.getUTCHours() + n.getUTCMinutes() / 60; };
  const H = () => HR.H;
  const MEKEY = "amber-staf-me";
  if (localStorage.getItem("amber-staf-v") !== "2") { localStorage.removeItem(MEKEY); localStorage.setItem("amber-staf-v", "2"); }
  let me = localStorage.getItem(MEKEY) || "";
  const V = { tab: "home" };
  const params = new URLSearchParams(location.search), CI = params.get("ci"), CK = params.get("k");
  const logAdmin = (bm, enT) => { try { const k = "amber-admin-v1", S = JSON.parse(localStorage.getItem(k) || "null"); if (!S) return; (S.act ||= []).unshift({ t: Date.now(), who: who().name, bm, en: enT, k: "staf" }); localStorage.setItem(k, JSON.stringify(S)); } catch {} };
  const who = () => H().staff.find(s => s.id === me);
  const AVC = ["#D64614", "#68463E", "#0B8DB8", "#7F9A1F", "#B77905", "#8C4A9E", "#C2410C", "#2E8A4F"];
  const av = (s) => `<span class="sav" style="--c:${AVC[D.hash(s.name) % AVC.length]}">${esc(s.name[0])}</span>`;
  const slot = (sid) => HR.SLOTS.find(x => x.id === sid);
  const slotL = (sid, d) => `${L(slot(sid).name, slot(sid).en)} · ${HR.hhmm(slot(sid).from, en())}–${HR.hhmm(HR.slotEnd(sid, d), en())}`;
  const myShifts = (from, days) => { const s = who(), out = []; for (let i = 0; i < days; i++) { const d = HR.addDays(from, i); HR.SLOTS.forEach(sl => { const k = HR.key(s.br, d, sl.id); if ((H().roster[k] || []).includes(s.id)) out.push({ k, d, sid: sl.id }); }); } return out; };
  let tt; const toast = (m, i = "check") => { const t = $("#toast"); t.innerHTML = ic(i) + `<span translate="no">${esc(m)}</span>`; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); };
  const sheet = (html) => { $("#sheet").innerHTML = html; $("#scrim").classList.add("on"); $("#sheet").classList.add("on"); $("#sheet").setAttribute("aria-hidden", "false"); };
  const close = () => { $("#scrim").classList.remove("on"); $("#sheet").classList.remove("on"); $("#sheet").setAttribute("aria-hidden", "true"); };

  // ---------- pick who you are (until sign-in) ----------
  const BRKEY = "amber-staf-br";
  const vPick = () => {
    const pb = V.pb || localStorage.getItem(BRKEY) || "";
    if (!BR[pb]) return `<section class="pick-me fade"><img src="../img/logo-mark-o.png" alt="" class="pm-fox"><h1>Selamat datang</h1><p>Anda kerja di cawangan mana?</p>
      <div class="pb-list">${D.BRANCHES.map(b => { const n = H().staff.filter(x => x.br === b.id).length; return `<button class="pb" data-pb="${b.id}" style="--c:${b.color}"><span class="pb-ic">${esc(b.name.split(" ").map(w => w[0]).join(""))}</span><span class="pb-t"><b>${b.name}</b><small>${esc(b.full)}</small></span><span class="pb-n"><b class="num">${n}</b><small>staf</small></span>${ic("right")}</button>`; }).join("")}</div>
      <p class="sub" style="text-align:center;margin-top:18px">Nama staf ialah contoh sehingga senarai sebenar dimasukkan.</p></section>`;
    const q = (V.pq || "").trim().toLowerCase(), team = H().staff.filter(x => x.br === pb).sort((x, y) => x.name.localeCompare(y.name)), list = team.filter(x => !q || x.name.toLowerCase().includes(q));
    return `<section class="pick-me fade"><button class="pb-back" data-pb="">${ic("back")}<span>Tukar cawangan</span></button>
      <div class="pb-head" style="--c:${BR[pb].color}"><i class="dot" style="--c:${BR[pb].color}"></i><div><h1>${BR[pb].name}</h1><p>Tekan nama anda. Nanti anda log masuk dengan e-mel.</p></div></div>
      <label class="search pq">${ic("search")}<input id="pq" type="search" placeholder="Cari nama..." value="${esc(V.pq || "")}" autocomplete="off"></label>
      <div class="pm-grid">${list.map(x => `<button class="pm2" data-me="${x.id}">${av(x)}<b translate="no">${esc(x.name)}</b>${x.role === "sv" ? `<small class="svb">Supervisor</small>` : `<small>Staf</small>`}</button>`).join("") || `<p class="sub">Tiada nama "${esc(V.pq)}"</p>`}</div></section>`;
  };

  // ---------- check-in ----------
  const ciCard = () => {
    if (!CI || !BR[CI]) return "";
    const s = who(), valid = CK === HR.dayCode(CI), t = HR.today(), h = nowH();
    const mine = HR.SLOTS.map(sl => ({ sl, k: HR.key(CI, t, sl.id) })).filter(x => (H().roster[x.k] || []).includes(s.id));
    const cur = mine.find(x => h >= x.sl.from - 1 && h <= HR.slotEnd(x.sl.id, t) + 0.5), later = mine.find(x => h < x.sl.from - 1);
    if (!valid) return `<section class="ci bad">${ic("alert")}<div><b>Kod QR tak sah</b><small>Imbas QR hari ini di kaunter ${BR[CI].name}.</small></div></section>`;
    if (!cur && later) return `<section class="ci done" style="background:var(--paper2);color:var(--ink2)">${ic("clock")}<div><b>${tn(`Syif anda mula ${HR.hhmm(later.sl.from)}`, `Your shift starts at ${HR.hhmm(later.sl.from, 1)}`)}</b><small>Check-in dibuka 1 jam sebelum syif.</small></div></section>`;
    if (!cur) return `<section class="ci bad">${ic("alert")}<div><b>Tiada syif anda di ${BR[CI].name} sekarang</b><small>Semak tab Syif. Kalau ganti kawan, minta supervisor kemas kini jadual.</small></div></section>`;
    const a = H().att[cur.k]?.[s.id];
    if (a?.out) return `<section class="ci done">${ic("check")}<div><b>Syif selesai</b><small>${tn(`Masuk ${HR.hhmm(a.in)} · keluar ${HR.hhmm(a.out)}`, `In ${HR.hhmm(a.in, 1)} · out ${HR.hhmm(a.out, 1)}`)}</small></div></section>`;
    if (a) return `<section class="ci in"><div class="ci-t"><span class="live"></span><div><b>Anda sedang bekerja</b><small>${BR[CI].name} · ${tn(`masuk ${HR.hhmm(a.in)}`, `in at ${HR.hhmm(a.in, 1)}`)}</small></div></div><button class="btn sec lg" data-ci="out" data-k="${cur.k}">${ic("out")}Check-out</button></section>`;
    const late = Math.round((h - cur.sl.from) * 60);
    return `<section class="ci go"><div class="ci-t">${ic("pin")}<div><b>${BR[CI].name}</b><small>${tn(slotL(cur.sl.id, t), slotL(cur.sl.id, t))}</small></div></div>
      <button class="ci-btn" data-ci="in" data-k="${cur.k}"><span class="cio">${ic("check")}</span><b>Check-in sekarang</b><small>${late > 5 ? tn(`Lewat ${late} minit`, `${late} min late`) : late > 0 ? tn("Tepat masa", "On time") : tn(`${-late} minit sebelum syif`, `${-late} min before shift`)}</small></button></section>`;
  };

  // ---------- views ----------
  const vHome = () => {
    const s = who(), t = HR.today(), next = myShifts(t, 14).find(x => HR.iso(x.d) > HR.iso(t) || x.sid === "M" && nowH() < HR.slotEnd("M", x.d) || nowH() < HR.slotEnd(x.sid, x.d));
    const ws = HR.weekStart(t), hrs = HR.hoursOf(s.id, ws);
    const mates = next ? (H().roster[next.k] || []).filter(id => id !== s.id).map(id => H().staff.find(x => x.id === id)?.name).filter(Boolean) : [];
    const toMe = H().swaps.filter(w => w.to === s.id && w.st === "minta");
    let S = null; try { S = JSON.parse(localStorage.getItem("amber-admin-v1") || "null"); } catch {}
    const anns = (S?.ann || []).filter(a => a.br.includes(s.br) && (a.aud !== "sv" || s.role === "sv")).sort((a, b) => (b.pin - a.pin) || (b.t - a.t)).slice(0, 3);
    const examSoon = (H().exam[s.id] || []).length;
    return `${ciCard()}
      <section class="hi"><div>${av(s)}</div><div><small>${tn(dayL(t), dayL(t))}</small><h1>Hai, <span translate="no">${esc(s.name)}</span></h1></div><button class="btn ghost sm" data-switch>Tukar</button></section>
      ${next ? `<section class="nx"><small>Syif seterusnya</small><h2>${tn(HR.iso(next.d) === HR.iso(t) ? "Hari ini" : dayL(next.d), HR.iso(next.d) === HR.iso(t) ? "Today" : dayL(next.d))}</h2><p>${tn(slotL(next.sid, next.d), slotL(next.sid, next.d))}</p>
        <div class="nx-f"><span>${ic("pin")}${BR[s.br].name}</span>${mates.length ? `<span>${ic("users")}<span translate="no">${esc(mates.join(", "))}</span></span>` : ""}</div><img src="../img/logo-mark-w.png" alt="" class="nx-fox"></section>` : `<section class="nx empty-nx"><h2>Tiada syif lagi</h2><p>Jadual minggu depan akan keluar di sini.</p></section>`}
      <div class="qk"><div class="card"><b class="num">${hrs}</b><span>jam minggu ini</span></div><div class="card"><b class="num">${myShifts(ws, 7).length}</b><span>syif minggu ini</span></div><div class="card ${examSoon ? "" : "warnc"}"><b class="num">${examSoon}</b><span>minggu exam ditanda</span></div></div>
      ${toMe.length ? `<section class="card pc-sec"><h3>${ic("swap")}Kawan minta tolong ganti</h3>${toMe.map(w => { const f = H().staff.find(x => x.id === w.from), [, ds, sid] = w.k.split("|"), d = HR.fromIso(ds); return `<div class="rq"><b translate="no">${esc(f.name)}</b><small>${tn(dayL(d), dayL(d))} · ${tn(slotL(sid, d), slotL(sid, d))}</small>${w.note ? `<p class="rqn" translate="no">“${esc(w.note)}”</p>` : ""}<div class="rqa"><button class="btn sec sm" data-sw="${w.id}" data-ok="0">${ic("x")}Tak boleh</button><button class="btn pri sm" data-sw="${w.id}" data-ok="1">${ic("check")}Boleh, saya ganti</button></div></div>`; }).join("")}</section>` : ""}
      ${!examSoon ? `<button class="card nudge" data-tab="kelas">${ic("alert")}<div><b>Tanda minggu exam anda</b><small>Supaya jadual syif elak minggu exam.</small></div>${ic("right")}</button>` : ""}
      ${(() => { const td = HR.today(), rows = HR.SLOTS.map(sl => ({ sl, ids: H().roster[HR.key(s.br, td, sl.id)] || [] })); return `<section class="card pc-sec today"><h3>${ic("users")}Hari ini di ${BR[s.br].name}</h3>${rows.map(r => `<div class="tdy"><span class="tdl"><b>${tn(r.sl.name, r.sl.en)}</b><small>${tn(slotL(r.sl.id, td).split(" · ")[1], slotL(r.sl.id, td).split(" · ")[1])}</small></span><span class="tdp">${r.ids.length ? r.ids.map(id => { const x = H().staff.find(y => y.id === id); return x ? `<span class="tdn${id === s.id ? " me" : ""}">${av(x)}<span translate="no">${esc(id === s.id ? L("Anda", "You") : x.name)}</span></span>` : ""; }).join("") : `<small class="sub">Tiada</small>`}</span></div>`).join("")}</section>`; })()}
      <a class="card pc-link" href="index.html#kira?b=${s.br}">${ic("box")}<span><b>Kira stok cawangan</b><small>Penuh = 1, separuh = 0.5, bawah separuh = 0</small></span>${ic("right")}</a>
      <section class="card pc-sec"><h3>${ic("bell")}Pengumuman</h3>${anns.length ? anns.map(a => { const read = a.reads?.[s.name]; return `<article class="an${a.pin ? " pin" : ""}">${a.aud === "sv" ? `<span class="chip sv">${ic("lock")}Supervisor sahaja</span>` : ""}<b translate="no">${esc(a.title)}</b><p translate="no">${esc(a.body)}</p>${read ? `<span class="chip ok">${ic("check")}Dah baca</span>` : `<button class="btn pri sm" data-read="${a.id}">${ic("check")}Dah baca</button>`}</article>`; }).join("") : `<p class="sub">Tiada pengumuman</p>`}</section>`;
  };
  const vShifts = () => {
    const s = who(), t = HR.today(), list = myShifts(HR.weekStart(t), 14), mine = H().swaps.filter(w => w.from === s.id).sort((a, b) => b.t - a.t);
    const stc = { minta: ["mute", "Tunggu kawan setuju"], setuju: ["org", "Tunggu supervisor lulus"], lulus: ["ok", "Diluluskan"], tolak: ["crit", "Ditolak"] };
    let lastW = "";
    return `<h2 class="ph">Syif saya</h2><p class="sub">Nak tukar? Minta di sini. Syif kekal nama anda sehingga supervisor lulus.</p>
      <div class="sl">${list.length ? list.map(x => { const past = HR.iso(x.d) < HR.iso(t), w = HR.iso(HR.weekStart(x.d)) === HR.iso(HR.weekStart(t)) ? L("Minggu ini", "This week") : L("Minggu depan", "Next week"); const head = w !== lastW ? `<h4>${tn(w, w)}</h4>` : ""; lastW = w;
        const a = HR.att(x.k, s.id), pend = H().swaps.find(z => z.k === x.k && z.from === s.id && (z.st === "minta" || z.st === "setuju"));
        const mates = (H().roster[x.k] || []).filter(id => id !== s.id).map(id => H().staff.find(z => z.id === id)?.name).filter(Boolean);
        return head + `<div class="card shf-c${past ? " past" : ""}${HR.iso(x.d) === HR.iso(t) ? " today" : ""}"><div class="sd"><b>${x.d.getUTCDate()}</b><span>${tn(HR.DAYS_S[x.d.getUTCDay()], HR.DAYS_EN[x.d.getUTCDay()])}</span></div><div class="si2"><b>${tn(slotL(x.sid, x.d), slotL(x.sid, x.d))}</b><small>${BR[s.br].name}${mates.length ? ` · ${tn("dengan", "with")} <span translate="no">${esc(mates.join(", "))}</span>` : ""}</small>
          ${past ? (a.s === "ok" ? `<span class="chip ok">${ic("check")}Hadir</span>` : a.s === "lewat" ? `<span class="chip warn">${ic("clock")}${tn(`Lewat ${a.m} min`, `${a.m} min late`)}</span>` : a.s === "tiada" ? `<span class="chip crit">${ic("x")}Tak datang</span>` : "") : pend ? `<span class="chip ${stc[pend.st][0]}">${ic("swap")}${stc[pend.st][1]}</span>` : ""}</div>
          ${!past && !pend ? `<button class="btn sec sm" data-ask="${x.k}">${ic("swap")}Tukar</button>` : ""}</div>`; }).join("") : `<div class="card empty">Tiada syif dalam 2 minggu ini</div>`}</div>
      ${mine.length ? `<h4>Permintaan tukar saya</h4><div class="sl">${mine.map(w => { const to = H().staff.find(x => x.id === w.to), [, ds, sid] = w.k.split("|"), d = HR.fromIso(ds); return `<div class="card shf-c"><div class="si2"><b>${tn(dayL(d), dayL(d))} · ${tn(slotL(sid, d), slotL(sid, d))}</b><small>${tn("Ganti:", "Cover:")} <span translate="no">${esc(to?.name || "")}</span></small><span class="chip ${stc[w.st][0]}">${stc[w.st][1]}</span></div></div>`; }).join("")}</div>` : ""}`;
  };
  const vClass = () => {
    const s = who(), blocks = (H().tt[s.id] || []).map((b, i) => ({ b, i })), ws = HR.weekStart(HR.today()), ex = H().exam[s.id] || [];
    return `<h2 class="ph">Jadual kelas</h2><p class="sub">Isi sekali setiap semester. Syif tak akan diletak masa anda ada kelas (termasuk 30 minit perjalanan).</p>
      <section class="card pc-sec">${[1, 2, 3, 4, 5, 6, 0].map(wd => { const bs = blocks.filter(x => x.b[0] === wd).sort((a, b) => a.b[1] - b.b[1]); return `<div class="cd"><b>${tn(HR.DAYS[wd], HR.DAYS_EN[wd])}</b><div class="cl">${bs.length ? bs.map(x => `<span class="cls-c"><span translate="no">${esc(x.b[3])}</span> ${tn(`${HR.hhmm(x.b[1])}–${HR.hhmm(x.b[2])}`, `${HR.hhmm(x.b[1], 1)}–${HR.hhmm(x.b[2], 1)}`)}<button data-delc="${x.i}" aria-label="Buang">${ic("x")}</button></span>`).join("") : `<span class="sub">Tiada kelas</span>`}</div></div>`; }).join("")}
        <button class="btn pri" data-addc style="margin-top:12px;width:100%">${ic("plus")}Tambah kelas</button></section>
      <h2 class="ph" style="margin-top:22px">Minggu exam</h2><p class="sub">Tekan minggu yang anda ada peperiksaan. Boss akan cari pengganti awal.</p>
      <div class="exw">${Array.from({ length: 10 }, (_, i) => HR.addDays(ws, 7 * i)).map(w => { const on = ex.includes(HR.iso(w)); return `<button class="ew${on ? " on" : ""}" data-exam="${HR.iso(w)}">${on ? ic("check") : ""}<b>${tn(dS(w), dS(w))}</b><small>${tn(`– ${dS(HR.addDays(w, 6))}`, `– ${dS(HR.addDays(w, 6))}`)}</small></button>`; }).join("")}</div>`;
  };
  const vReq = () => {
    const s = who(), mine = H().leave.filter(l => l.sid === s.id).sort((a, b) => b.t - a.t);
    const K = { cuti: ["Cuti", "Leave", "cal"], mc: ["MC", "MC", "file"], tuntutan: ["Tuntutan", "Claim", "cash"] };
    const stc = { baru: ["org", "Menunggu"], lulus: ["ok", "Lulus"], tolak: ["crit", "Ditolak"] };
    return `<h2 class="ph">Mohon</h2><p class="sub">Cuti, MC dan tuntutan belanja. Boss lulus dari admin.</p>
      <div class="rqk">${Object.entries(K).map(([k, [bm, e, i]]) => `<button class="card rqb" data-form="${k}"><span class="rqi ${k}">${ic(i)}</span><b>${tn(bm, e)}</b></button>`).join("")}</div>
      <h4>Permohonan saya</h4><div class="sl">${mine.length ? mine.map(l => `<div class="card shf-c"><span class="rqi ${l.kind}">${ic(K[l.kind][2])}</span><div class="si2"><b>${tn(K[l.kind][0], K[l.kind][1])}${l.kind === "tuntutan" ? ` RM ${Number(l.amt).toFixed(2)}` : ""}</b><small>${l.from ? tn(l.from === l.to ? dS(HR.fromIso(l.from)) : `${dS(HR.fromIso(l.from))} – ${dS(HR.fromIso(l.to))}`, l.from === l.to ? dS(HR.fromIso(l.from)) : `${dS(HR.fromIso(l.from))} – ${dS(HR.fromIso(l.to))}`) : ""}${l.note ? ` · <span translate="no">${esc(l.note)}</span>` : ""}</small></div><span class="chip ${stc[l.st][0]}">${stc[l.st][1]}</span></div>`).join("") : `<div class="card empty">Belum ada permohonan</div>`}</div>`;
  };
  const formSheet = (k) => {
    const t = HR.iso(HR.today());
    const title = { cuti: "Mohon cuti", mc: "Hantar MC", tuntutan: "Tuntut belanja" }[k];
    sheet(`<div class="sh"><h3>${title}</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div><div class="sb">
      ${k === "tuntutan" ? `<div class="fld"><label for="fA">Jumlah (RM)</label><input id="fA" type="number" inputmode="decimal" min="0" step="0.1" placeholder="contoh 12.50"></div>` : `<div class="fld"><label for="fF">${k === "mc" ? "Tarikh MC mula" : "Dari"}</label><input id="fF" type="date" value="${t}"></div><div class="fld"><label for="fT">Hingga</label><input id="fT" type="date" value="${t}"></div>`}
      <div class="fld"><label for="fN">${k === "tuntutan" ? "Beli apa?" : "Sebab"}</label><input id="fN" placeholder="${k === "tuntutan" ? "contoh Ais 2 beg" : k === "mc" ? "contoh Demam" : "contoh Balik kampung"}"></div>
      ${k !== "cuti" ? `<div class="fld"><label for="fP">${k === "mc" ? "Gambar surat MC" : "Gambar resit"}</label><label class="up">${ic("img")}<span id="fPn">Tekan untuk ambil gambar</span><input id="fP" type="file" accept="image/*" capture="environment" hidden></label></div>` : ""}
      ${k === "cuti" ? `<div class="note">${ic("alert")}<span>Mohon sekurang-kurangnya 3 hari awal. Syif anda pada hari cuti akan dicari pengganti selepas lulus.</span></div>` : ""}
      </div><div class="sf"><button class="btn sec" data-close>Batal</button><button class="btn pri" data-sendform="${k}">${ic("check")}Hantar</button></div>`);
  };
  const askSheet = (k) => {
    const s = who(), [br, ds, sid] = k.split("|"), d = HR.fromIso(ds), ids = H().roster[k] || [];
    const opts = H().staff.filter(x => x.br === br && x.id !== s.id && !ids.includes(x.id)).map(x => ({ x, a: HR.avail(H(), x, d, sid) }));
    sheet(`<div class="sh"><div style="flex:1"><h3>Minta tukar syif</h3><p class="sub">${tn(dayL(d), dayL(d))} · ${tn(slotL(sid, d), slotL(sid, d))}</p></div><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div><div class="sb">
      <div class="fld"><label>Siapa boleh ganti?</label><div class="pick">${opts.map(({ x, a }) => `<label class="pk${a.ok ? "" : " dis"}"><input type="radio" name="sw" value="${x.id}" ${a.ok ? "" : "disabled"} hidden>${av(x)}<div><b translate="no">${esc(x.name)}</b><small>${a.ok ? "Lapang" : a.why === "kelas" ? tn(`Ada kelas ${a.c[3]}`, `Has class ${a.c[3]}`) : a.why === "exam" ? "Minggu exam" : "Cuti"}</small></div><span class="tick">${a.ok ? ic("plus") : ic("x")}</span></label>`).join("") || `<p class="sub">Tiada staf lain di cawangan ini</p>`}</div></div>
      <div class="fld"><label for="swN">Sebab</label><input id="swN" placeholder="contoh Ada kuiz"></div>
      <div class="note">${ic("swap")}<span>Kawan perlu setuju dulu, kemudian supervisor lulus. Sehingga itu syif masih nama anda.</span></div></div>
      <div class="sf"><button class="btn sec" data-close>Batal</button><button class="btn pri" data-sendsw="${k}">${ic("check")}Hantar permintaan</button></div>`);
  };
  const classSheet = () => sheet(`<div class="sh"><h3>Tambah kelas</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div><div class="sb">
      <div class="fld"><label for="cD">Hari</label><select id="cD">${[1, 2, 3, 4, 5, 6, 0].map(w => `<option value="${w}">${esc(L(HR.DAYS[w], HR.DAYS_EN[w]))}</option>`).join("")}</select></div>
      <div class="two"><div class="fld"><label for="cF">Mula</label><input id="cF" type="time" value="08:00" step="900"></div><div class="fld"><label for="cT">Tamat</label><input id="cT" type="time" value="10:00" step="900"></div></div>
      <div class="fld"><label for="cC">Kod subjek</label><input id="cC" placeholder="contoh CSC110" autocapitalize="characters"></div></div>
      <div class="sf"><button class="btn sec" data-close>Batal</button><button class="btn pri" data-savec>${ic("check")}Simpan</button></div>`);

  // ---------- render ----------
  const TABS = [["home", "Utama", "home"], ["syif", "Syif", "cal"], ["kelas", "Kelas", "book"], ["mohon", "Mohon", "file"]];
  const render = () => {
    const m = $("#pv");
    if (!who()) { m.innerHTML = vPick(); $("#ptab").hidden = true; return; }
    $("#ptab").hidden = false;
    const pend = H().swaps.filter(w => w.to === me && w.st === "minta").length;
    $("#ptab").innerHTML = TABS.map(([id, t, i]) => `<button class="${V.tab === id ? "on" : ""}" data-tab="${id}">${ic(i)}<span>${t}</span>${id === "home" && pend ? `<span class="pip">${pend}</span>` : ""}</button>`).join("");
    m.innerHTML = `<div class="view fade">${V.tab === "syif" ? vShifts() : V.tab === "kelas" ? vClass() : V.tab === "mohon" ? vReq() : vHome()}</div>`;
  };
  const tm = (v) => { const [h, mm] = (v || "0:0").split(":").map(Number); return h + mm / 60; };

  document.addEventListener("input", (e) => { if (e.target.id === "pq") { V.pq = e.target.value; const pos = e.target.selectionStart; render(); const n = $("#pq"); n.focus(); n.setSelectionRange(pos, pos); } });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button,[data-tab]"); if (!t) return;
    const s = who();
    if (t.matches("[data-pb]")) { V.pb = t.dataset.pb; V.pq = ""; if (V.pb) localStorage.setItem(BRKEY, V.pb); else localStorage.removeItem(BRKEY); render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-me]")) { me = t.dataset.me; localStorage.setItem(MEKEY, me); V.tab = "home"; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-switch]")) { me = ""; localStorage.removeItem(MEKEY); V.pb = who()?.br; render(); return; }
    if (t.matches("[data-tab]")) { V.tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-close]")) { close(); return; }
    if (t.matches("[data-ci]")) { const k = t.dataset.k, a = (H().att[k] ||= {}); const h = nowH();
      if (t.dataset.ci === "in") { a[s.id] = { in: h }; logAdmin(`Check-in ${BR[CI].name}`, `Checked in at ${BR[CI].name}`); toast(L("Check-in berjaya. Selamat bekerja!", "Checked in. Have a good shift!")); }
      else { a[s.id].out = h; logAdmin(`Check-out ${BR[CI].name}`, `Checked out at ${BR[CI].name}`); toast(L("Check-out berjaya. Terima kasih!", "Checked out. Thank you!")); }
      HR.save(); render(); return; }
    if (t.matches("[data-sw]")) { const w = H().swaps.find(x => x.id === t.dataset.sw); w.st = t.dataset.ok === "1" ? "setuju" : "tolak"; HR.save(); render(); toast(w.st === "setuju" ? L("Terima kasih! Tunggu supervisor lulus.", "Thanks! Waiting for the supervisor.") : L("Permintaan ditolak", "Request declined")); return; }
    if (t.matches("[data-read]")) { try { const k = "amber-admin-v1", S = JSON.parse(localStorage.getItem(k)); const a = S.ann.find(x => String(x.id) === t.dataset.read); a.reads[s.name] = Date.now(); localStorage.setItem(k, JSON.stringify(S)); } catch {} render(); return; }
    if (t.matches("[data-ask]")) { askSheet(t.dataset.ask); return; }
    if (t.matches("[data-sendsw]")) { const to = $("input[name=sw]:checked"); if (!to) return toast(L("Pilih siapa yang ganti", "Pick who will cover"), "alert");
      H().swaps.push({ id: "w" + Date.now(), k: t.dataset.sendsw, from: s.id, to: to.value, st: "minta", t: Date.now(), note: $("#swN").value.trim() }); HR.save(); close(); render(); toast(L("Permintaan dihantar kepada kawan anda", "Request sent to your colleague")); return; }
    if (t.matches("[data-addc]")) { classSheet(); return; }
    if (t.matches("[data-savec]")) { const f = tm($("#cF").value), to = tm($("#cT").value); if (!(to > f)) return toast(L("Masa tamat mesti selepas masa mula", "End time must be after start"), "alert");
      (H().tt[s.id] ||= []).push([+$("#cD").value, f, to, ($("#cC").value.trim() || "KELAS").toUpperCase()]); HR.save(); close(); render(); toast(L("Kelas disimpan", "Class saved")); return; }
    if (t.matches("[data-delc]")) { H().tt[s.id].splice(+t.dataset.delc, 1); HR.save(); render(); return; }
    if (t.matches("[data-exam]")) { const ex = (H().exam[s.id] ||= []), w = t.dataset.exam, i = ex.indexOf(w); if (i >= 0) ex.splice(i, 1); else ex.push(w); HR.save(); render(); return; }
    if (t.matches("[data-form]")) { formSheet(t.dataset.form); return; }
    if (t.matches("[data-sendform]")) { const k = t.dataset.sendform, note = $("#fN").value.trim(), o = { id: "l" + Date.now(), sid: s.id, kind: k, note, st: "baru", t: Date.now(), photo: !!$("#fP")?.files?.length };
      if (k === "tuntutan") { o.amt = +$("#fA").value || 0; if (!o.amt) return toast(L("Masukkan jumlah", "Enter the amount"), "alert"); }
      else { o.from = $("#fF").value; o.to = $("#fT").value || o.from; if (!o.from || o.to < o.from) return toast(L("Semak tarikh", "Check the dates"), "alert"); }
      if (k !== "cuti" && !o.photo) return toast(L("Ambil gambar dulu", "Take a photo first"), "alert");
      H().leave.push(o); HR.save(); close(); render(); toast(L("Dihantar. Boss akan semak.", "Sent. The boss will review it.")); return; }
  });
  document.addEventListener("change", (e) => { if (e.target.id === "fP" && e.target.files[0]) $("#fPn").textContent = e.target.files[0].name; });
  $("#scrim").addEventListener("click", close);
  document.addEventListener("amber-lang", render);
  render();
})();
