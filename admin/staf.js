/* Amber staff portal (phone). Shifts, QR check-in, class timetable, exam weeks, swap requests, leave/MC/claims.
   Uses the same store as the admin (hr.js). Until sign-in is ready (19 Dis) the staff member picks their own name. */
(() => {
  const D = window.AMBER_DATA, HR = window.AMBER_HR, SY = window.AMBER_SYNC;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const en = () => window.AmberLang && window.AmberLang.lang === "en";
  const L = (bm, e) => en() ? e : bm;
  const tn = (bm, e) => `<span translate="no">${esc(L(bm, e))}</span>`;
  const BR = Object.fromEntries(D.BRANCHES.map(b => [b.id, b]));
  const P = { star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z", store: "M4 9h16l-1.5-5h-13zM5 9v11h14V9M9 20v-6h6v6M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 2 3", back: "M19 12H5M11 6l-6 6 6 6", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4", home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z", cal: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7", file: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6", check: "M5 12.5l4.5 4.5L19 7", x: "M6 6l12 12M18 6 6 18", plus: "M12 5v14M5 12h14", swap: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7", box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", bell: "M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", users: "M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", alert: "M12 3.5 2.5 20h19zM12 10v4M12 17h.01", cash: "M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", img: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5h.01", out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11", right: "M5 12h14M13 6l6 6-6 6", lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11", qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ""}"/></svg>`;
  const MON = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"], MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dS = (d) => `${d.getUTCDate()} ${(en() ? MON_EN : MON)[d.getUTCMonth()]}`;
  const dayL = (d) => `${(en() ? HR.DAYS_EN : HR.DAYS)[d.getUTCDay()]}, ${dS(d)}`;
  const nowH = () => { const n = D.myNow(); return n.getUTCHours() + n.getUTCMinutes() / 60; };
  const H = () => HR.H;
  const MEKEY = "amber-staf-me";
  // sign-in lasts only for this visit (owner 18 Dec): opening the link again always asks for a name + PIN
  localStorage.removeItem(MEKEY); localStorage.removeItem("amber-staf-adm"); localStorage.removeItem("amber-staf-br");
  const SS = window.sessionStorage;
  let me = SS.getItem(MEKEY) || "";
  const V = { tab: "home" };
  const params = new URLSearchParams(location.search), CI = params.get("ci"), CK = params.get("k");
  let ANN = []; // announcements from Admin, live (/amber/ann)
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
  // PIN pad after picking a name (owner 18 Dec): stops anyone picking someone else's name
  const ADMKEY = "amber-staf-adm", admMode = () => SS.getItem(ADMKEY) || "";
  const LG = window.AMBER_LOGIN, PLEN = () => LG.on || V.pinFor === "__adm" ? 6 : 4;
  if (LG.on && !LG.pass()) { me = ""; SS.removeItem(MEKEY); SS.removeItem(ADMKEY); } // signed in the old way, or the pass has run out
  // sign-in safety (owner 21 Dec): 5 wrong PINs = locked 5 min on every device; the boss / branch owner can unlock early
  const GU = window.AMBER_GUARD;
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  let lockT = 0;
  const lockWatch = (id) => { clearInterval(lockT); V.lockUntil = 0; V.left = 0; let n = 0;
    const pull = () => GU.lockGet(id).then(v => { if (V.pinFor !== id) return; V.lockUntil = GU.until(v); V.still = 1; render(); V.still = 0; });
    pull();
    lockT = setInterval(() => { if (V.pinFor !== id) return clearInterval(lockT); if ((V.lockUntil || 0) > 0) { n++; if (n % 5 === 0) pull(); if (V.lockUntil <= Date.now()) { V.lockUntil = 0; V.pinBad = 0; } V.still = 1; render(); V.still = 0; } }, 1000); };
  const pinFail = (id) => { const e = LG.on && LG.last.error; if (e && e !== "pin" && e !== "lock") { V.pin = ""; V.still = 1; render(); V.still = 0; toast(L(...LG.why(e)), "alert"); return; }
    const x = H().staff.find(z => z.id === id); V.pin = ""; if (navigator.vibrate) navigator.vibrate(120);
    return GU.fail(id, id === "__adm" ? "Bos / Developer" : x?.name, x?.br).then(r => { V.pinBad = 1; V.left = r.left; V.lockUntil = r.until; V.still = 1; render(); V.still = 0; }); };
  // shop device tied to one branch (set in Admin > Tetapan)
  if (GU.devBr()) V.pb = GU.devBr();
  // auto sign-out after 15 minutes with no taps
  setTimeout(() => GU.idle(() => !!me || !!admMode(), () => signOut(L("Log keluar sebab tiada aktiviti 15 minit", "Signed out after 15 minutes with no activity"))), 0);
  const signOut = (m) => { me = ""; SS.removeItem(MEKEY); SS.removeItem(ADMKEY); LG.drop(); V.tab = "home"; V.pick = 0; V.pinFor = null; if (GU.devBr()) V.pb = GU.devBr(); render(); window.scrollTo(0, 0); toast(m, "lock"); };
  document.addEventListener("amber-pass-end", () => { if (me || admMode()) signOut(L("Log masuk tamat selepas 12 jam. Masuk semula.", "Your sign-in ended after 12 hours. Sign in again.")); });
  document.addEventListener("amber-login-state", () => { if ((me || admMode()) && LG.on && !LG.pass()) signOut(L("Log masuk kini guna PIN baru 6 digit. Minta PIN dari bos.", "Sign-in now uses the new 6-digit PINs. Ask the boss for yours.")); else if (!me && !V.pin && V.pinFor) { V.still = 1; render(); V.still = 0; } });
  const admBar = () => admMode() ? `<div class="adm-bar">${ic("lock")}<span>${tn(`Mod ${admMode() === "dev" ? "developer" : "admin"}: masuk akaun staf tanpa PIN`, `${admMode() === "dev" ? "Developer" : "Admin"} mode: open staff accounts without a PIN`)}</span><button data-admoff>${tn("Keluar", "Exit")}</button></div>` : "";
  const vPin = () => {
    const adm = V.pinFor === "__adm", x = adm ? { name: "Admin" } : H().staff.find(z => z.id === V.pinFor), lock = (V.lockUntil || 0) > Date.now();
    return `<section class="pin-wrap${V.still ? "" : " fade"}"><button class="pb-back" data-pinback>${ic("back")}<span>${tn("Bukan saya", "Not me")}</span></button>
      <div class="pin-who">${adm ? `<span class="sav adm">${ic("lock")}</span><h1>${tn("Admin / Developer", "Admin / Developer")}</h1><p>${tn("Masukkan PIN 6 digit admin atau developer", "Enter the 6-digit admin or developer PIN")}</p>` : `${av(x)}<h1 translate="no">${esc(x.name)}</h1><p>${tn(`Masukkan PIN ${PLEN()} digit anda`, `Enter your ${PLEN()}-digit PIN`)}</p>`}</div>
      <div class="pin-dots${V.pinBad ? " bad" : ""}">${Array.from({ length: PLEN() }, (_, i) => i).map(i => `<i class="${i < (V.pin || "").length ? "on" : ""}"></i>`).join("")}</div>
      <p class="pin-msg${lock ? " lk" : ""}">${lock ? `${tn(`Akaun disekat ${mmss(V.lockUntil - Date.now())} lagi sebab ${GU.MAXF} kali PIN salah.`, `Account locked for ${mmss(V.lockUntil - Date.now())} after ${GU.MAXF} wrong PINs.`)}<small>${adm ? tn("Tunggu sehingga masa tamat.", "Wait until the time runs out.") : tn("Nak cepat? Minta bos atau owner cawangan buka di Admin > Tetapan.", "In a hurry? Ask the boss or branch owner to unlock it in Admin > Settings.")}</small>` : V.pinBad ? (V.left && V.left < GU.MAXF ? tn(`PIN salah. Tinggal ${V.left} cubaan.`, `Wrong PIN. ${V.left} tries left.`) : tn("PIN salah, cuba lagi", "Wrong PIN, try again")) : "&nbsp;"}</p>
      <div class="pin-pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map(k => k === "" ? "<span></span>" : `<button data-key="${k}" ${lock ? "disabled" : ""} aria-label="${k === "del" ? "Padam" : k}">${k === "del" ? ic("back") : k}</button>`).join("")}</div>
      ${adm ? "" : `<p class="sub" style="text-align:center;margin-top:16px">${tn("Lupa PIN? Minta pada manager cawangan.", "Forgot your PIN? Ask your branch manager.")}</p>`}</section>`;
  };
  const vPick = () => {
    if (V.pinFor) return vPin();
    const pb = V.pb || "";
    const admTop = admMode() ? admBar() : `<div class="adm-ask"><button data-adm>${ic("lock")}${tn("Admin / developer?", "Admin / developer?")}</button></div>`;
    if (!BR[pb]) return `${admTop}<section class="pick-me${V.still ? "" : " fade"}"><img src="../img/logo-mark-o.png" alt="" class="pm-fox"><h1>Selamat datang</h1><p>Anda kerja di cawangan mana?</p>
      <div class="pb-list">${D.BRANCHES.map(b => { const n = H().staff.filter(x => x.br === b.id).length; return `<button class="pb" data-pb="${b.id}" style="--c:${b.color}"><span class="pb-ic">${esc(b.name.split(" ").map(w => w[0]).join(""))}</span><span class="pb-t"><b>${b.name}</b><small>${esc(b.full)}</small></span><span class="pb-n"><b class="num">${n}</b><small>staf</small></span>${ic("right")}</button>`; }).join("")}</div></section>`;
    const q = (V.pq || "").trim().toLowerCase(), team = H().staff.filter(x => x.br === pb).sort((x, y) => x.name.localeCompare(y.name)), list = team.filter(x => !q || x.name.toLowerCase().includes(q));
    return `${admTop}<section class="pick-me${V.still ? "" : " fade"}">${GU.devBr() ? `<p class="dev-tag">${ic("lock")}${tn("Peranti kedai", "Shop device")}</p>` : `<button class="pb-back" data-pb="">${ic("back")}<span>Tukar cawangan</span></button>`}
      <div class="pb-head" style="--c:${BR[pb].color}"><i class="dot" style="--c:${BR[pb].color}"></i><div><h1>${BR[pb].name}</h1><p>${tn(`Tekan nama anda, kemudian masukkan PIN ${LG.on ? 6 : 4} digit.`, `Tap your name, then enter your ${LG.on ? 6 : 4}-digit PIN.`)}</p></div></div>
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
    const anns = ANN.filter(a => a.br.includes(s.br) && (a.aud !== "sv" || s.role === "sv")).sort((a, b) => (b.pin - a.pin) || (b.t - a.t)).slice(0, 3);
    const examSoon = (H().exam[s.id] || []).length;
    return `${ciCard()}
      <section class="hi"><div>${av(s)}</div><div><small>${tn(dayL(t), dayL(t))}</small><h1>Hai, <span translate="no">${esc(s.name)}</span></h1></div><button class="btn ghost sm" data-logout>${ic("out")}Log keluar</button></section>${admBar()}
      ${pickCta(s)}
      ${next ? `<section class="nx"><small>Syif seterusnya</small><h2>${tn(HR.iso(next.d) === HR.iso(t) ? "Hari ini" : dayL(next.d), HR.iso(next.d) === HR.iso(t) ? "Today" : dayL(next.d))}</h2><p>${tn(slotL(next.sid, next.d), slotL(next.sid, next.d))}</p>
        <div class="nx-f"><span>${ic("pin")}${BR[s.br].name}</span>${mates.length ? `<span>${ic("users")}<span translate="no">${esc(mates.join(", "))}</span></span>` : ""}</div><img src="../img/logo-mark-w.png" alt="" class="nx-fox"></section>` : `<section class="nx empty-nx"><h2>Tiada syif lagi</h2><p>Jadual minggu depan akan keluar di sini.</p></section>`}
      <div class="qk"><div class="card"><b class="num">${hrs}</b><span>jam minggu ini</span></div><div class="card"><b class="num">${myShifts(ws, 7).length}</b><span>syif minggu ini</span></div><div class="card ${examSoon ? "" : "warnc"}"><b class="num">${examSoon}</b><span>minggu exam ditanda</span></div></div>
      ${toMe.length ? `<section class="card pc-sec"><h3>${ic("swap")}Kawan minta tolong ganti</h3>${toMe.map(w => { const f = H().staff.find(x => x.id === w.from), [, ds, sid] = w.k.split("|"), d = HR.fromIso(ds); return `<div class="rq"><b translate="no">${esc(f.name)}</b><small>${tn(dayL(d), dayL(d))} · ${tn(slotL(sid, d), slotL(sid, d))}</small>${w.note ? `<p class="rqn" translate="no">“${esc(w.note)}”</p>` : ""}<div class="rqa"><button class="btn sec sm" data-sw="${w.id}" data-ok="0">${ic("x")}Tak boleh</button><button class="btn pri sm" data-sw="${w.id}" data-ok="1">${ic("check")}Boleh, saya ganti</button></div></div>`; }).join("")}</section>` : ""}
      ${!examSoon ? `<button class="card nudge" data-tab="kelas">${ic("alert")}<div><b>Tanda minggu exam anda</b><small>Supaya jadual syif elak minggu exam.</small></div>${ic("right")}</button>` : ""}
      ${(() => { const td = HR.today(), rows = HR.SLOTS.map(sl => ({ sl, ids: H().roster[HR.key(s.br, td, sl.id)] || [] })); return `<section class="card pc-sec today"><h3>${ic("users")}Hari ini di ${BR[s.br].name}</h3>${rows.map(r => `<div class="tdy"><span class="tdl"><b>${tn(r.sl.name, r.sl.en)}</b><small>${tn(slotL(r.sl.id, td).split(" · ")[1], slotL(r.sl.id, td).split(" · ")[1])}</small></span><span class="tdp">${r.ids.length ? r.ids.map(id => { const x = H().staff.find(y => y.id === id); return x ? `<span class="tdn${id === s.id ? " isme" : ""}">${av(x)}<span translate="no">${esc(id === s.id ? L("Anda", "You") : x.name)}</span></span>` : ""; }).join("") : `<small class="sub">Tiada</small>`}</span></div>`).join("")}</section>`; })()}
      <a class="card pc-link" href="index.html#kira?b=${s.br}">${ic("box")}<span><b>Kira stok cawangan</b><small>Penuh = 1, separuh = 0.5, bawah separuh = 0</small></span>${ic("right")}</a>
      <section class="card pc-sec"><h3>${ic("bell")}Pengumuman</h3>${anns.length ? anns.map(a => { const read = a.reads?.[s.name]; return `<article class="an${a.pin ? " pin" : ""}">${a.aud === "sv" ? `<span class="chip sv">${ic("lock")}Supervisor sahaja</span>` : ""}<b translate="no">${esc(a.title)}</b><p translate="no">${esc(a.body)}</p>${read ? `<span class="chip ok">${ic("check")}Dah baca</span>` : `<button class="btn pri sm" data-read="${a.id}">${ic("check")}Dah baca</button>`}</article>`; }).join("") : `<p class="sub">Tiada pengumuman</p>`}</section>`;
  };
  const vShifts = () => {
    const s = who(), t = HR.today(), list = myShifts(HR.weekStart(t), 14), mine = H().swaps.filter(w => w.from === s.id).sort((a, b) => b.t - a.t);
    const stc = { minta: ["mute", "Tunggu kawan setuju"], setuju: ["org", "Tunggu supervisor lulus"], lulus: ["ok", "Diluluskan"], tolak: ["crit", "Ditolak"] };
    let lastW = "";
    if (V.pick) return vPickShift();
    return `${pickCta(s)}
      <h2 class="ph">Syif saya</h2><p class="sub">Nak tukar? Minta di sini. Syif kekal nama anda sehingga supervisor lulus.</p>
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

  // ---------- pick shifts: live week grid on top (owner 18 Dec) ----------
  const WHY = { bukan: ["Bukan barista", "Not a barista"], penuh: ["Penuh", "Full"], fullday: ["Dah ada syif hari ini", "Already on shift that day"], maks: ["Dah cukup 4 syif", "Already 4 shifts"], senior: ["Untuk senior", "Senior only"], kelas: ["Ada kelas", "Class"], exam: ["Minggu exam", "Exam week"], mc: ["MC", "MC"], cuti: ["Cuti", "Leave"], past: ["Dah lepas", "Past"], tutup: ["Dibuka Sabtu", "Opens Saturday"] };
  const posL = (s) => s.pos === "sr" ? `<i class="lv lvs">S</i>` : s.pos === "jr" ? `<i class="lv lvj">J</i>` : "";
  const SN = (id) => H().staff.find(x => x.id === id);
  let lastSnap = {}, flash = new Set();
  const snap = (br, ws) => Object.fromEntries(HR.weekDays(ws).flatMap(d => HR.SLOTS.map(sl => { const k = HR.key(br, d, sl.id); return [k, (H().roster[k] || []).join(",")]; })));
  const liveGrid = (s, ws) => {
    const tdy = HR.iso(HR.today()), days = HR.weekDays(ws);
    const keys = days.flatMap(d => HR.SLOTS.map(sl => HR.key(s.br, d, sl.id))), filled = keys.reduce((a, k) => a + Math.min(HR.needK(k), (H().roster[k] || []).length), 0), total = keys.reduce((a, k) => a + HR.needK(k), 0);
    const opn = (sid) => days.reduce((a, d) => { const n = HR.need(s.br, d, sid); return a + n - Math.min(n, (H().roster[HR.key(s.br, d, sid)] || []).length); }, 0), openP = opn("P"), openM = opn("M");
    return `<section class="lg-card"><div class="lg-top">${SY.on ? `<span class="lg-live${SY.status === "live" ? "" : " wait"}"><i></i>${SY.status === "live" ? "LIVE" : tn("SAMBUNG...", "CONNECTING...")}</span>` : `<span class="lg-live off"><i></i>${tn("TELEFON INI", "THIS PHONE")}</span>`}<b>${tn(`${BR[s.br].name} · ${dS(days[0])} – ${dS(days[6])}`, `${BR[s.br].name} · ${dS(days[0])} – ${dS(days[6])}`)}</b></div>
      <div class="lg-bar"><span style="width:${Math.round(filled / total * 100)}%"></span></div>
      <div class="lg-st"><span><b class="num">${filled}</b>/${total} ${tn("tempat diisi", "places filled")}</span><span>${tn(`Kosong: Petang ${openP} · Malam ${openM}`, `Open: Evening ${openP} · Night ${openM}`)}</span></div>
      <div class="lg"><span></span>${days.map(d => `<span class="lgh${HR.iso(d) === tdy ? " td" : ""}">${tn(HR.DAYS_S[d.getUTCDay()], HR.DAYS_EN[d.getUTCDay()])}<b>${d.getUTCDate()}</b></span>`).join("")}
        ${HR.SLOTS.map(sl => `<span class="lgr">${tn(sl.id === "P" ? "Ptg" : "Mlm", sl.id === "P" ? "Eve" : "Night")}</span>` + days.map(d => { const k = HR.key(s.br, d, sl.id), ids = H().roster[k] || [], past = HR.iso(d) < tdy, mine = ids.includes(s.id);
          return `<button class="lgc${mine ? " isme" : ""}${past ? " past" : ""}${ids.length >= HR.needK(k) ? " full" : ""}${flash.has(k) ? " new" : ""}" data-jump="${HR.iso(d)}" aria-label="${esc(dayL(d))}">${Array.from({ length: HR.needK(k) }, (_, i) => { const x = SN(ids[i]); return x ? `<span class="dt${x.id === s.id ? " my" : ""}${x.pos === "sr" ? " dsr" : ""}" style="--c:${AVC[D.hash(x.name) % AVC.length]}" translate="no">${esc(x.name.slice(0, 2))}</span>` : `<span class="dt o"></span>`; }).join("")}</button>`; }).join("")).join("")}</div>
      <div class="lg-leg"><span><i class="k1"></i>${tn("Anda", "You")}</span><span><i class="k2"></i>Senior</span><span><i class="k3"></i>${tn("Kosong", "Open")}</span><span class="mine">${tn(`Syif anda: ${HR.shiftsOf(s.id, ws)}/${HR.MAXW}`, `Your shifts: ${HR.shiftsOf(s.id, ws)}/${HR.MAXW}`)}</span></div></section>`;
  };
  const pickCta = (s) => { if (!HR.isBarista(s)) return ""; const nws = HR.pickWeek(), open = HR.weekDays(nws).reduce((a, d) => a + HR.SLOTS.reduce((b, sl) => b + Math.max(0, HR.need(s.br, d, sl.id) - (H().roster[HR.key(s.br, d, sl.id)] || []).length), 0), 0), on = HR.pickWindow();
    return `<button class="card pick-cta${on ? " on" : ""}" data-pick>${ic("cal")}<span><b>${tn("Pilih syif minggu depan", "Pick next week's shifts")}</b><small>${on ? tn(`DIBUKA · ${open} tempat kosong · anda ${HR.shiftsOf(s.id, nws)}/${HR.MAXW}`, `OPEN · ${open} places left · you ${HR.shiftsOf(s.id, nws)}/${HR.MAXW}`) : tn("Dibuka setiap Sabtu & Ahad · siapa cepat dia dapat", "Opens every Sat & Sun · first come, first served")}</small></span>${on && SY.on ? `<span class="lg-live"><i></i>LIVE</span>` : ""}${ic("right")}</button>`; };
  const vPickShift = () => {
    const s = who(), wo = V.pw ?? 1, ws = HR.addDays(HR.weekStart(HR.today()), 7 * wo), tdy = HR.iso(HR.today()), nw = HR.shiftsOf(s.id, ws), bar = HR.isBarista(s), shut = wo === 1 && !HR.pickWindow();
    const d0 = HR.weekDays(ws)[0], d6 = HR.weekDays(ws)[5], nTxt = (sid) => { const a = HR.need(s.br, d0, sid), b = HR.need(s.br, d6, sid); return a === b ? `${a}` : `${a} (Sab/Ahd ${b})`; }, nTxtE = (sid) => { const a = HR.need(s.br, d0, sid), b = HR.need(s.br, d6, sid); return a === b ? `${a}` : `${a} (Sat/Sun ${b})`; };
    const cur = snap(s.br, ws); flash = new Set(Object.keys(cur).filter(k => lastSnap[k] !== undefined && lastSnap[k] !== cur[k])); lastSnap = cur;
    return `<button class="pb-back" data-pickback>${ic("back")}${tn("Syif saya", "My shifts")}</button>
      <h2 class="ph">${tn("Pilih syif", "Pick shifts")}</h2><p class="sub">${tn(`Petang ${nTxt("P")} orang, Malam ${nTxt("M")} orang, setiap syif 1 senior. Maksimum ${HR.MAXW} syif seminggu, tak boleh dua syif sehari. Siapa cepat, dia dapat.`, `Evening ${nTxtE("P")} people, night ${nTxtE("M")}, 1 senior per shift. Up to ${HR.MAXW} shifts a week, never both shifts in one day. First come, first served.`)}</p>
      <div class="seg pw"><button aria-pressed="${wo === 0}" data-pw="0">${tn("Minggu ini", "This week")}</button><button aria-pressed="${wo === 1}" data-pw="1">${tn("Minggu depan", "Next week")}</button></div>
      <div class="lg-stick">${liveGrid(s, ws)}</div>
      ${shut ? `<div class="note warnn">${ic("lock")}<span>${tn("Pilihan syif minggu depan dibuka setiap Sabtu dan Ahad. Siapa cepat, dia dapat.", "Picking for next week opens every Saturday and Sunday. First come, first served.")}</span></div>` : ""}
      ${!bar ? `<div class="note">${ic("info")}<span>${tn(`Jawatan anda ${HR.POS[s.pos]?.[0] || ""}: jadual ini untuk rujukan sahaja.`, `Your role is ${HR.POS[s.pos]?.[1] || ""}: this roster is for reference only.`)}</span></div>` : nw >= HR.MAXW ? `<div class="note okn">${ic("check")}<span>${tn(`Lengkap! Anda dah pilih ${HR.MAXW} syif minggu ini.`, `All set! You picked ${HR.MAXW} shifts this week.`)}</span></div>` : ""}
      <div class="pk-days">${HR.weekDays(ws).map(d => { const past = HR.iso(d) < tdy; return `<section class="card pkd${past ? " past" : ""}" id="d-${HR.iso(d)}"><h3>${tn(dayL(d), dayL(d))}${HR.iso(d) === tdy ? `<span class="chip org">${tn("Hari ini", "Today")}</span>` : ""}</h3>${HR.SLOTS.map(sl => {
        const k = HR.key(s.br, d, sl.id), ids = H().roster[k] || [], c = past ? { ok: false, why: "past" } : shut ? { ok: false, why: "tutup" } : HR.canTake(s, d, sl.id), mine = ids.includes(s.id);
        const btn = !bar ? "" : mine ? (wo === 1 && !past && !shut ? `<button class="btn sec sm" data-drop="${k}">${ic("x")}${tn("Lepas", "Drop")}</button>` : `<span class="chip ok">${ic("check")}${tn("Syif anda", "Your shift")}</span>`) : c.ok ? `<button class="btn take sm" data-take="${k}">${ic("plus")}${tn("Ambil", "Take")}</button>` : `<span class="chip ${c.why === "penuh" ? "mute" : "warn"}">${ic("lock")}${tn(WHY[c.why][0], WHY[c.why][1])}</span>`;
        return `<div class="pks${mine ? " isme" : ""}${flash.has(k) ? " new" : ""}"><div class="pkt"><b>${tn(sl.name, sl.en)}</b><small>${tn(`${HR.hhmm(sl.from)}–${HR.hhmm(HR.slotEnd(sl.id, d))}`, `${HR.hhmm(sl.from, 1)}–${HR.hhmm(HR.slotEnd(sl.id, d), 1)}`)}</small></div>
          <div class="pkp">${Array.from({ length: HR.needK(k) }, (_, i) => { const x = SN(ids[i]); return x ? `<span class="pkn${x.id === s.id ? " my" : ""}">${av(x)}<span translate="no">${esc(x.id === s.id ? L("Anda", "You") : x.name)}</span>${posL(x)}</span>` : `<span class="pkn o"><span class="sav">+</span>${tn("Kosong", "Open")}</span>`; }).join("")}</div>${btn}</div>`; }).join("")}</section>`; }).join("")}</div>
      <p class="sub" style="text-align:center;margin:14px 0 4px">${ic("info")} ${SY.on ? tn("Jadual dikemas kini secara live bila kawan ambil syif.", "The roster updates live as colleagues take shifts.") : tn("Belum dikongsi: pilihan disimpan dalam telefon ini sahaja.", "Not shared yet: picks are kept on this phone only.")}</p>`;
  };

  // ---------- SOP (visual drink guide, from sop.js) ----------
  const SOP = window.AMBER_SOP;
  Object.assign(P, { stir: "M16 3 9.5 13M7 13.5h6.5L12 21H8.5z", blend: "M7 3h10l-2 10H9zM9 13h6v3H9zM8 16h8v5H8z", drizzle: "M3 8c3-3 5 3 9 0s6 3 9 0M3 15c3-3 5 3 9 0s6 3 9 0", crush: "M8 3h8v5H8zM12 8v5M5 17h14l-2 4H7z", pour: "M3 5h10v4l-3 3H3zM13 7l4 4M18 14v3M15 16v4M21 16v4", info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01", ice: "M4 10h8v8H4zM12 4h8v8h-8z", pump: "M9 3h7M13 3v4M9 7h8v3l2 3v8H7v-8l2-3z", shot: "M6 8h12l-1.5 11.5a2 2 0 0 1-2 1.5h-5a2 2 0 0 1-2-1.5zM10 2.5c0 1.5 1.5 2 1.5 3.5M14 2.5c0 1.5-1.5 2-1.5 3.5", scale: "M4 20h16l-2.5-9h-11zM9 11a3 3 0 0 1 6 0M12 4v4", jug: "M7 4h9l-1 16H8zM16 7h2.5v5H16M9.5 9h3M9.5 13h3", lid: "M3 14h18M5.5 14c0-4.5 3-8 6.5-8s6.5 3.5 6.5 8M12 3v3", cup: "M6 6h12l-1.5 15h-9zM4.5 6h15M10 2.5h4", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01", reset: "M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5" });
  const XA = { pourmix: ["Tuang campuran dari cawan sukat", "Pour in the mix from the measurement cup", "pour"], pourb: ["Tuang ke dalam cawan hidang", "Pour into the serving cup", "pour"] };
  const CC = Object.fromEntries(SOP.CATS.map(c => [c.id, c]));
  const isPrep = (d) => SOP.PREP.includes(d);
  // add the steps the sheets leave implied: pour the mix, pour the blend, put the lid on
  const stagesOf = (d) => {
    const st = d.st.map(([s, steps]) => [s, steps.slice()]);
    if (isPrep(d)) return st;
    const has = (s) => st.find(x => x[0] === s), h = has("hidang");
    if (has("ukur") && h && !h[1].some(x => x[1] === "act" && x[2] === "mix")) h[1].push([0, "act", "pourmix"]);
    if (has("blender")) { if (h) h[1].push([0, "act", "pourb"]); else st.push(["hidang", [[0, "act", "pourb"]]]); }
    (has("hidang") || st[st.length - 1])[1].push([0, "lid", d.dome ? "dome" : "flat"]);
    return st;
  };
  const hexMix = (parts) => { let r = 0, g = 0, b = 0, w = 0; parts.forEach(([c, q]) => { const n = parseInt(c.slice(1), 16); r += (n >> 16) * q; g += (n >> 8 & 255) * q; b += (n & 255) * q; w += q; }); if (!w) return "#EEE"; const h = (x) => Math.round(x / w).toString(16).padStart(2, "0"); return "#" + h(r) + h(g) + h(b); };
  const LIGHT = ["milk", "water", "mineral", "soda", "foam", "ice"];
  const volOf = (q, u, k, x) => u === "ml" ? q : u === "g" ? q * 0.8 : u === "pump" ? q * x : u === "shot" ? 36 * q : 0;
  const tint = (k, v) => [SOP.ING[k][4], v * (LIGHT.includes(k) ? 1 : 8)];
  // layered picture of the finished cup
  const CAP = 260;
  const cupModel = (d) => {
    const layers = [], m = { ice: 0, dome: !!d.dome, wall: null, top: null, fizz: d.c === "refresher" };
    let mix = null, blend = null;
    stagesOf(d).forEach(([s, steps]) => steps.forEach(([q, u, k, x]) => {
      if (u === "lid") return;
      if (s === "ukur") { if (u === "act") return; const v = volOf(q, u, k, x); mix ||= { v: 0, t: [] }; mix.v += v; mix.t.push(tint(k, v)); return; }
      if (s === "blender") { if (u === "act" || u === "ice") { if (u === "ice") m.ice = 0; return; } const v = volOf(q, u, k, x); blend ||= { v: 0, t: [] }; blend.v += v; blend.t.push(tint(k, v)); return; }
      if (u === "ice") { m.ice = 1; return; }
      if (u === "act") {
        if (k === "stir" && layers.length > 1) { const v = layers.reduce((a, l) => a + l.v, 0), c = hexMix(layers.map(l => [l.c, l.w])); layers.length = 0; layers.push({ v, c, w: v }); }
        else if (k === "wall") m.wall = SOP.ING[x][4];
        else if (k === "top") m.top = (SOP.ING[d.st[1]?.[1].find(z => z[2] === "wall")?.[3]] || SOP.ING.scsauce)[4];
        else if (k === "pourmix" || k === "mix") { if (mix) layers.push({ v: mix.v, c: hexMix(mix.t), w: mix.v * 3 }); mix = null; }
        else if (k === "pourb" && blend) layers.push({ v: CAP * 0.95, c: hexMix(blend.t), w: 1, frappe: 1 });
        return;
      }
      if (x === "drizzle") return;
      const cur = layers.reduce((a, l) => a + l.v, 0), v = u === "half" ? Math.max(0, CAP * 0.5 - cur) : volOf(q, u, k, x);
      const last = layers[layers.length - 1];
      if (last && last.k === k) { last.v += v; last.w += v; } else layers.push({ k, v, c: SOP.ING[k][4], w: v * (LIGHT.includes(k) ? 1 : 8) });
    }));
    if (d.c === "refresher" && layers.length > 1) { const top = layers.pop(), mixd = layers.reduce((a, l) => a + l.v, 0); layers.length = 0; layers.push({ v: mixd, c: hexMix([[SOP.ING[d.st[0][1].find(z => z[1] !== "act")[2]][4], 3], ["#FFFFFF", 1]]) }, top); }
    const tot = layers.reduce((a, l) => a + l.v, 0), sc = tot > CAP ? CAP / tot : 1;
    m.layers = layers.map(l => ({ ...l, f: l.v * sc / CAP }));
    return m;
  };
  const cupSvg = (d, big) => {
    const m = cupModel(d), id = "c" + Math.abs(D.hash(d.n + (big ? "b" : ""))), Y0 = 160, HH = 142, yf = (f) => Y0 - f * HH * 0.94;
    let f0 = 0, rects = "";
    m.layers.forEach(l => { const f1 = f0 + l.f; rects += `<rect x="0" y="${yf(f1).toFixed(1)}" width="120" height="${(yf(f0) - yf(f1) + 0.6).toFixed(1)}" fill="${l.c}"/>`; f0 = f1; });
    const topY = yf(f0);
    const ice = m.ice ? [[30, 0.18, 14], [58, 0.12, -8], [80, 0.22, 10], [44, 0.4, -14], [70, 0.46, 6], [34, 0.62, 8], [62, 0.7, -10], [84, 0.58, 16]].filter(([, f]) => f < f0 - 0.06).map(([x, f, r]) => `<rect x="${x - 9}" y="${(yf(f) - 9).toFixed(1)}" width="18" height="18" rx="4" transform="rotate(${r} ${x} ${yf(f).toFixed(1)})" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-opacity=".7"/>`).join("") : "";
    const fizz = m.fizz ? Array.from({ length: 14 }, (_, i) => { const x = 22 + (i * 37) % 76, f = 0.08 + ((i * 53) % 80) / 100 * (f0 - 0.1); return `<circle cx="${x}" cy="${yf(f).toFixed(1)}" r="${1.4 + (i % 3) * 0.7}" fill="#fff" fill-opacity=".8" class="fz" style="animation-delay:${(i * 0.23).toFixed(2)}s"/>`; }).join("") : "";
    const wall = m.wall ? Array.from({ length: 7 }, (_, i) => `<path d="M${10 + i * 16} ${topY - 2} q 6 ${30 + (i % 3) * 14} -2 ${60 + (i % 2) * 30}" stroke="${m.wall}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>`).join("") : "";
    const top = m.top ? `<path d="M26 ${topY + 3} l10 -4 10 4 10 -4 10 4 10 -4 10 4 10 -4" stroke="${m.top}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : "";
    const dome = m.dome ? `<path d="M10 18 Q60 -22 110 18Z" fill="#fff" fill-opacity=".55" stroke="#C9BBA9" stroke-width="1.5"/><path d="M14 18 Q60 -8 106 18" fill="${m.layers[0]?.c || "#fff"}" fill-opacity=".35"/>` : `<rect x="8" y="12" width="104" height="7" rx="3.5" fill="#fff" fill-opacity=".7" stroke="#C9BBA9" stroke-width="1.5"/>`;
    return `<svg class="so-cup${big ? " big" : ""}" viewBox="0 -8 120 172" role="img" aria-label="${esc(d.n)}"><defs><clipPath id="${id}"><path d="M12 19 L108 19 L96 160 Q95 163 92 163 L28 163 Q25 163 24 160 Z"/></clipPath><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
      <path d="M60 -20 L72 60" stroke="${CC[d.c]?.c || "#D64614"}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
      <g clip-path="url(#${id})"><rect x="0" y="0" width="120" height="170" fill="#FCF8F2"/>${rects}${wall}${ice}${fizz}${top}<rect x="0" y="0" width="120" height="170" fill="url(#${id}g)"/></g>
      <path d="M12 19 L108 19 L96 160 Q95 163 92 163 L28 163 Q25 163 24 160 Z" fill="none" stroke="#C9BBA9" stroke-width="1.6"/>${dome}</svg>`;
  };
  // cup line guide (16 oz)
  const guideSvg = () => {
    const Y0 = 160, HH = 142, yf = (f) => Y0 - f * HH, xr = (f) => 96 + (108 - 96) * f;
    return `<svg class="so-guide" viewBox="0 0 250 176" role="img" aria-label="Panduan cawan"><path d="M12 19 L108 19 L96 160 Q95 163 92 163 L28 163 Q25 163 24 160 Z" fill="#fff" stroke="#C9BBA9" stroke-width="1.6"/>
      ${SOP.LINES.map(([, bm, enL, p, c]) => { const y = yf(p / 100), xl = 24 - (12 * p / 100); return `<line x1="${xl + 2}" y1="${y}" x2="${xr(p / 100) - 2}" y2="${y}" stroke="${c}" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/><circle cx="${xr(p / 100) + 6}" cy="${y}" r="3" fill="${c}"/><text x="${xr(p / 100) + 14}" y="${y + 4}" font-size="11.5" font-weight="800" fill="#1A1410">${esc(L(bm, enL))}</text>`; }).join("")}</svg>`;
  };
  const unitTxt = (q, u, x) => u === "pump" ? [`${q} pam`, `${q} pump${q > 1 ? "s" : ""}`] : u === "shot" ? [`${q} shot`, `${q} shot`] : u === "ml" ? [`${q} ml`, `${q} ml`] : u === "g" ? [`${q} g`, `${q} g`] : ["", ""];
  const pumps = (q) => `<span class="so-pumps">${Array.from({ length: Math.ceil(q) }, (_, i) => `<i class="${q - i < 1 ? "hf" : ""}">${ic("pump")}</i>`).join("")}</span>`;
  const stepHtml = (d, si, i, [q, u, k, x], n, variant) => {
    const key = `${d.n}|${si}|${i}`, done = V.tick?.[key];
    let col = "#C9BBA9", icon = "info", title = ["", ""], qty = "", sub = ["", ""];
    if (u === "act") { const a = SOP.ACT[k] || XA[k]; icon = a[2]; title = [a[0], a[1]]; if (x && SOP.ING[x]) { col = SOP.ING[x][4]; sub = [SOP.ING[x][0], SOP.ING[x][1]]; } else col = CC[d.c].c; }
    else if (u === "lid") { icon = "lid"; col = CC[d.c].c; title = x === "dome" ? ["Tutup dengan penutup dome", "Close with a dome lid"] : ["Tutup dengan penutup lid", "Close with a flat lid"]; sub = ["Letak straw. Siap!", "Add a straw. Done!"]; }
    else if (u === "ice") { icon = "ice"; col = "#8FC7DC"; title = ["Masukkan ais", "Add ice"]; }
    else if (u === "half") { icon = "jug"; col = SOP.ING[k][4]; title = [`${SOP.ING[k][0]} hingga separuh cawan`, `${SOP.ING[k][1]} up to half the cup`]; sub = ["Ikut garis separuh cawan", "Use the half-cup line"]; }
    else { const g = SOP.ING[k]; col = g[4]; icon = { pump: "pump", g: "scale", shot: "shot" }[u] || "jug";
      let nm = [g[0], g[1]]; if (k === "flav" && variant) { const f = variant.split(" ")[0], fe = { Hazelnut: ["Sirap hazelnut", "Hazelnut syrup"], Vanilla: ["Sirap vanilla", "Vanilla syrup"], Caramel: ["Sirap caramel", "Caramel syrup"] }[f]; if (fe) nm = fe; }
      title = nm; const ut = unitTxt(q, u, x); qty = tn(ut[0], ut[1]);
      if (u === "pump") sub = [`${x} ml setiap pam = ${Math.round(q * x * 10) / 10} ml`, `${x} ml per pump = ${Math.round(q * x * 10) / 10} ml`];
      if (x === "drizzle") sub = ["Untuk drizzle", "For the drizzle"]; }
    const light = /^#(F|E|D[9A-F])/i.test(col);
    return `<button class="so-step${done ? " done" : ""}" data-tick="${esc(key)}" style="--sc:${col}"><span class="so-n">${done ? ic("check") : n}</span><span class="so-ic${light ? " lt" : ""}">${ic(icon)}</span>
      <span class="so-tx"><b>${tn(title[0], title[1])}</b>${sub[0] ? `<small>${tn(sub[0], sub[1])}</small>` : ""}${u === "pump" ? pumps(q) : ""}</span>${qty ? `<span class="so-q">${qty}</span>` : ""}</button>`;
  };
  const vSopList = () => {
    const q = (V.sq || "").trim().toLowerCase(), c = V.sc || "";
    const list = SOP.DRINKS.filter(d => (!c || d.c === c) && (!q || [d.n, d.label || "", ...(d.v || [])].join(" ").toLowerCase().includes(q)));
    return `<h2 class="ph">${tn("SOP air", "Drink SOPs")}</h2><p class="sub">${tn("Cara buat setiap air ikut SOP Amber. Tekan air untuk tengok langkah demi langkah.", "How to make every drink the Amber way. Tap a drink for the step by step guide.")}</p>
      <label class="search pq so-sr">${ic("search")}<input id="sq" type="search" placeholder="${esc(L("Cari air...", "Search drinks..."))}" value="${esc(V.sq || "")}" autocomplete="off"></label>
      <div class="so-cats"><button class="${!c ? "on" : ""}" data-sc="" style="--cc:#1A1410">${tn("Semua", "All")}</button>${SOP.CATS.map(x => `<button class="${c === x.id ? "on" : ""}" data-sc="${x.id}" style="--cc:${x.c}"><i></i>${tn(x.bm, x.en)}</button>`).join("")}</div>
      ${!q && !c ? `<div class="so-tools"><button class="card so-tool" data-guide>${ic("cup")}<span><b>${tn("Panduan cawan", "Cup guide")}</b><small>${tn("4 garis pada cawan", "4 lines on the cup")}</small></span></button>
        ${SOP.PREP.map((p, i) => `<button class="card so-tool" data-prep="${i}" style="--cc:${CC[p.c].c}">${ic(p.st.length ? "blend" : "jug")}<span><b>${tn(p.n, p.en || p.n)}</b><small>${tn("Sediakan awal", "Prep ahead")}</small></span></button>`).join("")}</div>` : ""}
      ${SOP.CATS.filter(x => !c || x.id === c).map(x => { const ds = list.filter(d => d.c === x.id); return ds.length ? `<h4><i class="so-dot" style="background:${x.c}"></i>${tn(x.bm, x.en)}<span class="so-cnt">${ds.length}</span></h4><div class="so-grid">${ds.map(d => `<button class="so-card" data-sop="${esc(d.n)}" style="--cc:${x.c}"><span class="so-ph"><img src="../img/sm/${d.img}.webp" alt="" loading="lazy"></span><b translate="no">${esc(d.label || d.n)}</b><small>${tn(`${stagesOf(d).reduce((a, s) => a + s[1].length, 0)} langkah`, `${stagesOf(d).reduce((a, s) => a + s[1].length, 0)} steps`)}${d.dome ? " · dome" : ""}</small>${d.off ? `<span class="so-off">${tn("Bukan menu", "Not on menu")}</span>` : ""}</button>`).join("")}</div>` : ""; }).join("") || `<div class="card empty">${tn(`Tiada air "${V.sq}"`, `No drink "${V.sq}"`)}</div>`}`;
  };
  const vSopOne = () => {
    const d = V.prep != null ? SOP.PREP[V.prep] : SOP.byName(V.sop), cc = CC[d.c], variant = d.v ? d.v[V.sv || 0] : null;
    const st = stagesOf(d), total = st.reduce((a, s) => a + s[1].length, 0), done = st.reduce((a, [, s], si) => a + s.filter((_, i) => V.tick?.[`${d.n}|${si}|${i}`]).length, 0);
    const ings = {}; st.forEach(([, s]) => s.forEach(([q, u, k, x]) => { if (["act", "lid", "ice"].includes(u) || !SOP.ING[k]) return; const key = k + u; (ings[key] ||= { k, u, q: 0, x })["q"] += u === "half" ? 0 : q; }));
    let n = 0;
    return `<button class="pb-back" data-sopback>${ic("back")}${tn("Semua SOP", "All SOPs")}</button>
      <section class="so-hero" style="--cc:${cc.c}"><div class="so-ht"><span class="so-catl">${tn(cc.bm, cc.en)}</span><h1 translate="no">${esc(variant || d.label || d.n)}</h1>
        <div class="so-chips">${isPrep(d) ? "" : `<span>${ic("cup")}16 oz</span><span>${ic("lid")}${d.dome ? "Dome" : "Lid"}</span>`}${total ? `<span>${ic("list")}${tn(`${total} langkah`, `${total} steps`)}</span>` : ""}</div></div>
        ${isPrep(d) ? `<span class="so-hcup prep">${ic(d.st.length ? "blend" : "jug")}</span>` : `<span class="so-hcup">${cupSvg(d, 1)}</span>`}</section>
      ${d.v ? `<div class="so-vars">${d.v.map((v, i) => `<button class="${(V.sv || 0) === i ? "on" : ""}" data-sv="${i}" translate="no">${esc(v.split(" ")[0])}</button>`).join("")}</div>` : ""}
      ${Object.keys(ings).length ? `<section class="card so-ing"><h3>${ic("list")}${tn("Bahan", "Ingredients")}</h3><div class="so-pills">${Object.values(ings).map(g => { const ut = unitTxt(Math.round(g.q * 100) / 100, g.u, g.x); let nm = SOP.ING[g.k]; if (g.k === "flav" && variant) nm = [`Sirap ${variant.split(" ")[0].toLowerCase()}`, `${variant.split(" ")[0]} syrup`]; return `<span class="so-pill"><i style="background:${SOP.ING[g.k][4]}"></i>${tn(nm[0], nm[1])}<b>${g.u === "half" ? tn("separuh cawan", "half cup") : tn(ut[0], ut[1])}</b></span>`; }).join("")}</div></section>` : ""}
      ${total ? `<div class="so-prog"><span style="width:${Math.round(done / total * 100)}%"></span></div><div class="so-pl"><small>${tn(`${done}/${total} langkah siap`, `${done}/${total} steps done`)}</small>${done ? `<button class="btn ghost sm" data-tickreset>${ic("reset")}${tn("Mula semula", "Start again")}</button>` : ""}</div>` : ""}
      ${st.map(([s, steps], si) => `<section class="so-stage"><h4><span class="so-sn">${si + 1}</span>${tn(SOP.ST[s][0], SOP.ST[s][1])}</h4><div class="so-steps">${steps.map((x, i) => stepHtml(d, si, i, x, ++n, variant)).join("")}</div></section>`).join("")}
      ${done === total && total ? `<div class="so-done">${ic("check")}<b>${tn("Siap! Hidang dengan senyuman.", "Done! Serve with a smile.")}</b></div>` : ""}
      ${d.tip ? `<div class="note so-tip">${ic("info")}<span>${tn(d.tip[0], d.tip[1])}</span></div>` : ""}
      ${isPrep(d) ? "" : `<section class="card so-gd"><h3>${ic("cup")}${tn("Garis cawan 16 oz", "16 oz cup lines")}</h3>${guideSvg()}</section>`}`;
  };
  const vSop = () => V.sop || V.prep != null ? vSopOne() : vSopList();


  // ---------- shop: open/close checklist, cash-up, waste (21 Dec) ----------
  const OP = window.AMBER_OPS;
  const hmT = (t) => { const d = new Date(t + 8 * 3600e3); let h = d.getUTCHours(); const m = String(d.getUTCMinutes()).padStart(2, "0"); const pm = h >= 12; h = h % 12 || 12; return `${h}:${m} ${en() ? (pm ? "pm" : "am") : (pm ? "ptg" : "pg")}`; };
  const nmOf = (id) => H().staff.find(x => x.id === id)?.name || id;
  const ring = (t, n, c) => { const r = 22, C = 2 * Math.PI * r, f = n ? t / n : 0; return `<svg class="ck-ring" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--paper2)" stroke-width="6"/>${t ? "" : "<!--"}<circle cx="27" cy="27" r="${r}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 27 27)"/>${t ? "" : "-->"}<text x="27" y="31" text-anchor="middle">${t}/${n}</text></svg>`; };
  const rmS = (n) => "RM " + (Math.round(n * 100) / 100).toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const vShop = () => {
    if (V.ck) return vCk(V.ck);
    if (V.cash) return vCash();
    if (V.mout) return vOut();
    if (V.loy) return vLoy();
    const s = who(), br = s.br, d = OP.today(), o = OP.ckProg(br, d, "open"), c = OP.ckProg(br, d, "close"), cs = OP.cash(br, d), df = OP.cashDiff(cs);
    const wt = OP.wastes().filter(w => w.br === br && D.dayKey(new Date(w.t + 8 * 3600e3)) === d), nOut = D.APP_MENU.filter(m => OP.isOut(br, m.name)).length;
    const card = (k, p, title, sub) => `<button class="card shop-c${p.done ? " done" : ""}" data-ckopen="${k}">${ring(p.t, p.n, p.done ? "var(--ok)" : "var(--org)")}<span class="shop-t"><b>${title}</b><small>${p.done ? tn(`Siap ${hmT(p.at)} · ${nmOf(p.by)}`, `Done ${hmT(p.at)} · ${nmOf(p.by)}`) : p.t ? tn(`${p.n - p.t} lagi`, `${p.n - p.t} to go`) : sub}</small></span>${p.done ? `<span class="chip ok">${ic("check")}${tn("Siap", "Done")}</span>` : ic("right")}</button>`;
    return `<h2 class="ph">${tn(`Kedai ${BR[br].name}`, `${BR[br].name} shop`)}</h2><p class="sub">${tn(dayL(HR.today()), dayL(HR.today()))} · ${tn("dikongsi live dengan Admin", "shared live with Admin")} <span class="shlv ${OP.status === "live" ? "" : "off"}"></span></p>
      <div class="shop-g">${card("open", o, L("Checklist buka kedai", "Opening checklist"), L("Buat sebelum 5:00 ptg", "Do before 5:00 pm"))}${card("close", c, L("Checklist tutup kedai", "Closing checklist"), L("Buat selepas kedai tutup", "Do after closing"))}
      <button class="card shop-c${cs ? " done" : ""}" data-cashopen><span class="shop-i">${ic("cash")}</span><span class="shop-t"><b>${L("Tunai harian", "Daily cash-up")}</b><small>${cs ? tn(`Dikira ${hmT(cs.t)} · ${nmOf(cs.by)}`, `Counted ${hmT(cs.t)} · ${nmOf(cs.by)}`) : tn("Kira duit laci selepas tutup", "Count the drawer after closing")}</small></span>${cs ? `<span class="chip ${Math.abs(df) <= 1 ? "ok" : df < 0 ? "crit" : "warn"}">${Math.abs(df) <= 1 ? tn("Ngam", "Matches") : tn(`${df < 0 ? "Kurang" : "Lebih"} ${rmS(Math.abs(df))}`, `${df < 0 ? "Short" : "Over"} ${rmS(Math.abs(df))}`)}</span>` : ic("right")}</button>
      <button class="card shop-c" data-waste><span class="shop-i w">${ic("trash")}</span><span class="shop-t"><b>${L("Rekod sisa", "Log waste")}</b><small>${wt.length ? tn(`${wt.length} rekod hari ini`, `${wt.length} today`) : tn("Air dibuang atau bahan rosak", "Drinks thrown away or spoiled stock")}</small></span>${ic("plus")}</button>
      ${(() => { const P = OP.promo(), n = Math.max(1, Math.min(20, +P.n || 3)); return P.on ? `<div class="card shop-c" role="note"><span class="shop-i k">${ic("star")}</span><span class="shop-t"><b>${tn(`Promo: beli ${n}, percuma 1`, `Promo: buy ${n}, get 1 free`)}</b><small>${tn(`Dalam satu order, setiap air ke-${n + 1} percuma (air paling murah). App kira sendiri, order WhatsApp tunjuk air percuma.`, `In one order, every drink no. ${n + 1} is free (the cheapest). The app works it out and the WhatsApp order shows the free drink.`)}</small></span></div>` : ""; })()}
      <button class="card shop-c" data-moutopen><span class="shop-i m">${ic("box")}</span><span class="shop-t"><b>${L("Air habis hari ini", "Sold out today")}</b><small>${nOut ? tn(`${nOut} air ditanda habis`, `${nOut} drinks marked sold out`) : tn("Tanda air yang dah habis, app terus ikut", "Mark drinks that ran out, the app follows")}</small></span>${nOut ? `<span class="chip warn">${nOut}</span>` : ic("right")}</button></div>
      ${wt.length ? `<section class="card pc-sec"><h3>${ic("trash")}${L("Sisa hari ini", "Waste today")}</h3>${wt.map(w => `<div class="ws-r"><span><b translate="no">${esc(w.name)}</b><small>${tn(`${w.q} ${w.kind === "drink" ? "cawan" : "pek"} · ${OP.WHY[w.why]?.[0] || w.why} · ${nmOf(w.by)} · ${hmT(w.t)}`, `${w.q} ${w.kind === "drink" ? "cups" : "packs"} · ${OP.WHY[w.why]?.[1] || w.why} · ${nmOf(w.by)} · ${hmT(w.t)}`)}</small></span><b class="num">${rmS(w.cost)}</b></div>`).join("")}</section>` : ""}
      <p class="sub" style="text-align:center;margin-top:14px">${L("Semua yang ditanda di sini terus nampak pada bos dan supervisor.", "Everything you tick here shows straight away to the boss and supervisor.")}</p>`;
  };
  const vLoy = () => {
    const N = OP.LOY_N, rec = V.lrec, bal = rec ? rec.s - N * rec.r : 0, free = Math.floor(bal / N), r = bal % N, ok = !!OP.phoneDigits(V.lph);
    const hist = rec ? Object.values(rec.h || {}).sort((a, b) => b.t - a.t).slice(0, 6) : [];
    return `<button class="pb-back" data-ckback>${ic("back")}<span>${tn("Kedai", "Shop")}</span></button>
      <h2 class="ph">${L("Kad cop pelanggan", "Customer stamp card")}</h2><p class="sub">${L("Setiap cawan yang dibayar = 1 cop. 10 cop = 1 air percuma. Nombor telefon ada dalam mesej WhatsApp order.", "Every paid cup = 1 stamp. 10 stamps = 1 free drink. The phone number is in the WhatsApp order message.")}</p>
      <section class="card pc-sec ly-f"><label class="ly-l"><span>${L("Nombor telefon pelanggan", "Customer phone number")}</span><input id="lph" type="tel" inputmode="tel" autocomplete="off" placeholder="012-345 6789" value="${esc(V.lph || "")}"></label>
        <button class="btn pri" data-lyfind ${ok && !V.lbusy ? "" : "disabled"}>${ic("search")}${L("Semak", "Check")}</button></section>
      ${rec ? `<section class="card pc-sec ly-c"><div class="ly-h"><b class="num">${free ? N : r}<small>/${N}</small></b><span>${free ? tn(`${free} air percuma sedia ditebus`, `${free} free drink${free > 1 ? "s" : ""} ready`) : tn(`${N - r} cop lagi untuk air percuma`, `${N - r} more stamps to a free drink`)}</span></div>
        <div class="ly-bar">${Array.from({ length: N }, (_, j) => `<i class="${j < (free ? N : r) ? "f" : ""}${j === N - 1 ? " g" : ""}"></i>`).join("")}</div>
        <div class="ly-add"><span>${L("Cawan dibayar", "Cups paid")}</span><div class="step"><button data-lq="-1" aria-label="-">−</button><b class="num ly-q">${V.lq || 1}</b><button data-lq="1" aria-label="+">+</button></div></div>
        <button class="btn pri lg" data-lyadd ${V.lbusy ? "disabled" : ""}>${ic("plus")}${tn(`Tambah ${V.lq || 1} cop`, `Add ${V.lq || 1} stamp${(V.lq || 1) > 1 ? "s" : ""}`)}</button>
        ${free ? `<button class="btn sec lg ly-r" data-lyred ${V.lbusy ? "disabled" : ""}>${ic("check")}${L("Tebus 1 air percuma", "Redeem 1 free drink")}</button>` : ""}
        ${hist.length ? `<div class="ly-hi">${hist.map(h => `<div><span>${h.x ? tn("Tebus air percuma", "Redeemed free drink") : tn(`+${h.a} cop`, `+${h.a} stamps`)}</span><small>${esc(nmOf(h.by))} · ${esc(BR[h.br]?.name || "")} · ${dayL(new Date(h.t + 8 * 3600e3))} ${hmT(h.t)}</small></div>`).join("")}</div>` : ""}
      </section>` : ""}`;
  };
  const loyFind = async () => { const k = await OP.loyKey(V.lph); if (!k) return; V.lbusy = 1; rr(); try { V.lrec = await OP.loyGet(k); V.lk = k; } catch { toast(L("Tak dapat sambung. Cuba lagi.", "Couldn't connect. Try again."), "alert"); } V.lbusy = 0; rr(); };
  const vOut = () => {
    const br = who().br;
    return `<button class="pb-back" data-ckback>${ic("back")}<span>${tn("Kedai", "Shop")}</span></button>
      <h2 class="ph">${L("Air habis hari ini", "Sold out today")}</h2><p class="sub">${tn(`Tekan air yang dah habis di ${BR[br].name}. Pelanggan tak boleh pesan dalam app sampai tengah malam, esok ia kembali sendiri.`, `Tap drinks that have run out at ${BR[br].name}. Customers can't order them in the app until midnight; they come back by themselves tomorrow.`)}</p>
      <div class="mo-l">${D.APP_MENU.map(({ img, name }) => { const o = OP.isOut(br, name); return `<button class="card mo-r${o ? " on" : ""}" data-mo="${esc(name)}" aria-pressed="${o}"><img src="../img/sm/${img}.webp" alt="" loading="lazy"><b translate="no">${esc(name)}</b>${o ? `<span class="chip warn">${tn("Habis", "Sold out")}</span>` : ""}<span class="tog"><i></i></span></button>`; }).join("")}</div>`;
  };
  const vCk = (kind) => {
    const s = who(), br = s.br, d = OP.today(), p = OP.ckProg(br, d, kind), c = p.c || {}, all = p.t === p.n;
    return `<button class="pb-back" data-ckback>${ic("back")}<span>${tn("Kedai", "Shop")}</span></button>
      <h2 class="ph">${kind === "open" ? L("Checklist buka kedai", "Opening checklist") : L("Checklist tutup kedai", "Closing checklist")}</h2><p class="sub">${tn(`${BR[br].name} · ${dayL(HR.today())}`, `${BR[br].name} · ${dayL(HR.today())}`)}</p>
      <div class="so-prog ck-pr"><span style="width:${Math.round(p.t / p.n * 100)}%"></span></div><div class="so-pl"><small>${tn(`${p.t}/${p.n} siap`, `${p.t}/${p.n} done`)}</small></div>
      <div class="ck-l">${OP.CK[kind].map(([id, bm, e], i) => { const t = (c.tick || {})[id]; return `<button class="ck-i${t ? " on" : ""}" data-ck="${kind}|${id}" ${p.done ? "disabled" : ""}><span class="ck-b">${t ? ic("check") : `<i>${i + 1}</i>`}</span><span class="ck-tx"><b>${tn(bm, e)}</b>${t ? `<small>${tn(`${nmOf(t.by)} · ${hmT(t.t)}`, `${nmOf(t.by)} · ${hmT(t.t)}`)}</small>` : ""}</span></button>`; }).join("")}</div>
      ${p.done ? `<div class="so-done">${ic("check")}<b>${tn(`Siap ${hmT(p.at)} oleh ${nmOf(p.by)}`, `Done ${hmT(p.at)} by ${nmOf(p.by)}`)}</b></div><button class="btn ghost sm" data-ckreopen="${kind}" style="margin:6px auto 0;display:flex">${ic("swap")}${L("Buka semula", "Reopen")}</button>`
        : `<button class="btn pri lg ck-go" data-ckdone="${kind}" ${all ? "" : "disabled"}>${ic("check")}${all ? (kind === "open" ? L("Kedai sedia dibuka", "Shop is ready to open") : L("Kedai dah ditutup", "Shop is closed")) : tn(`Tanda semua dulu (${p.n - p.t} lagi)`, `Tick everything first (${p.n - p.t} left)`)}</button>`}`;
  };
  const vCash = () => {
    const s = who(), br = s.br, d = OP.today(), cs = OP.cash(br, d);
    V.cf ||= cs ? JSON.parse(JSON.stringify(cs)) : { n: {}, coins: "", float: OP.lastFloat(br), pos: "", qr: "", note: "" };
    const f = V.cf, cnt = OP.counted(f), df = OP.cashDiff(f), ready = f.pos !== "" && f.pos != null;
    return `<button class="pb-back" data-cashback>${ic("back")}<span>${tn("Kedai", "Shop")}</span></button>
      <h2 class="ph">${L("Tunai harian", "Daily cash-up")}</h2><p class="sub">${tn(`${BR[br].name} · ${dayL(HR.today())}. Kira semua duit dalam laci selepas tutup.`, `${BR[br].name} · ${dayL(HR.today())}. Count all the cash in the drawer after closing.`)}</p>
      <section class="card cs-n">${OP.NOTES.map(v => `<div class="cs-r"><span class="cs-v">RM${v}</span><div class="step"><button data-cn="${v}|-1" aria-label="-">−</button><input inputmode="numeric" data-cnv="${v}" value="${+(f.n[v] || 0) || ""}" placeholder="0" aria-label="RM${v}"><button data-cn="${v}|1" aria-label="+">+</button></div><b class="num">${rmS(v * (+(f.n[v] || 0)))}</b></div>`).join("")}
        <div class="cs-r"><span class="cs-v">${tn("Syiling", "Coins")}</span><label class="cs-in">RM<input inputmode="decimal" data-cf="coins" value="${esc(f.coins)}" placeholder="0.00"></label><b class="num">${rmS(+f.coins || 0)}</b></div>
        <div class="cs-tot"><span>${tn("Jumlah dalam laci", "Total in drawer")}</span><b class="num">${rmS(cnt)}</b></div></section>
      <section class="card cs-f">
        <label><span>${tn("Duit awal (float) pagi tadi", "Opening float")}</span><span class="cs-in">RM<input inputmode="decimal" data-cf="float" value="${esc(f.float)}"></span></label>
        <label><span>${tn("Jualan TUNAI ikut POS", "CASH sales in POS")}<small>${tn("Dari laporan tutup POS (Z-report)", "From the POS closing report (Z-report)")}</small></span><span class="cs-in">RM<input inputmode="decimal" data-cf="pos" value="${esc(f.pos)}" placeholder="0.00"></span></label>
        <label><span>${tn("Jualan QR (DuitNow)", "QR sales (DuitNow)")}<small>${tn("Pilihan, untuk rekod", "Optional, for the record")}</small></span><span class="cs-in">RM<input inputmode="decimal" data-cf="qr" value="${esc(f.qr)}" placeholder="0.00"></span></label>
        <label class="cs-note"><span>${tn("Nota", "Note")}</span><input data-cf="note" value="${esc(f.note)}" placeholder="${esc(L("contoh: tukar duit RM50 dengan kedai sebelah", "e.g. changed RM50 with the shop next door"))}"></label></section>
      <section class="card cs-res ${!ready ? "" : Math.abs(df) <= 1 ? "ok" : df < 0 ? "crit" : "warn"}" id="csres">${cashRes(f)}</section>
      <button class="btn pri lg ck-go" data-cashsave ${ready ? "" : "disabled"}>${ic("check")}${cs ? L("Kemas kini", "Update") : L("Simpan kiraan", "Save count")}</button>`;
  };
  const cashRes = (f) => { const cnt = OP.counted(f), df = OP.cashDiff(f), ready = f.pos !== "" && f.pos != null;
    if (!ready) return `<b>${tn("Masukkan jualan tunai POS untuk semak", "Enter POS cash sales to check")}</b>`;
    return `<div><small>${tn(`Sepatutnya ${rmS((+f.float || 0) + (+f.pos || 0))} (float + jualan tunai)`, `Should be ${rmS((+f.float || 0) + (+f.pos || 0))} (float + cash sales)`)}</small><b>${Math.abs(df) <= 1 ? tn("Ngam! Tunai sama dengan POS", "Matches! Cash agrees with POS") : tn(`${df < 0 ? "Kurang" : "Lebih"} ${rmS(Math.abs(df))}`, `${df < 0 ? "Short by" : "Over by"} ${rmS(Math.abs(df))}`)}</b></div><span class="num">${rmS(cnt)}</span>`; };
  const wasteSheet = () => {
    const W = V.ws ||= { kind: "drink", name: "", q: 1, why: "salah" }, drinks = Object.keys(D.RPRICE), items = D.ITEMS.filter(i => !i.am);
    sheet(`<div class="sh"><h3>${L("Rekod sisa", "Log waste")}</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div><div class="sb ws-f">
      <div class="seg ws-k" role="group">${[["drink", L("Air dibuang", "Drink thrown away")], ["item", L("Bahan rosak", "Spoiled stock")]].map(([k, t]) => `<button data-wk="${k}" aria-pressed="${W.kind === k}">${t}</button>`).join("")}</div>
      <label class="fld"><span>${W.kind === "drink" ? L("Air apa?", "Which drink?") : L("Bahan apa?", "Which item?")}</span><select id="wsN">${(W.kind === "drink" ? drinks.map(n => [n, n]) : items.map(i => [i.code, `${i.name} (${i.pack})`])).map(([v, t]) => `<option value="${esc(v)}" ${W.name === v ? "selected" : ""} translate="no">${esc(t)}</option>`).join("")}</select></label>
      <label class="fld"><span>${W.kind === "drink" ? L("Berapa cawan?", "How many cups?") : L("Berapa pek? (separuh = 0.5)", "How many packs? (half = 0.5)")}</span><div class="step ws-q"><button data-wq="-1">−</button><b class="num" id="wsQ">${W.q}</b><button data-wq="1">+</button></div></label>
      <div class="fld"><span>${L("Sebab", "Reason")}</span><div class="ws-why">${Object.entries(OP.WHY).filter(([k]) => W.kind === "drink" ? k !== "luput" : !["salah", "pulang"].includes(k)).map(([k, [b, e]]) => `<button class="${W.why === k ? "on" : ""}" data-wy="${k}">${tn(b, e)}</button>`).join("")}</div></div>
      <button class="btn pri lg" data-wsave>${ic("check")}${L("Simpan", "Save")}</button></div>`);
  };

  // ---------- render ----------
  const TABS = [["home", "Utama", "home"], ["syif", "Syif", "cal"], ["kedai", "Kedai", "store"], ["sop", "SOP", "cup"], ["kelas", "Kelas", "book"], ["mohon", "Mohon", "file"]];
  const render = () => {
    const m = $("#pv");
    const lo = $("#plogout"); if (lo) lo.hidden = !who();
    if (!who()) { close(); m.innerHTML = vPick(); $("#ptab").hidden = true; return; }
    $("#ptab").hidden = false;
    const pend = H().swaps.filter(w => w.to === me && w.st === "minta").length;
    $("#ptab").innerHTML = TABS.map(([id, t, i]) => `<button class="${V.tab === id ? "on" : ""}" data-tab="${id}">${ic(i)}<span>${t}</span>${id === "home" && pend ? `<span class="pip">${pend}</span>` : ""}</button>`).join("");
    m.innerHTML = `<div class="view ${V.still ? "still" : "fade"}">${V.tab === "syif" ? vShifts() : V.tab === "kedai" ? vShop() : V.tab === "sop" ? vSop() : V.tab === "kelas" ? vClass() : V.tab === "mohon" ? vReq() : vHome()}</div>`;
  };
  const tm = (v) => { const [h, mm] = (v || "0:0").split(":").map(Number); return h + mm / 60; };

  const rr = () => { const y = window.scrollY; V.still = 1; render(); V.still = 0; window.scrollTo(0, y); };
  document.addEventListener("input", (e) => {
    const ct = e.target;
    if (ct.dataset.cnv || ct.dataset.cf) { const f = V.cf; if (!f) return; if (ct.dataset.cnv) f.n[ct.dataset.cnv] = Math.max(0, parseInt(ct.value, 10) || 0); else f[ct.dataset.cf] = ct.value.replace(",", ".");
      const sel = ct.dataset.cnv ? `[data-cnv="${ct.dataset.cnv}"]` : `[data-cf="${ct.dataset.cf}"]`, pos = ct.selectionStart; rr(); const n = $(sel); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } return; } if (e.target.id === "lph") { V.lph = e.target.value; V.lrec = null; const b = $("[data-lyfind]"); if (b) b.disabled = !OP.phoneDigits(V.lph); $(".ly-c")?.remove(); return; } if (e.target.id === "sq") { V.sq = e.target.value; const pos = e.target.selectionStart; rr(); const n = $("#sq"); n.focus(); n.setSelectionRange(pos, pos); return; } if (e.target.id === "pq") { V.pq = e.target.value; const pos = e.target.selectionStart; rr(); const n = $("#pq"); n.focus(); n.setSelectionRange(pos, pos); } });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button,[data-tab]"); if (!t) return;
    const s = who();
    if (t.matches("[data-pb]")) { if (GU.devBr()) return; V.pb = t.dataset.pb; V.pq = ""; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-adm]")) { V.pinFor = "__adm"; V.pin = ""; V.pinBad = 0; render(); window.scrollTo(0, 0); lockWatch("__adm"); return; }
    if (t.matches("[data-admoff]")) { SS.removeItem(ADMKEY); me = ""; SS.removeItem(MEKEY); LG.drop(); V.tab = "home"; V.pick = 0; toast(L("Keluar mod admin", "Left admin mode")); render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-me]")) { const id = t.dataset.me; if (LG.on && !admMode() && !HR.hasPin(id)) { toast(L(...LG.why("none")), "alert"); LG.state(); return; } if (!HR.hasPin(id) || admMode()) { me = id; SS.setItem(MEKEY, me); V.tab = "home"; render(); window.scrollTo(0, 0); return; } V.pinFor = id; V.pin = ""; V.pinBad = 0; render(); window.scrollTo(0, 0); lockWatch(id); return; }
    if (t.matches("[data-pinback]")) { V.pinFor = null; render(); return; }
    if (t.matches("[data-key]")) { if ((V.lockUntil || 0) > Date.now()) return; const k = t.dataset.key; V.pinBad = 0;
      if (k === "del") V.pin = (V.pin || "").slice(0, -1); else if ((V.pin || "").length < PLEN()) V.pin = (V.pin || "") + k;
      if (V.pin.length === PLEN() && V.pinFor === "__adm") {
        const p = V.pin; V.still = 1; render(); V.still = 0;
        (LG.on ? LG.signIn("__boss", p).then(j => { if (j.ok && V.pinFor !== "__adm") { LG.drop(); return []; } return [j.ok && j.user.role === "boss", j.ok && j.user.role === "dev"]; }) : Promise.all([HR.checkPin("__admin", p), HR.checkPin("__dev", p)])).then(([a, d]) => {
          if (V.pinFor !== "__adm") return;
          if (a || d) { if (!LG.on) GU.clear("__adm"); SS.setItem(ADMKEY, a ? "admin" : "dev"); V.pinFor = null; V.pin = ""; V.tries = 0; render(); window.scrollTo(0, 0); toast(L("Mod admin aktif. Tekan mana-mana nama.", "Admin mode on. Tap any name.")); return; }
          pinFail("__adm"); });
        return;
      }
      if (V.pin.length === PLEN() && V.pinFor !== "__adm") {
        const id = V.pinFor, p = V.pin; V.still = 1; render(); V.still = 0;
        (LG.on ? LG.signIn(id, p).then(j => { if (j.ok && V.pinFor !== id) { LG.drop(); return false; } return j.ok; }) : HR.checkPin(id, p)).then(ok => {
          if (V.pinFor !== id) return;
          if (ok) { if (!LG.on) GU.clear(id); me = id; SS.setItem(MEKEY, me); V.pinFor = null; V.pin = ""; V.tries = 0; V.tab = "home"; render(); window.scrollTo(0, 0); toast(L(`Selamat datang, ${who().name}!`, `Welcome, ${who().name}!`)); return; }
          pinFail(id); });
        return;
      }
      V.still = 1; render(); V.still = 0; return; }
    if (t.matches("[data-switch]") || t.matches("[data-logout]")) { V.pb = who()?.br; me = ""; SS.removeItem(MEKEY); if (!admMode()) LG.drop(); V.tab = "home"; V.pick = 0; V.pinFor = null; render(); window.scrollTo(0, 0); toast(L("Anda dah log keluar", "You are signed out")); return; }
    if (t.matches("[data-ckopen]")) { V.ck = t.dataset.ckopen; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-ckback]") || t.matches("[data-cashback]")) { V.ck = null; V.cash = 0; V.mout = 0; V.loy = 0; V.lrec = null; V.lph = ""; V.lq = 1; V.cf = null; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-ck]")) { const [kind, id] = t.dataset.ck.split("|"), d = OP.today(), c = OP.ck(who().br, d, kind), was = !!(c && c.tick && c.tick[id]); OP.tick(who().br, d, kind, id, me, !was); if (navigator.vibrate) navigator.vibrate(12); rr(); return; }
    if (t.matches("[data-ckdone]")) { const k = t.dataset.ckdone; OP.finish(who().br, OP.today(), k, me).then(ok => { if (!ok) toast(L("Talian lemah: disimpan dalam telefon, cuba lagi nanti", "Weak signal: saved on this phone, try again later"), "alert"); }); logAdmin(`Checklist ${k === "open" ? "buka" : "tutup"} kedai siap (${BR[who().br].name})`, `${k === "open" ? "Opening" : "Closing"} checklist done (${BR[who().br].name})`); toast(k === "open" ? L("Kedai sedia. Selamat berniaga!", "Shop ready. Have a great shift!") : L("Terima kasih! Jangan lupa tunai harian.", "Thanks! Don't forget the cash-up.")); rr(); return; }
    if (t.matches("[data-ckreopen]")) { OP.reopen(who().br, OP.today(), t.dataset.ckreopen); rr(); return; }
    if (t.matches("[data-loyopen]")) { V.loy = 1; V.lrec = null; V.lph = ""; V.lq = 1; render(); window.scrollTo(0, 0); setTimeout(() => $("#lph")?.focus(), 60); return; }
    if (t.matches("[data-lyfind]")) { loyFind(); return; }
    if (t.matches("[data-lq]")) { V.lq = Math.max(1, Math.min(20, (V.lq || 1) + +t.dataset.lq)); rr(); return; }
    if (t.matches("[data-lyadd]") || t.matches("[data-lyred]")) { const red = t.matches("[data-lyred]"), q = V.lq || 1; V.lbusy = 1; rr();
      OP.loyChange(V.lk, red ? 0 : q, red, me, who().br).then(res => { V.lbusy = 0; if (res.ok) { V.lrec = { s: res.s, r: res.r, h: res.h }; V.lq = 1; toast(red ? (en() ? "Free drink redeemed" : "Air percuma ditebus") : (en() ? `${q} stamps added` : `${q} cop ditambah`)); if (navigator.vibrate) navigator.vibrate(20); } else toast(res.why === "nofree" ? (en() ? "No free drink yet" : "Belum cukup 10 cop") : (en() ? "Couldn't save. Try again." : "Tak dapat simpan. Cuba lagi."), "alert"); rr(); });
      return; }
    if (t.matches("[data-moutopen]")) { V.mout = 1; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-mo]")) { const n = t.dataset.mo, br = who().br, on = !OP.isOut(br, n); OP.setOut(br, n, on); rr(); toast(on ? (en() ? `${n} marked sold out` : `${n} ditanda habis`) : (en() ? `${n} is back on` : `${n} ada semula`)); return; }
    if (t.matches("[data-cashopen]")) { V.cash = 1; V.cf = null; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-cn]")) { const [v, dlt] = t.dataset.cn.split("|"); V.cf.n[v] = Math.max(0, (+(V.cf.n[v] || 0)) + +dlt); rr(); return; }
    if (t.matches("[data-cashsave]")) { const f = V.cf, v = { n: Object.fromEntries(Object.entries(f.n).filter(([, x]) => +x > 0).map(([k, x]) => [k, +x])), coins: +f.coins || 0, float: +f.float || 0, pos: +f.pos || 0, qr: +f.qr || 0, note: (f.note || "").trim(), by: me, t: Date.now() };
      OP.saveCash(who().br, OP.today(), v).then(ok => { if (!ok) toast(L("Talian lemah: disimpan dalam telefon, cuba lagi nanti", "Weak signal: saved on this phone, try again later"), "alert"); });
      const df = OP.cashDiff(v); logAdmin(`Tunai harian ${BR[who().br].name}: ${Math.abs(df) <= 1 ? "ngam" : (df < 0 ? "kurang " : "lebih ") + rmS(Math.abs(df))}`, `Cash-up ${BR[who().br].name}: ${Math.abs(df) <= 1 ? "matches" : (df < 0 ? "short " : "over ") + rmS(Math.abs(df))}`);
      V.cash = 0; V.cf = null; render(); window.scrollTo(0, 0); toast(L("Kiraan tunai disimpan", "Cash count saved")); return; }
    if (t.matches("[data-waste]")) { V.ws = null; wasteSheet(); return; }
    if (t.matches("[data-wk]")) { V.ws.kind = t.dataset.wk; V.ws.name = ""; V.ws.q = 1; V.ws.why = t.dataset.wk === "drink" ? "salah" : "basi"; wasteSheet(); return; }
    if (t.matches("[data-wq]")) { V.ws.name = $("#wsN").value; const st = V.ws.kind === "drink" ? 1 : 0.5; V.ws.q = Math.max(st, Math.round((V.ws.q + st * +t.dataset.wq) * 2) / 2); $("#wsQ").textContent = V.ws.q; return; }
    if (t.matches("[data-wy]")) { V.ws.name = $("#wsN").value; V.ws.why = t.dataset.wy; wasteSheet(); return; }
    if (t.matches("[data-wsave]")) { const W = V.ws, n = $("#wsN").value, it = D.ITEMS.find(i => i.code === n), cost = W.kind === "drink" ? OP.drinkCost(n) * W.q : (it ? it.cost * W.q : 0);
      OP.addWaste({ br: who().br, t: Date.now(), by: me, kind: W.kind, name: W.kind === "drink" ? n : it.name, code: W.kind === "drink" ? "" : n, q: W.q, why: W.why, cost: Math.round(cost * 100) / 100 });
      logAdmin(`Sisa: ${W.q} ${W.kind === "drink" ? "cawan " + n : "pek " + it.name} (${OP.WHY[W.why][0]})`, `Waste: ${W.q} ${W.kind === "drink" ? "cups " + n : "packs " + it.name} (${OP.WHY[W.why][1]})`);
      close(); V.ws = null; rr(); toast(L("Sisa direkod. Terima kasih jujur!", "Waste logged. Thanks for being honest!")); return; }
    if (t.matches("[data-tab]")) { if (t.dataset.tab === "kedai") { V.ck = null; V.cash = 0; V.cf = null; } if (t.dataset.tab !== "syif" || V.tab === "syif") V.pick = 0; if (V.tab === "sop" && t.dataset.tab === "sop") { V.sop = null; V.prep = null; } V.tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-close]")) { close(); return; }
    if (t.matches("[data-pick]")) { V.tab = "syif"; V.pick = 1; V.pw = 1; lastSnap = {}; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-pickback]")) { V.pick = 0; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-pw]")) { V.pw = +t.dataset.pw; lastSnap = {}; V.still = 1; render(); V.still = 0; return; }
    if (t.matches("[data-jump]")) { const el = $("#d-" + t.dataset.jump); if (el) { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - ($(".lg-stick")?.offsetHeight || 0) - 70, behavior: "smooth" }); el.classList.remove("hl"); void el.offsetWidth; el.classList.add("hl"); } return; }
    if (t.matches("[data-take]")) { HR.reload(); const k = t.dataset.take, [, ds, sid] = k.split("|"), d = HR.fromIso(ds), c = HR.canTake(s, d, sid);
      if (k.split("|")[1] >= HR.iso(HR.pickWeek()) && !HR.pickWindow()) { c.ok = false; c.why = "tutup"; }
      if (!c.ok) { V.still = 1; render(); V.still = 0; return toast(L(`Tak boleh: ${WHY[c.why][0]}`, `Can't: ${WHY[c.why][1]}`), "alert"); }
      t.disabled = true; t.classList.add("busy");
      SY.change(k, (ids) => { if (ids.includes(s.id)) return ids; const c2 = HR.canTake(s, d, sid); if (!c2.ok) return { err: c2.why }; ids.push(s.id); return ids; }).then(res => {
        const y = window.scrollY; V.still = 1; render(); V.still = 0; window.scrollTo(0, y);
        if (res.err) return toast(WHY[res.err] ? L(`Tak dapat: ${WHY[res.err][0]}`, `Missed it: ${WHY[res.err][1]}`) : L("Talian lemah, cuba lagi", "Weak connection, try again"), "alert");
        logAdmin(`${s.name} ambil syif ${ds} ${sid === "P" ? "Petang" : "Malam"}`, `${s.name} took the ${sid === "P" ? "evening" : "night"} shift on ${ds}`); toast(L("Syif diambil!", "Shift taken!")); }); return; }
    if (t.matches("[data-drop]")) { const k = t.dataset.drop; t.disabled = true;
      SY.change(k, (ids) => ids.filter(x => x !== s.id)).then(res => { const y = window.scrollY; V.still = 1; render(); V.still = 0; window.scrollTo(0, y); if (res.err) return toast(L("Talian lemah, cuba lagi", "Weak connection, try again"), "alert"); logAdmin(`${s.name} lepas syif ${k.split("|")[1]}`, `${s.name} dropped the shift on ${k.split("|")[1]}`); toast(L("Syif dilepaskan", "Shift dropped")); }); return; }
    if (t.matches("[data-sc]")) { V.sc = t.dataset.sc; V.still = 1; render(); V.still = 0; return; }
    if (t.matches("[data-sop]")) { V.sop = t.dataset.sop; V.prep = null; V.sv = 0; V.tick = {}; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-prep]")) { V.prep = +t.dataset.prep; V.sop = null; V.tick = {}; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-sopback]")) { V.sop = null; V.prep = null; render(); window.scrollTo(0, 0); return; }
    if (t.matches("[data-sv]")) { V.sv = +t.dataset.sv; V.tick = {}; V.still = 1; render(); V.still = 0; return; }
    if (t.matches("[data-tick]")) { const k = t.dataset.tick; V.tick ||= {}; V.tick[k] = !V.tick[k]; const y = window.scrollY; V.still = 1; render(); V.still = 0; window.scrollTo(0, y); return; }
    if (t.matches("[data-tickreset]")) { V.tick = {}; V.still = 1; render(); V.still = 0; return; }
    if (t.matches("[data-guide]")) { sheet(`<div class="sh"><h3>${tn("Panduan cawan 16 oz", "16 oz cup guide")}</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div><div class="sb so-gsheet">${guideSvg()}<ul>${SOP.LINES.map(([, bm, enL, , c]) => `<li><i style="background:${c}"></i>${tn(bm, enL)}</li>`).join("")}</ul><p class="sub">${tn("Garis dicetak pada cawan. Susu \"separuh cawan\" = ikut garis separuh.", "Lines are printed on the cup. \"Half cup\" milk = up to the half line.")}</p></div>`); return; }
    if (t.matches("[data-ci]")) { const k = t.dataset.k, a = (H().att[k] ||= {}); const h = nowH();
      if (t.dataset.ci === "in") { a[s.id] = { in: h }; logAdmin(`Check-in ${BR[CI].name}`, `Checked in at ${BR[CI].name}`); toast(L("Check-in berjaya. Selamat bekerja!", "Checked in. Have a good shift!")); }
      else { a[s.id] = { ...(a[s.id] || {}), out: h }; logAdmin(`Check-out ${BR[CI].name}`, `Checked out at ${BR[CI].name}`); toast(L("Check-out berjaya. Terima kasih!", "Checked out. Thank you!")); }
      HR.save(); HR.shareAtt(k, s.id); rr(); return; }
    if (t.matches("[data-sw]")) { const w = H().swaps.find(x => x.id === t.dataset.sw); if (!w) return rr(); w.st = t.dataset.ok === "1" ? "setuju" : "tolak"; HR.save(); HR.shareSwap(w); rr(); toast(w.st === "setuju" ? L("Terima kasih! Tunggu supervisor lulus.", "Thanks! Waiting for the supervisor.") : L("Permintaan ditolak", "Request declined")); return; }
    if (t.matches("[data-read]")) { const a = ANN.find(x => String(x.id) === t.dataset.read); if (a) { (a.reads ||= {})[s.name] = Date.now(); window.AMBER_LIVE.put(`ann/${a.id}/reads/${s.name.replace(/[.#$\[\]\/]/g, "_")}`, a.reads[s.name]); } rr(); return; }
    if (t.matches("[data-ask]")) { askSheet(t.dataset.ask); return; }
    if (t.matches("[data-sendsw]")) { const to = $("input[name=sw]:checked"); if (!to) return toast(L("Pilih siapa yang ganti", "Pick who will cover"), "alert");
      const nw = { id: "w" + Date.now() + Math.random().toString(36).slice(2, 5), k: t.dataset.sendsw, from: s.id, to: to.value, st: "minta", t: Date.now(), note: $("#swN").value.trim() }; H().swaps.push(nw); HR.save(); HR.shareSwap(nw); close(); rr(); toast(L("Permintaan dihantar kepada kawan anda", "Request sent to your colleague")); return; }
    if (t.matches("[data-addc]")) { classSheet(); return; }
    if (t.matches("[data-savec]")) { const f = tm($("#cF").value), to = tm($("#cT").value); if (!(to > f)) return toast(L("Masa tamat mesti selepas masa mula", "End time must be after start"), "alert");
      (H().tt[s.id] ||= []).push([+$("#cD").value, f, to, ($("#cC").value.trim() || "KELAS").toUpperCase()]); HR.save(); close(); rr(); toast(L("Kelas disimpan", "Class saved")); return; }
    if (t.matches("[data-delc]")) { H().tt[s.id].splice(+t.dataset.delc, 1); HR.save(); rr(); return; }
    if (t.matches("[data-exam]")) { const ex = (H().exam[s.id] ||= []), w = t.dataset.exam, i = ex.indexOf(w); if (i >= 0) ex.splice(i, 1); else ex.push(w); HR.save(); rr(); return; }
    if (t.matches("[data-form]")) { formSheet(t.dataset.form); return; }
    if (t.matches("[data-sendform]")) { const k = t.dataset.sendform, note = $("#fN").value.trim(), o = { id: "l" + Date.now(), sid: s.id, kind: k, note, st: "baru", t: Date.now(), photo: !!$("#fP")?.files?.length };
      if (k === "tuntutan") { o.amt = +$("#fA").value || 0; if (!o.amt) return toast(L("Masukkan jumlah", "Enter the amount"), "alert"); }
      else { o.from = $("#fF").value; o.to = $("#fT").value || o.from; if (!o.from || o.to < o.from) return toast(L("Semak tarikh", "Check the dates"), "alert"); }
      if (k !== "cuti" && !o.photo) return toast(L("Ambil gambar dulu", "Take a photo first"), "alert");
      H().leave.push(o); HR.save(); close(); rr();
      // leave and MC are private, so they go by WhatsApp, not through the open database
      const KN = { cuti: "Mohon cuti", mc: "MC", tuntutan: "Tuntutan" };
      window.open(`https://wa.me/?text=${encodeURIComponent(`*${KN[k] || k}* · Amber ${BR[s.br].name}\nNama: ${s.name}\n${k === "tuntutan" ? `Jumlah: RM${o.amt.toFixed(2)}` : `Tarikh: ${o.from}${o.to !== o.from ? ` hingga ${o.to}` : ""}`}${note ? `\nNota: ${note}` : ""}${o.photo ? "\n(Gambar dilampirkan selepas mesej ni)" : ""}`)}`, "_blank", "noopener");
      toast(L("Pilih supervisor dalam WhatsApp, kemudian hantar.", "Pick your supervisor in WhatsApp, then send.")); return; }
  });
  document.addEventListener("change", (e) => { if (e.target.id === "fP" && e.target.files[0]) $("#fPn").textContent = e.target.files[0].name; });
  $("#scrim").addEventListener("click", close);
  new MutationObserver(() => $("#scrim").classList.toggle("on", $("#sheet").classList.contains("on"))).observe($("#sheet"), { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("pageshow", close);
  document.addEventListener("amber-lang", render);
  document.addEventListener("keydown", (e) => { if (!V.pinFor || who()) return; const k = /^[0-9]$/.test(e.key) ? e.key : e.key === "Backspace" ? "del" : null; if (k) { const b = $(`[data-key="${k}"]`); if (b && !b.disabled) b.click(); } });
  // live from the shared database: re-render when another phone takes a slot
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "lph" && OP.phoneDigits(V.lph)) { e.preventDefault(); loyFind(); } });
  let opsT; document.addEventListener("amber-ops", () => { clearTimeout(opsT); opsT = setTimeout(() => { if (who() && V.tab === "kedai" && !V.cash && !document.querySelector("#sheet.on")) rr(); }, 120); });
  window.AMBER_LIVE.tree("ann", (t) => { ANN = Object.values(t).filter(a => a && a.id && a.title); if (who() && V.tab === "home" && !document.querySelector("#sheet.on")) rr(); });
  document.addEventListener("amber-sync", () => { if (who() && (V.tab === "syif" || V.tab === "home") && !document.querySelector(".busy")) { const y = window.scrollY; V.still = 1; render(); V.still = 0; window.scrollTo(0, y); } });
  // live: another tab changed the roster
  window.addEventListener("storage", (e) => { if (e.key !== HR.KEY) return; HR.reload(); if (V.tab === "syif" || V.tab === "home") { const y = window.scrollY; V.still = 1; render(); V.still = 0; window.scrollTo(0, y); } });
  render();
})();
