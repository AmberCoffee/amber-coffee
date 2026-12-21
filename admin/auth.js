/* Amber Admin sign-in with roles (19 Dec 2026, owner OK'd boss / supervisor / staff on 17 Dec).
   Boss and developer use the 6-digit admin / developer PINs; supervisors and staff use their own
   4-digit staff PIN (same as the staff portal). Only SHA-256 hashes live in pins.js.
   Sign-in lasts for this tab only (sessionStorage), like the staff portal.
   NOTE: this is a PIN gate on a public static site. It stops the wrong person opening the wrong screens,
   but it is not bank-grade security: real email login comes with Cloudflare Access / the worker. */
(() => {
  const HR = window.AMBER_HR, D = window.AMBER_DATA;
  const KEY = "amber-adm-user", SS = sessionStorage;
  const en = () => window.AmberLang && window.AmberLang.lang === "en";
  const L = (bm, e) => en() ? e : bm;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tn = (bm, e) => `<span translate="no">${esc(L(bm, e))}</span>`;

  // What each role can open. "*" = everything.
  const ALLOW = {
    boss: "*", dev: "*",
    sv: ["dashboard", "stok", "kira", "tally", "resepi", "order", "syif", "mohon", "hadir", "pasukan", "umum", "promo", "checklist", "tunai", "sisa", "maklum", "menu", "ringkasan", "log"],
    staff: ["stok", "kira", "umum", "promo", "checklist", "sisa"]
  };
  const HOME = { boss: "dashboard", dev: "dashboard", sv: "dashboard", staff: "stok" };
  const ROLE = { boss: ["Bos", "Boss"], dev: ["Developer", "Developer"], sv: ["Supervisor", "Supervisor"], staff: ["Staf", "Staff"] };

  let U = null; try { U = JSON.parse(SS.getItem(KEY) || "null"); } catch { U = null; }
  // a staff member removed from the list loses access at once
  if (U && U.role !== "boss" && U.role !== "dev" && !HR.H.staff.some(s => s.id === U.id)) { U = null; SS.removeItem(KEY); }
  const user = () => U;
  const can = (route) => { if (!U) return false; const a = ALLOW[U.role]; return a === "*" || a.includes(route); };
  const locked = () => !!U && (U.role === "sv" || U.role === "staff");
  const roleOf = (s) => s.role === "sv" ? "sv" : "staff";
  const people = (br) => HR.H.staff.filter(s => s.br === br && HR.hasPin(s.id) && !String(s.id).startsWith("__")).sort((a, b) => (a.role === "sv" ? 0 : 1) - (b.role === "sv" ? 0 : 1) || a.name.localeCompare(b.name));
  const logout = () => { SS.removeItem(KEY); U = null; location.hash = ""; location.reload(); };

  // ---------- gate ----------
  const G = { step: "home", br: "", id: "", pin: "", bad: 0, tries: 0, lock: 0, busy: 0 };
  let done = null, root = null;
  const ic = {
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>'
  };
  const plen = () => G.id === "__boss" ? 6 : 4;
  const who = () => G.id === "__boss" ? { name: L("Bos / Developer", "Boss / Developer") } : HR.H.staff.find(s => s.id === G.id);
  const initials = (n) => esc(String(n).trim().slice(0, 1).toUpperCase());

  const vHome = () => `<div class="gt-h"><span class="gt-k">${tn("Amber Admin", "Amber Admin")}</span><h1>${tn("Log masuk", "Sign in")}</h1><p>${tn("Siapa yang guna sekarang?", "Who is using this now?")}</p></div>
    <button class="gt-boss" data-g-boss><span class="gt-bi">${ic.lock}</span><span class="gt-bt"><b>${tn("Bos / Developer", "Boss / Developer")}</b><small>${tn("Nampak semua cawangan, jualan dan laporan untung", "Sees every branch, sales and profit reports")}</small></span>${ic.right}</button>
    <div class="gt-or"><span>${tn("Supervisor & staf", "Supervisors & staff")}</span></div>
    <div class="gt-brs">${D.BRANCHES.map(b => { const n = people(b.id).length; return `<button class="gt-br" style="--c:${b.color}" data-g-br="${b.id}" ${n ? "" : "disabled"}><i class="dot" style="--c:${b.color}"></i><span><b>${esc(b.name)}</b><small>${n ? tn(`${n} orang ada PIN`, `${n} people with a PIN`) : tn("Belum ada PIN", "No PINs yet")}</small></span>${ic.right}</button>`; }).join("")}</div>
    <p class="gt-note">${tn("Guna PIN yang sama dengan portal staf. Log masuk hanya untuk tab ini.", "Use the same PIN as the staff portal. Sign-in lasts for this tab only.")}</p>`;
  const vBr = () => { const b = D.BRANCHES.find(x => x.id === G.br), list = people(G.br);
    return `<button class="gt-back" data-g-back>${ic.back}${tn("Kembali", "Back")}</button>
    <div class="gt-h"><span class="gt-k" style="color:${b.color}">${esc(b.name)}</span><h1>${tn("Tekan nama anda", "Tap your name")}</h1></div>
    <div class="gt-ppl">${list.map(s => `<button class="gt-p" data-g-me="${s.id}" style="--c:${b.color}"><span class="gt-av">${initials(s.name)}</span><b translate="no">${esc(s.name)}</b><small class="${s.role === "sv" ? "sv" : ""}">${tn(...ROLE[roleOf(s)])}</small></button>`).join("")}</div>`; };
  const vPin = () => { const x = who(), lock = G.lock > Date.now(), left = Math.ceil((G.lock - Date.now()) / 1000);
    return `<button class="gt-back" data-g-back>${ic.back}${tn("Bukan saya", "Not me")}</button>
    <div class="gt-h c">${G.id === "__boss" ? `<span class="gt-av big lk">${ic.lock}</span>` : `<span class="gt-av big">${initials(x.name)}</span>`}<h1 translate="no">${esc(x.name)}</h1><p>${G.id === "__boss" ? tn("Masukkan PIN 6 digit bos atau developer", "Enter the 6-digit boss or developer PIN") : tn("Masukkan PIN 4 digit anda", "Enter your 4-digit PIN")}</p></div>
    <div class="gt-dots${G.bad ? " bad" : ""}" aria-label="PIN">${Array.from({ length: plen() }, (_, i) => `<i class="${i < G.pin.length ? "on" : ""}"></i>`).join("")}</div>
    <p class="gt-msg" role="status">${lock ? tn(`Terlalu banyak cubaan. Cuba lagi dalam ${left} saat.`, `Too many tries. Try again in ${left} s.`) : G.bad ? tn("PIN salah, cuba lagi", "Wrong PIN, try again") : G.busy ? tn("Menyemak...", "Checking...") : "&nbsp;"}</p>
    <div class="gt-pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map(k => k === "" ? "<span></span>" : `<button data-g-key="${k}" ${lock ? "disabled" : ""} aria-label="${k === "del" ? L("Padam", "Delete") : k}">${k === "del" ? ic.del : k}</button>`).join("")}</div>`; };

  const draw = (anim) => {
    const card = root.querySelector(".gt-card");
    card.innerHTML = `<div class="gt-in${anim ? " gt-fade" : ""}">${G.step === "pin" ? vPin() : G.step === "br" ? vBr() : vHome()}</div>`;
  };
  // update only the dots + message while typing, so nothing blinks
  const drawPin = () => {
    const d = root.querySelector(".gt-dots"), m = root.querySelector(".gt-msg");
    if (!d) return draw(0);
    d.className = "gt-dots" + (G.bad ? " bad" : "");
    d.innerHTML = Array.from({ length: plen() }, (_, i) => `<i class="${i < G.pin.length ? "on" : ""}"></i>`).join("");
    const lock = G.lock > Date.now(); m.innerHTML = lock ? tn(`Terlalu banyak cubaan. Cuba lagi dalam ${Math.ceil((G.lock - Date.now()) / 1000)} saat.`, `Too many tries. Try again in ${Math.ceil((G.lock - Date.now()) / 1000)} s.`) : G.bad ? tn("PIN salah, cuba lagi", "Wrong PIN, try again") : G.busy ? tn("Menyemak...", "Checking...") : "&nbsp;";
    root.querySelectorAll("[data-g-key]").forEach(b => { b.disabled = lock; });
  };
  const ok = (u) => { U = u; SS.setItem(KEY, JSON.stringify(u)); root.classList.add("out"); document.body.classList.remove("gated"); setTimeout(() => root.remove(), 420); done && done(u); };
  const fail = () => {
    G.tries++; G.pin = ""; G.bad = 1; G.busy = 0; if (navigator.vibrate) navigator.vibrate(120);
    if (G.tries >= 5) { G.tries = 0; G.lock = Date.now() + 30e3; const t = setInterval(() => { if (G.lock <= Date.now()) { clearInterval(t); G.bad = 0; } if (G.step === "pin") drawPin(); }, 1000); }
    drawPin();
  };
  const check = async () => {
    G.busy = 1; drawPin(); const p = G.pin;
    if (G.id === "__boss") {
      const [a, d] = await Promise.all([HR.checkPin("__admin", p), HR.checkPin("__dev", p)]);
      if (a) return ok({ id: "__admin", name: "Akmal", role: "boss", br: "" });
      if (d) return ok({ id: "__dev", name: "Developer", role: "dev", br: "" });
      return fail();
    }
    const s = HR.H.staff.find(x => x.id === G.id);
    if (s && HR.hasPin(s.id) && await HR.checkPin(s.id, p)) return ok({ id: s.id, name: s.name, role: roleOf(s), br: s.br });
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
    document.body.appendChild(root); draw(1);
    root.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t || t.disabled) return;
      if (t.matches("[data-g-boss]")) { G.step = "pin"; G.id = "__boss"; G.pin = ""; G.bad = 0; draw(1); return; }
      if (t.matches("[data-g-br]")) { G.step = "br"; G.br = t.dataset.gBr; draw(1); return; }
      if (t.matches("[data-g-me]")) { G.step = "pin"; G.id = t.dataset.gMe; G.pin = ""; G.bad = 0; draw(1); return; }
      if (t.matches("[data-g-back]")) { G.step = G.step === "pin" && G.id !== "__boss" ? "br" : "home"; G.pin = ""; G.bad = 0; draw(1); return; }
      if (t.matches("[data-g-key]")) key(t.dataset.gKey);
    });
    document.addEventListener("keydown", (e) => { if (!document.getElementById("gate") || G.step !== "pin") return; if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("del"); else if (e.key === "Escape") { G.step = G.id === "__boss" ? "home" : "br"; G.pin = ""; draw(1); } });
    document.addEventListener("amber-lang", () => { if (document.getElementById("gate")) { root.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.lang === "en") === en()))); draw(0); } });
  };

  window.AMBER_AUTH = { user, can, locked, logout, gate, ALLOW, HOME, ROLE, roleOf, people };
})();
