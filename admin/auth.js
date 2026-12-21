/* Amber Admin sign-in with roles (19 Dec 2026, owner OK'd boss / supervisor / staff on 17 Dec).
   Boss and developer use the 6-digit admin / developer PINs; supervisors and staff use their own
   4-digit staff PIN (same as the staff portal). Only SHA-256 hashes live in pins.js.
   Sign-in lasts for this tab only (sessionStorage), like the staff portal.
   NOTE: this is a PIN gate on a public static site. It stops the wrong person opening the wrong screens,
   but it is not bank-grade security: real email login comes with Cloudflare Access / the worker. */
(() => {
  const HR = window.AMBER_HR, D = window.AMBER_DATA, GU = window.AMBER_GUARD;
  const KEY = "amber-adm-user", SS = sessionStorage;
  const en = () => window.AmberLang && window.AmberLang.lang === "en";
  const L = (bm, e) => en() ? e : bm;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tn = (bm, e) => `<span translate="no">${esc(L(bm, e))}</span>`;

  // What each role can open. "*" = everything.
  const ALLOW = {
    boss: "*", dev: "*",
    // branch owner (owner 21 Dec): admin for their own branch: supervisor pages + pay + settings (unlock, PINs of their staff)
    bo: ["dashboard", "stok", "kira", "tally", "resepi", "order", "syif", "mohon", "hadir", "gaji", "pasukan", "umum", "promo", "checklist", "tunai", "sisa", "maklum", "menu", "ringkasan", "log", "tetapan"],
    sv: ["dashboard", "stok", "kira", "tally", "resepi", "order", "syif", "mohon", "hadir", "pasukan", "umum", "promo", "checklist", "tunai", "sisa", "maklum", "menu", "ringkasan", "log"],
    staff: ["stok", "kira", "umum", "promo", "checklist", "sisa"]
  };
  const HOME = { boss: "dashboard", dev: "dashboard", bo: "dashboard", sv: "dashboard", staff: "stok" };
  const ROLE = { boss: ["Bos", "Boss"], dev: ["Developer", "Developer"], bo: ["Owner cawangan", "Branch owner"], sv: ["Supervisor", "Supervisor"], staff: ["Staf", "Staff"] };

  let U = null; try { U = JSON.parse(SS.getItem(KEY) || "null"); } catch { U = null; }
  // a staff member removed from the list loses access at once
  if (U && U.role !== "boss" && U.role !== "dev" && !HR.H.staff.some(s => s.id === U.id)) { U = null; SS.removeItem(KEY); }
  const user = () => U;
  const can = (route) => { if (!U) return false; const a = ALLOW[U.role]; return a === "*" || a.includes(route); };
  const locked = () => !!U && (U.role === "bo" || U.role === "sv" || U.role === "staff");
  const roleOf = (s) => GU.isOwner(s) ? "bo" : s.role === "sv" ? "sv" : "staff";
  const RANK = { bo: 0, sv: 1, staff: 2 };
  const people = (br) => HR.H.staff.filter(s => s.br === br && HR.hasPin(s.id) && !String(s.id).startsWith("__")).sort((a, b) => RANK[roleOf(a)] - RANK[roleOf(b)] || a.name.localeCompare(b.name));
  const logout = (why) => { SS.removeItem(KEY); U = null; if (why) SS.setItem("amber-out-why", why); location.hash = ""; location.reload(); };
  // auto sign-out after 15 minutes with no taps (owner 21 Dec)
  GU.idle(() => !!U, () => logout("idle"));
  // the boss opened the email test link in a tab that is already signed in: finish it quietly
  if (U && GU.oob()) { const c = GU.oob(); GU.finishLink(c).then(() => document.dispatchEvent(new CustomEvent("amber-mail-ok"))).catch(() => GU.cleanUrl()); }

  // ---------- gate ----------
  const G = { step: "home", br: "", id: "", pin: "", bad: 0, left: 0, lock: 0, busy: 0, oob: "", u: null, mail: "", merr: "" };
  let done = null, root = null;
  const ic = {
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>'
  };
  const plen = () => G.id === "__boss" ? 6 : 4;
  const who = () => G.id === "__boss" ? { name: L("Bos / Developer", "Boss / Developer") } : HR.H.staff.find(s => s.id === G.id);
  const initials = (n) => esc(String(n).trim().slice(0, 1).toUpperCase());

  const vHome = () => `<div class="gt-h"><span class="gt-k">${tn("Amber Admin", "Amber Admin")}</span><h1>${tn("Log masuk", "Sign in")}</h1><p>${tn("Siapa yang guna sekarang?", "Who is using this now?")}</p></div>
    <button class="gt-boss" data-g-boss><span class="gt-bi">${ic.lock}</span><span class="gt-bt"><b>${tn("Bos / Developer", "Boss / Developer")}</b><small>${tn("Nampak semua cawangan, jualan dan laporan untung", "Sees every branch, sales and profit reports")}</small></span>${ic.right}</button>
    <div class="gt-or"><span>${tn("Supervisor & staf", "Supervisors & staff")}</span></div>
    ${GU.devBr() ? `<p class="gt-dev">${tn("Peranti kedai: ", "Shop device: ")}<b>${esc((D.BRANCHES.find(b => b.id === GU.devBr()) || {}).name || "")}</b></p>` : ""}<div class="gt-brs">${D.BRANCHES.filter(b => !GU.devBr() || b.id === GU.devBr()).map(b => { const n = people(b.id).length; return `<button class="gt-br" style="--c:${b.color}" data-g-br="${b.id}" ${n ? "" : "disabled"}><i class="dot" style="--c:${b.color}"></i><span><b>${esc(b.name)}</b><small>${n ? tn(`${n} orang ada PIN`, `${n} people with a PIN`) : tn("Belum ada PIN", "No PINs yet")}</small></span>${ic.right}</button>`; }).join("")}</div>
    <p class="gt-note">${SS.getItem("amber-out-why") === "idle" ? tn("Anda dilog keluar sebab tiada aktiviti 15 minit. ", "You were signed out after 15 minutes with no activity. ") : ""}${tn("Guna PIN yang sama dengan portal staf. Log masuk hanya untuk tab ini.", "Use the same PIN as the staff portal. Sign-in lasts for this tab only.")}</p>`;
  const vBr = () => { const b = D.BRANCHES.find(x => x.id === G.br), list = people(G.br);
    return `<button class="gt-back" data-g-back>${ic.back}${tn("Kembali", "Back")}</button>
    <div class="gt-h"><span class="gt-k" style="color:${b.color}">${esc(b.name)}</span><h1>${tn("Tekan nama anda", "Tap your name")}</h1></div>
    <div class="gt-ppl">${list.map(s => `<button class="gt-p" data-g-me="${s.id}" style="--c:${b.color}"><span class="gt-av">${initials(s.name)}</span><b translate="no">${esc(s.name)}</b><small class="${roleOf(s) === "staff" ? "" : roleOf(s)}">${tn(...ROLE[roleOf(s)])}</small></button>`).join("")}</div>`; };
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  const msg = () => G.lock > Date.now() ? `${tn(`Akaun disekat ${mmss(G.lock - Date.now())} lagi sebab ${GU.MAXF} kali PIN salah.`, `Account locked for ${mmss(G.lock - Date.now())} after ${GU.MAXF} wrong PINs.`)}<small class="gt-ask">${G.id === "__boss" ? tn("Tunggu sehingga masa tamat.", "Wait until the time runs out.") : tn("Nak cepat? Minta bos buka di Admin > Tetapan > Akaun disekat.", "In a hurry? Ask the boss to unlock it in Admin > Settings > Locked accounts.")}</small>`
    : G.bad ? tn(G.left && G.left < GU.MAXF ? `PIN salah. Tinggal ${G.left} cubaan.` : "PIN salah, cuba lagi", G.left && G.left < GU.MAXF ? `Wrong PIN. ${G.left} tries left.` : "Wrong PIN, try again") : G.busy ? tn("Menyemak...", "Checking...") : "&nbsp;";
  const vPin = () => { const x = who(), lock = G.lock > Date.now();
    return `<button class="gt-back" data-g-back>${ic.back}${tn("Bukan saya", "Not me")}</button>
    <div class="gt-h c">${G.id === "__boss" ? `<span class="gt-av big lk">${ic.lock}</span>` : `<span class="gt-av big">${initials(x.name)}</span>`}<h1 translate="no">${esc(x.name)}</h1><p>${G.id === "__boss" ? tn("Masukkan PIN 6 digit bos atau developer", "Enter the 6-digit boss or developer PIN") : tn("Masukkan PIN 4 digit anda", "Enter your 4-digit PIN")}</p></div>
    <div class="gt-dots${G.bad ? " bad" : ""}" aria-label="PIN">${Array.from({ length: plen() }, (_, i) => `<i class="${i < G.pin.length ? "on" : ""}"></i>`).join("")}</div>
    <p class="gt-msg${lock ? " lk" : ""}" role="status">${msg()}</p>
    <div class="gt-pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map(k => k === "" ? "<span></span>" : `<button data-g-key="${k}" ${lock ? "disabled" : ""} aria-label="${k === "del" ? L("Padam", "Delete") : k}">${k === "del" ? ic.del : k}</button>`).join("")}</div>`; };

  // boss email step (after the PIN): type the email, get a link, open it
  const vMail = () => G.step === "sent" ? `<button class="gt-back" data-g-back>${ic.back}${tn("Kembali", "Back")}</button>
      <div class="gt-h c"><span class="gt-av big lk">${ic.mail}</span><h1>${tn("Semak emel anda", "Check your email")}</h1><p>${tn(`Kami hantar pautan log masuk ke ${G.mail}. Tekan pautan itu (semak Spam juga). Halaman ini akan terbuka sendiri.`, `We sent a sign-in link to ${G.mail}. Tap it (check Spam too). This page opens by itself.`)}</p></div>
      <button class="btn sec gt-wide" data-g-resend>${tn("Hantar semula", "Send again")}</button>`
    : G.step === "verify" ? `<div class="gt-h c"><span class="gt-av big lk">${ic.mail}</span><h1>${tn("Menyemak pautan...", "Checking the link...")}</h1></div>`
    : `<button class="gt-back" data-g-back>${ic.back}${tn("Kembali", "Back")}</button>
      <div class="gt-h c"><span class="gt-av big lk">${ic.mail}</span><h1>${tn("Sahkan dengan emel", "Confirm by email")}</h1><p>${G.oob ? tn("Taip emel bos untuk habiskan log masuk.", "Type the boss email to finish signing in.") : tn("PIN betul. Taip emel bos, kami hantar pautan log masuk. Peranti ini diingat 30 hari.", "PIN correct. Type the boss email and we send a sign-in link. This device is remembered for 30 days.")}</p></div>
      <div class="fld gt-mf"><input id="gMail" type="email" autocomplete="email" inputmode="email" placeholder="nama@gmail.com" value="${esc(G.mail)}"></div>
      <p class="gt-msg" role="status">${G.merr ? esc(G.merr) : G.busy ? tn("Sebentar...", "One moment...") : "&nbsp;"}</p>
      <button class="btn pri gt-wide" data-g-mail ${G.busy ? "disabled" : ""}>${G.oob ? tn("Sahkan", "Confirm") : tn("Hantar pautan", "Send link")}</button>`;
  const draw = (anim) => {
    const card = root.querySelector(".gt-card");
    card.innerHTML = `<div class="gt-in${anim ? " gt-fade" : ""}">${["mail", "sent", "verify"].includes(G.step) ? vMail() : G.step === "pin" ? vPin() : G.step === "br" ? vBr() : vHome()}</div>`;
    if (G.step === "mail") { const i = root.querySelector("#gMail"); if (i && !G.mail) setTimeout(() => i.focus(), 60); }
  };
  const merr = (e) => { const m = String(e && e.message || e); return m === "NOT_BOSS" ? L("Emel ini bukan emel bos.", "This is not the boss email.") : /INVALID_OOB|EXPIRED_OOB/.test(m) ? L("Pautan dah tamat atau dah diguna. Hantar yang baru.", "The link expired or was used. Send a new one.") : /INVALID_EMAIL/.test(m) ? L("Emel tak sah.", "Invalid email.") : m === "NO_EMAIL" ? L("Taip emel bos.", "Type the boss email.") : L("Tak dapat hantar. Cuba lagi.", "Could not send. Try again.") + " (" + m + ")"; };
  const mailGo = async () => {
    const i = root.querySelector("#gMail"); G.mail = (i ? i.value : G.mail).trim(); if (!G.mail) { G.merr = L("Taip emel bos.", "Type the boss email."); return draw(0); }
    G.busy = 1; G.merr = ""; draw(0);
    try {
      if (G.oob) { await GU.finishLink(G.oob, G.mail); G.busy = 0; return ok(G.u); }
      await GU.sendLink(G.mail, G.u); G.busy = 0; G.step = "sent"; draw(1);
    } catch (e) { G.busy = 0; G.merr = merr(e); draw(0); }
  };
  // the link was opened in another tab of this browser: it marks this device trusted, so carry on here
  addEventListener("storage", (e) => { if (e.key === "amber-trust" && e.newValue && G.step === "sent" && G.u && document.getElementById("gate")) ok(G.u); });
  const bossOk = async (u) => { await GU.mailCfg(); if (!GU.mailOn() || (GU.trusted() && !G.oob)) return ok(u); G.u = u; G.busy = 0; G.step = "mail"; draw(1); };
  // lock state of the chosen account: shared across devices; re-read every 5 s so an unlock by the boss shows at once
  let lockT = 0;
  const lockWatch = () => { clearInterval(lockT); let n = 0; const lockId = G.id;
    const pull = () => GU.lockGet(lockId).then(v => { if (G.id !== lockId) return; G.lock = GU.until(v); if (!G.lock && G.left === 0) G.left = GU.MAXF; if (G.step === "pin") drawPin(); });
    pull();
    lockT = setInterval(() => { if (G.step !== "pin" || G.id !== lockId) return clearInterval(lockT); n++; if (G.lock > Date.now() && n % 5 === 0) pull(); if (G.lock && G.lock <= Date.now()) { G.lock = 0; G.bad = 0; } drawPin(); }, 1000); };
  // update only the dots + message while typing, so nothing blinks
  const drawPin = () => {
    const d = root.querySelector(".gt-dots"), m = root.querySelector(".gt-msg");
    if (!d) return draw(0);
    d.className = "gt-dots" + (G.bad ? " bad" : "");
    d.innerHTML = Array.from({ length: plen() }, (_, i) => `<i class="${i < G.pin.length ? "on" : ""}"></i>`).join("");
    const lock = G.lock > Date.now(); m.className = "gt-msg" + (lock ? " lk" : ""); m.innerHTML = msg();
    root.querySelectorAll("[data-g-key]").forEach(b => { b.disabled = lock; });
  };
  const ok = (u) => { SS.removeItem("amber-out-why"); SS.setItem("amber-act", String(Date.now())); U = u; SS.setItem(KEY, JSON.stringify(u)); root.classList.add("out"); document.body.classList.remove("gated"); setTimeout(() => root.remove(), 420); done && done(u); };
  // wrong PIN: counted on the account for every device; 5 in a row = locked 5 minutes (owner 21 Dec)
  const fail = async () => {
    G.pin = ""; if (navigator.vibrate) navigator.vibrate(120);
    const x = who() || {}, r = await GU.fail(G.id, G.id === "__boss" ? "Bos / Developer" : x.name, x.br);
    G.bad = 1; G.busy = 0; G.left = r.left; G.lock = r.until; drawPin();
  };
  const check = async () => {
    G.busy = 1; drawPin(); const p = G.pin;
    if (G.id === "__boss") {
      const [a, d] = await Promise.all([HR.checkPin("__admin", p), HR.checkPin("__dev", p)]);
      if (a || d) { GU.clear("__boss"); G.busy = 0; return bossOk(a ? { id: "__admin", name: "Akmal", role: "boss", br: "" } : { id: "__dev", name: "Developer", role: "dev", br: "" }); }
      return fail();
    }
    const s = HR.H.staff.find(x => x.id === G.id);
    if (s && HR.hasPin(s.id) && await HR.checkPin(s.id, p)) { GU.clear(s.id); return ok({ id: s.id, name: s.name, role: roleOf(s), br: s.br }); }
    fail();
  };
  const key = (k) => {
    if (G.busy || G.lock > Date.now()) return;
    if (k === "del") G.pin = G.pin.slice(0, -1); else if (G.pin.length < plen()) G.pin += k;
    G.bad = 0; drawPin();
    if (G.pin.length === plen()) check();
  };
  const gate = (cb) => {
    done = cb; document.body.classList.add("gated");
    root = document.createElement("div"); root.className = "gate"; root.id = "gate";
    root.innerHTML = `<aside class="gt-side"><div class="gt-ck"></div><img class="gt-logo" src="../img/logo-h-w.png" alt="Amber Coffee" width="140"><div class="gt-tag"><b>${tn("Satu tempat untuk urus tiga cawangan.", "One place to run three branches.")}</b><span>${tn("Stok, syif, staf, promo dan untung.", "Stock, shifts, staff, promos and profit.")}</span></div><img class="gt-fox" src="../img/logo-mark-w.png" alt=""></aside>
      <main class="gt-main"><div class="gt-top"><div class="lang" role="group" aria-label="Bahasa"><button data-lang="ms" aria-pressed="${!en()}">BM</button><button data-lang="en" aria-pressed="${en()}">EN</button></div></div><div class="gt-card"></div></main>`;
    document.body.appendChild(root);
    // came back from the email link
    const code = GU.oob(), p = GU.pending();
    if (code && p && p.u) { G.step = "verify"; draw(1); GU.finishLink(code).then(u => ok(u || p.u)).catch(e => { G.oob = code; G.u = p.u; G.mail = p.email || ""; G.step = "mail"; G.merr = merr(e); draw(1); }); }
    else if (code) { G.oob = code; G.step = "pin"; G.id = "__boss"; draw(1); lockWatch(); }
    else draw(1);
    root.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t || t.disabled) return;
      if (t.matches("[data-g-boss]")) { G.step = "pin"; G.id = "__boss"; G.pin = ""; G.bad = 0; G.left = 0; draw(1); lockWatch(); return; }
      if (t.matches("[data-g-br]")) { G.step = "br"; G.br = t.dataset.gBr; draw(1); return; }
      if (t.matches("[data-g-me]")) { G.step = "pin"; G.id = t.dataset.gMe; G.pin = ""; G.bad = 0; G.left = 0; G.lock = 0; draw(1); lockWatch(); return; }
      if (t.matches("[data-g-mail]")) { mailGo(); return; }
      if (t.matches("[data-g-resend]")) { G.step = "mail"; G.merr = ""; draw(1); return; }
      if (t.matches("[data-g-back]")) { G.step = G.step === "pin" && G.id !== "__boss" ? "br" : "home"; G.pin = ""; G.bad = 0; G.u = null; G.merr = ""; draw(1); return; }
      if (t.matches("[data-g-key]")) key(t.dataset.gKey);
    });
    document.addEventListener("keydown", (e) => { if (document.getElementById("gate") && G.step === "mail" && e.key === "Enter" && e.target.id === "gMail") { e.preventDefault(); mailGo(); return; } if (!document.getElementById("gate") || G.step !== "pin") return; if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("del"); else if (e.key === "Escape") { G.step = G.id === "__boss" ? "home" : "br"; G.pin = ""; draw(1); } });
    document.addEventListener("amber-lang", () => { if (document.getElementById("gate")) { root.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.lang === "en") === en()))); draw(0); } });
  };

  window.AMBER_AUTH = { user, can, locked, logout, gate, ALLOW, HOME, ROLE, roleOf, people };
})();
