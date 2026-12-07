// Shared UI for every page: language toggle, primary button behaviour,
// Cal.com booking, mobile menu, reveal-on-scroll.
import { SHOP, serviceById } from "./data.js";

/* ---------- language (EN / ES) ---------- */
const dict = {};
export function addStrings(obj) { Object.assign(dict, obj); }
const LANGS = ["en", "es", "fr"];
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
  en: ["GRAND OPENING", "4.9★ ON GOOGLE", "OIL CHANGE $80", "BRAKES FROM $250", "MOST JOBS DONE IN UNDER AN HOUR", "HABLAMOS ESPAÑOL", "UNDERCOATING FROM $130", "BOOK ONLINE 24/7"],
  fr: ["GRANDE OUVERTURE", "4.9★ SUR GOOGLE", "VIDANGE D'HUILE 80 $", "FREINS À PARTIR DE 250 $", "LA PLUPART DES TRAVAUX EN MOINS D'UNE HEURE", "HABLAMOS ESPAÑOL", "ANTIROUILLE À PARTIR DE 130 $", "RÉSERVEZ EN LIGNE 24/7"],
  es: ["GRAN APERTURA", "4.9★ EN GOOGLE", "CAMBIO DE ACEITE $80", "FRENOS DESDE $250", "LA MAYORÍA DE LOS TRABAJOS EN MENOS DE UNA HORA", "HABLAMOS ESPAÑOL", "ANTIOXIDANTE DESDE $130", "RESERVE EN LÍNEA 24/7"],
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

export function initUI() {
  wireButtons(); wireReveals(); wireMenu(); wireTilt();
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  document.querySelectorAll("[data-lang-cycle]").forEach((b) => b.addEventListener("click", () => applyLang(LANGS[(LANGS.indexOf(lang()) + 1) % LANGS.length])));
  let l = "en"; try { l = localStorage.getItem("cl_lang") || "en"; } catch {}
  applyLang(LANGS.includes(l) ? l : "en");
}

/* strings shared by header, ticker, bars */
addStrings({
  "nav.services": { en: "Services", es: "Servicios", fr: "Services" },
  "nav.tires": { en: "Tires", es: "Llantas", fr: "Pneus" },
  "nav.pricing": { en: "Pricing", es: "Precios", fr: "Tarifs" },
  "nav.about": { en: "About", es: "Nosotros", fr: "À propos" },
  "nav.faq": { en: "FAQ", es: "Preguntas", fr: "FAQ" },
  "cta.book": { en: "Book now", es: "Reservar ahora", fr: "Réserver" },
  "cta.service": { en: "Book auto service", es: "Reservar servicio", fr: "Réserver un service" },
  "cta.schedule": { en: "Schedule an appointment", es: "Agendar una cita", fr: "Prendre rendez-vous" },
  "cta.bookthis": { en: "Book", es: "Reservar", fr: "Réserver" },
  "cta.call": { en: "Call", es: "Llamar", fr: "Appeler" },
  "cta.add": { en: "Add to my visit", es: "Agregar a mi visita", fr: "Ajouter à ma visite" },
  "cta.added": { en: "Added to my visit", es: "Agregado a mi visita", fr: "Ajouté à ma visite" },
  "c.visit": { en: "Visit", es: "Visítenos", fr: "Adresse" },
  "c.call": { en: "Call", es: "Llame", fr: "Téléphone" },
  "c.hours": { en: "Hours", es: "Horario", fr: "Heures" },
  "c.hours1": { en: "Mon to Fri 8AM to 6PM", es: "Lun a vie 8AM a 6PM", fr: "Lun au ven 8 h à 18 h" },
  "c.hours2": { en: "Sat 9AM to 4PM. Sun closed.", es: "Sáb 9AM a 4PM. Dom cerrado.", fr: "Sam 9 h à 16 h. Dim fermé." },
  "f.pages": { en: "Pages", es: "Páginas", fr: "Pages" },
  "f.privacy": { en: "Privacy Policy", es: "Política de privacidad", fr: "Politique de confidentialité" },
  "f.terms": { en: "Terms of Use", es: "Términos de uso", fr: "Conditions d'utilisation" },
  "f.home": { en: "Home", es: "Inicio", fr: "Accueil" },
  "f.contact": { en: "Contact", es: "Contacto", fr: "Contact" },
  "f.follow": { en: "Follow", es: "Síganos", fr: "Suivez-nous" },
  "cta.pricing": { en: "See full pricing", es: "Ver todos los precios", fr: "Voir tous les tarifs" },
});
