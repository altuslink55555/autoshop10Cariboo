// Shared UI for every page: language toggle, primary button behaviour,
// Cal.com booking, mobile menu, reveal-on-scroll.
import { SHOP, serviceById } from "./data.js";

/* ---------- language (EN / FR) ---------- */
const dict = {};
export function addStrings(obj) { Object.assign(dict, obj); }
const LANGS = ["en", "fr"];
export function lang() { const l = document.documentElement.lang; return LANGS.includes(l) ? l : "en"; }
export function t(key) { const e = dict[key]; return e ? e[lang()] ?? e.en : key; }

export function applyLang(l) {
  document.documentElement.lang = l;
  try { localStorage.setItem("cl_lang", l); } catch {}
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const e = dict[el.dataset.i18n]; if (e) el.textContent = e[l] ?? e.en;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const e = dict[el.dataset.i18nAria]; if (e) el.setAttribute("aria-label", e[l] ?? e.en);
  });
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
  document.querySelectorAll("[data-lang-cycle]").forEach((b) => { b.textContent = l.toUpperCase(); });
  document.dispatchEvent(new CustomEvent("lang:change", { detail: l }));
}

/* ---------- Cal.com booking ---------- */
let calReady = false;
function loadCal() {
  if (calReady) return;
  calReady = true;
  // Official Cal.com embed loader. Loaded on first booking click, not on page load.
  (function (C, A, L) {
    const p = (a, ar) => a.q.push(ar); const d = C.document;
    C.Cal = C.Cal || function () {
      const cal = C.Cal, ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; const s = d.createElement("script"); s.src = A;
        s.onerror = () => { C.__calFailed = true; }; d.head.appendChild(s); cal.loaded = true; }
      if (ar[0] === L) { const api = function () { p(api, arguments); }; const ns = ar[1]; api.q = api.q || [];
        if (typeof ns === "string") { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ["initNamespace", ns]); }
        else p(cal, ar); return; }
      p(cal, ar);
    };
  })(window, "https://app.cal.com/embed/embed.js", "init");
  window.Cal("init", { origin: "https://cal.com" });
  window.Cal("ui", { theme: "dark", cssVarsPerTheme: { dark: { "cal-brand": "#d9823b" } }, hideEventTypeDetails: false });
}

function bookingNotes(ids) {
  if (!ids || !ids.length) return "";
  const lines = ids.map((id) => {
    const s = serviceById(id); if (!s) return id;
    return `${s.en} (${s.from ? "from " : ""}$${s.price})`;
  });
  return "Services requested: " + lines.join("; ");
}

export function openBooking(ids = []) {
  const notes = bookingNotes(ids);
  const url = `https://cal.com/${SHOP.cal}` + (notes ? `?notes=${encodeURIComponent(notes)}` : "");
  loadCal();
  if (window.__calFailed) { window.open(url, "_blank", "noopener"); return; }
  window.Cal("modal", { calLink: SHOP.cal, config: Object.assign({ theme: "dark" }, notes ? { notes } : {}) });
  // If the embed script cannot load (offline, blocked), fall back to the booking page itself.
  setTimeout(() => { if (window.__calFailed) window.open(url, "_blank", "noopener"); }, 2500);
}

/* ---------- primary button: spinner resolves to a checkmark within 300ms ---------- */
function wireButtons(root = document) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-book]"); if (!b) return;
    e.preventDefault();
    if (b.classList.contains("is-busy")) return;
    b.classList.add("is-busy");                       // spinner, same frame as the click
    const ids = (b.dataset.book || "").split(",").filter(Boolean);
    setTimeout(() => { b.classList.remove("is-busy"); b.classList.add("is-done"); openBooking(ids); }, 220);
    setTimeout(() => b.classList.remove("is-done"), 1600);
  });
}

/* ---------- reveal on scroll ---------- */
function wireReveals() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
}

function wireMenu() {
  const btn = document.querySelector("[data-menu]"), nav = document.getElementById("nav");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } });
}

/* ticker: two identical sets, track slides by exactly one set width, so the loop has no seam */
const TICK = {
  en: ["GRAND OPENING", "5★ ON GOOGLE", "OIL CHANGE $80", "BRAKES FROM $250", "MOST JOBS DONE IN UNDER AN HOUR", "UNDERCOATING FROM $130", "BOOK ONLINE 24/7"],
  fr: ["GRANDE OUVERTURE", "5★ SUR GOOGLE", "VIDANGE D'HUILE 80 $", "FREINS À PARTIR DE 250 $", "LA PLUPART DES TRAVAUX EN MOINS D'UNE HEURE", "ANTIROUILLE À PARTIR DE 130 $", "RÉSERVEZ EN LIGNE 24/7"],
};
function buildTicker() {
  const track = document.getElementById("ticker"); if (!track) return;
  const set = `<div class="ticker-set">${TICK[lang()].map((s) => `<span>${s}</span>`).join("")}</div>`;
  // repeat enough to cover wide screens, in an even count so -50% lands on a set boundary
  track.innerHTML = set.repeat(4);
  track.lastElementChild.previousElementSibling.setAttribute("aria-hidden", "true");
  [...track.children].slice(1).forEach((c) => c.setAttribute("aria-hidden", "true"));
}
document.addEventListener("lang:change", buildTicker);

/* hand-drawn line icons tilt toward the cursor */
function wireTilt() {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const ico = card.querySelector(".hl-ico"); if (!ico) return;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      ico.style.transform = `perspective(300px) rotateY(${(x * 28).toFixed(1)}deg) rotateX(${(-y * 28).toFixed(1)}deg)`;
    });
    card.addEventListener("pointerleave", () => { ico.style.transform = ""; });
  });
}

/* ---------- footer hours chart: highlight today ---------- */
function markToday() {
  const d = new Date().getDay();
  document.querySelectorAll(".hours-chart tr[data-day]").forEach((r) => r.classList.toggle("is-today", +r.dataset.day === d));
}

export function initUI() {
  wireButtons(); wireReveals(); wireMenu(); wireTilt(); markToday();
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  document.querySelectorAll("[data-lang-cycle]").forEach((b) => b.addEventListener("click", () => applyLang(LANGS[(LANGS.indexOf(lang()) + 1) % LANGS.length])));
  let l = "en"; try { l = localStorage.getItem("cl_lang") || "en"; } catch {}
  applyLang(LANGS.includes(l) ? l : "en");
}

/* strings shared by header, ticker, bars */
addStrings({
  "nav.services": { en: "Services", fr: "Services" },
  "nav.tires": { en: "Tires", fr: "Pneus" },
  "nav.pricing": { en: "Pricing", fr: "Tarifs" },
  "nav.about": { en: "About", fr: "À propos" },
  "nav.faq": { en: "FAQ", fr: "FAQ" },
  "cta.book": { en: "Book now", fr: "Réserver" },
  "cta.service": { en: "Book auto service", fr: "Réserver un service" },
  "cta.schedule": { en: "Schedule an appointment", fr: "Prendre rendez-vous" },
  "cta.bookthis": { en: "Book", fr: "Réserver" },
  "cta.call": { en: "Call", fr: "Appeler" },
  "cta.add": { en: "Add to my visit", fr: "Ajouter à ma visite" },
  "cta.added": { en: "Added to my visit", fr: "Ajouté à ma visite" },
  "c.visit": { en: "Visit", fr: "Adresse" },
  "c.call": { en: "Call", fr: "Téléphone" },
  "c.hours": { en: "Hours", fr: "Heures" },
  "c.hours1": { en: "Mon to Fri 8AM to 6PM", fr: "Lun au ven 8 h à 18 h" },
  "c.hours2": { en: "Sat 9AM to 4PM. Sun closed.", fr: "Sam 9 h à 16 h. Dim fermé." },
  "f.pages": { en: "Pages", fr: "Pages" },
  "f.privacy": { en: "Privacy Policy", fr: "Politique de confidentialité" },
  "f.terms": { en: "Terms of Use", fr: "Conditions d'utilisation" },
  "f.home": { en: "Home", fr: "Accueil" },
  "f.contact": { en: "Contact", fr: "Contact" },
  "f.follow": { en: "Follow", fr: "Suivez-nous" },
  "d.mon": { en: "Monday", fr: "Lundi" },
  "d.tue": { en: "Tuesday", fr: "Mardi" },
  "d.wed": { en: "Wednesday", fr: "Mercredi" },
  "d.thu": { en: "Thursday", fr: "Jeudi" },
  "d.fri": { en: "Friday", fr: "Vendredi" },
  "d.sat": { en: "Saturday", fr: "Samedi" },
  "d.sun": { en: "Sunday", fr: "Dimanche" },
  "h.8": { en: "8:00 AM", fr: "8 h" },
  "h.9": { en: "9:00 AM", fr: "9 h" },
  "h.16": { en: "4:00 PM", fr: "16 h" },
  "h.18": { en: "6:00 PM", fr: "18 h" },
  "h.to": { en: "to", fr: "à" },
  "f.openh": { en: "Open hours", fr: "Heures d’ouverture" },
  "f.hoursnote": { en: "Walk-ins are always welcome.", fr: "Les clients sans rendez-vous sont toujours les bienvenus." },
  "f.contactus": { en: "Contact us", fr: "Nous joindre" },
  "f.tel": { en: "Tel:", fr: "Tél. :" },
  "f.email": { en: "Email:", fr: "Courriel :" },
  "f.bookh": { en: "Book a visit", fr: "Réserver une visite" },
  "f.rights": { en: "All rights reserved.", fr: "Tous droits réservés." },
  "f.blurb": { en: "We respect your time and earn your trust, one job at a time. Honest quotes, on-time service, every visit.", fr: "Nous respectons votre temps et méritons votre confiance, un travail à la fois. Des prix honnêtes, un service à l’heure, à chaque visite." },
  "f.monfri": { en: "Mon to Fri", fr: "Lun au ven" },
  "f.monfri.h": { en: "8AM to 6PM", fr: "8 h à 18 h" },
  "f.sat": { en: "Saturday", fr: "Samedi" },
  "f.sat.h": { en: "9AM to 4PM", fr: "9 h à 16 h" },
  "f.sun": { en: "Sunday", fr: "Dimanche" },
  "f.closed": { en: "Closed", fr: "Fermé" },
  "cta.pricing": { en: "See full pricing", fr: "Voir tous les tarifs" },
});
