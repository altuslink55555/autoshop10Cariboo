import { initUI, addStrings, lang, t } from "./ui.js";
import { initFilm } from "./film.js";
import { SERVICES, GROUPS, serviceById } from "./data.js";

addStrings({
  "hero.eyebrow": { en: "Now open · 10 Cariboo Ave, Toronto", fr: "Maintenant ouvert · 10 Cariboo Ave, Toronto" },
  "hero.h1a": { en: "Drive Safe.", fr: "Drive Safe." },
  "hero.h1b": { en: "Ride Smooth.", fr: "Ride Smooth." },
  "hero.lede": { en: "Tire and auto maintenance, opened December 1. You get the price before we start, and most jobs are done within the hour.", fr: "Pneus et entretien automobile, ouvert depuis le 1er décembre. Vous avez le prix avant le début des travaux, et la plupart des services sont terminés en moins d’une heure." },
  "hero.cue": { en: "Scroll", fr: "Défilez" },
  "trust.licensed": { en: "Licensed & Insured", fr: "Agréé et assuré" },
  "trust.google": { en: "on Google", fr: "sur Google" },
  "trust.fast": { en: "Fast Turnaround", fr: "Service rapide" },
  "feat.oil": { en: "Oil change, from", fr: "Vidange, à partir de" },
  "feat.brakes": { en: "Brakes, from", fr: "Freins, à partir de" },
  "insp.eyebrow": { en: "Inspection", fr: "Inspection" },
  "insp.h2": { en: "Four systems we service, and what each one starts at.", fr: "Quatre systèmes que nous entretenons, et le prix de départ de chacun." },
  "insp.p": { en: "Tap a point for the price, add it to your visit, or book it on its own.", fr: "Touchez un point pour voir le prix, l’ajouter à votre visite ou le réserver seul." },
  "pr.eyebrow": { en: "What we do", fr: "Ce que nous faisons" },
  "pr.h2": { en: "Our <span class=\"accent\">services</span>,<br>priced up front.", fr: "Nos <span class=\"accent\">services</span>,<br>prix annoncés d’avance." },
  "svc.detailing": { en: "Auto detailing", fr: "Esthétique auto" },
  "svc.detailing.sub": { en: "Sedan from $80 · SUV from $100", fr: "Berline dès 80 $ · VUS dès 100 $" },
  "pr.lede": { en: "You get the price before we start. Most jobs are done in about 45 to 60 minutes.", fr: "Vous avez le prix avant le début. La plupart des travaux prennent de 45 à 60 minutes." },
  "pr.hint": { en: "Tap any service to book it.", fr: "Touchez un service pour le réserver." },
  "from": { en: "from", fr: "dès" },
});

/* ---------- film chapters ---------- */
const CHAPTERS = [
  { n: "01", label: { en: "Arrival", fr: "Arrivée" } },
  { n: "02", label: { en: "Tires & brakes", fr: "Pneus et freins" },
    title: { en: "Tires, alignment and brakes.", fr: "Pneus, alignement et freins." },
    rows: ["brakes", "tirechange", "align2", "align4", "patch", "plug", "tpms"], book: "tirechange" },
  { n: "03", label: { en: "Under the hood", fr: "Sous le capot" },
    title: { en: "We find the problem and show you the worn part.", fr: "Nous trouvons le problème et vous montrons la pièce usée." },
    rows: ["diag"], book: "diag" },
  { n: "04", label: { en: "Oil change", fr: "Vidange d’huile" },
    title: { en: "Fully synthetic oil, done to manufacturer spec.", fr: "Huile 100 % synthétique, selon les normes du fabricant." },
    rows: ["oil"], book: "oil", note: { en: "Most jobs take about 45 to 60 minutes. We text you when it is ready.", fr: "La plupart des travaux prennent de 45 à 60 minutes. Nous vous textons quand c’est prêt." } },
  { n: "05", label: { en: "Undercoating", fr: "Antirouille" },
    title: { en: "Rust protection, ideal for Canadian winters.", fr: "Protection antirouille, idéale pour l’hiver canadien." },
    rows: ["undercoat"], book: "undercoat", note: { en: "Protects against road salt and moisture, prevents rust and corrosion, and extends the life of the vehicle.", fr: "Protège contre le sel de voirie et l’humidité, prévient la rouille et la corrosion et prolonge la vie du véhicule." } },
  { n: "06", label: { en: "Detailing", fr: "Esthétique auto" },
    title: { en: "Auto detailing, inside and out.", fr: "Esthétique auto, intérieur et extérieur." },
    rows: [
      { label: { en: "Basic", fr: "De base" }, value: "$80 · SUV $100" },
      { label: { en: "Interior and exterior", fr: "Intérieur et extérieur" }, value: "$120 · SUV $150" },
      { label: { en: "Full deep clean", fr: "Nettoyage en profondeur" }, value: "$150 · SUV $200" },
    ], book: "Auto detailing", note: { en: "First price is for a sedan.", fr: "Le premier prix est pour une berline." } },
];
const ARROW = `<svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>`;
const price = (s) => (s.from ? `<small>${t("from")}</small> ` : "") + `$${s.price}`;
const row = (id) => { if (typeof id === "object") return `<li><span>${id.label[lang()]}</span><i></i><b>${id.value}</b></li>`; const s = serviceById(id); return `<li><span>${s[lang()]}</span><i></i><b>${price(s)}</b></li>`; };

/* ---------- service cards: grayscale at rest, colour + clip on hover ---------- */
const SVC_CARDS = [
  { id: "oil", media: "oil", video: true },
  { id: "brakes", media: "brakes", video: true },
  { id: "tirechange", media: "tirechange", video: true },
  { id: "align2", media: "align2", video: true },
  { id: "align4", media: "align4", video: true },
  { id: "storage", media: "storage", video: true },
  { id: "plug", media: "plug", video: true },
  { id: "patch", media: "patch", video: true },
  { id: "valve", media: "valve", video: true },
  { id: "tpms", media: "tpms", video: true },
  { id: "diag", media: "diag", video: true },
  { id: "undercoat", media: "undercoat", video: true },
  { id: null, book: "Auto detailing", media: "detailing", video: false },
];
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const HOVER = matchMedia("(hover: hover) and (pointer: fine)").matches;
function setLive(card, on) {
  card.classList.toggle("is-live", on);
  const v = card.querySelector("video");
  if (!v || REDUCED) return;
  if (on) {
    if (!v.src) v.src = v.dataset.src;
    v.play().then(() => card.classList.add("is-playing")).catch(() => {});
  } else { v.pause(); }
}
let cardIO = null;
function wireCards() {
  const cards = [...document.querySelectorAll(".svc")];
  if (HOVER) {
    cards.forEach((c) => {
      c.addEventListener("pointerenter", () => setLive(c, true));
      c.addEventListener("pointerleave", () => setLive(c, false));
      c.addEventListener("focus", () => setLive(c, true));
      c.addEventListener("blur", () => setLive(c, false));
    });
  } else {
    // Touch screens have no hover: bring the card in the middle of the screen to life.
    cardIO && cardIO.disconnect();
    cardIO = new IntersectionObserver((es) => es.forEach((e) => setLive(e.target, e.isIntersecting)),
      { rootMargin: "-35% 0px -35% 0px" });
    cards.forEach((c) => cardIO.observe(c));
  }
}

function buildChapters() {
  const L = lang();
  document.getElementById("chapter-panels").innerHTML = CHAPTERS.slice(1).map((c, i) => `
    <article class="panel" data-ch="${i + 1}">
      <p class="eyebrow">${c.n} · ${c.label[L]}</p>
      <h2>${c.title[L]}</h2>
      <ul class="rows">${c.rows.map(row).join("")}</ul>
      ${c.note ? `<p class="note">${c.note[L]}</p>` : ""}
      <div class="cta-row">
        <span class="btn-track"><button class="btn" type="button" data-book="${c.book}">${ARROW}<span class="btn-label">${t("cta.bookthis")}</span></button></span>
        <a class="link-btn" href="#prices">${t("cta.pricing")}</a>
      </div>
    </article>`).join("");
  document.getElementById("film-index").innerHTML = CHAPTERS.map((c, i) =>
    `<li><button type="button" data-seek="${i}"><span>${c.n}</span> ${c.label[L]}</button></li>`).join("");
  document.getElementById("pr-h2").innerHTML = t("pr.h2");
  document.getElementById("svc-grid").innerHTML = SVC_CARDS.map((c, i) => {
    const s = c.id ? serviceById(c.id) : null;
    const name = s ? s[L] : t("svc.detailing");
    const sub = s ? (s.time || "") : t("svc.detailing.sub");
    const amt = s ? price(s) : `<small>${t("from")}</small> $80`;
    return `
    <button class="svc" type="button" data-book="${c.book || c.id}" style="--i:${i}" aria-label="${t("cta.bookthis")}: ${name}">
      <span class="svc-media">
        <img src="../media/svc/${c.media}.jpg" width="1040" height="650" alt="" loading="lazy">
        ${c.video ? `<video muted loop playsinline preload="none" data-src="../media/svc/${c.media}.mp4" aria-hidden="true"></video>` : ""}
      </span>
      <span class="svc-shade"></span>
      <span class="svc-body">
        <span class="svc-name">${name}</span>
        ${sub ? `<span class="svc-sub">${sub}</span>` : ""}
        <span class="svc-price">${amt}<svg class="svc-go" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg></span>
      </span>
    </button>`;
  }).join("");
  wireCards();
  film && film.refresh();
}

let film = null;
initUI();
buildChapters();
document.addEventListener("lang:change", buildChapters);


const pin = document.getElementById("pin");
film = initFilm({
  section: document.getElementById("film"), pin, canvas: document.getElementById("reel"),
  clips: [
    { base: "../frames/f1/", d: 180, m: 90 },
    { base: "../frames/f2/", d: 180, m: 90 },
    { base: "../frames/f3/", d: 180, m: 90 },
    { base: "../frames/f4/", d: 180, m: 90 },
    { base: "../frames/f5/", d: 180, m: 90 },
  ],
  holds: [0.03, 0.55, 0.55, 0.6, 0.6, 0.7],
  focus: [0.56, 0.62, 0.5, 0.56, 0.55, 0.62],
  shifts: [0.12, 0.14, 0.2, 0.14, 0.16, 0.24],
  getPanels: () => [...pin.querySelectorAll(".panel")],
  onChapter: (ch) => document.querySelectorAll("[data-seek]").forEach((b) => b.setAttribute("aria-current", String(+b.dataset.seek === ch))),
  onReady: () => document.documentElement.classList.add("ready"),
});
document.getElementById("film-index").addEventListener("click", (e) => { const b = e.target.closest("[data-seek]"); if (b) film.seek(+b.dataset.seek); });
