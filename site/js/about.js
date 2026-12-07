import { initUI, addStrings } from "./ui.js";
import tireStrings from "./tires-strings.js";
import { terrain } from "../vendor/hairline.js";

addStrings({
  "ab.eyebrow": { en: "About", es: "Nosotros", fr: "À propos" },
  "ab.h1": { en: "A new shop on Cariboo Ave, doing it right from day one.", es: "Un taller nuevo en Cariboo Ave, haciendo las cosas bien desde el primer día.", fr: "Un nouvel atelier sur Cariboo Ave, qui fait bien les choses dès le premier jour." },
  "ab.p1": { en: "Canadian Legacy Auto & Tire Service opened on December 1 at 10 Cariboo Ave in Toronto. We are a new tire and auto maintenance shop, and we built it around two things: fair pricing and doing the job right.",
    es: "Canadian Legacy Auto & Tire Service abrió el 1 de diciembre en 10 Cariboo Ave, Toronto. Somos un taller nuevo de llantas y mantenimiento automotriz, construido sobre dos cosas: precios justos y hacer bien el trabajo.",
    fr: "Canadian Legacy Auto & Tire Service a ouvert le 1er décembre au 10 Cariboo Ave, à Toronto. Nous sommes un nouvel atelier de pneus et d’entretien automobile, bâti autour de deux choses : des prix justes et un travail bien fait." },
  "ab.p2": { en: "We work on all makes and models. We are licensed and insured. Most jobs are done within the hour, and we text you when your car is ready.",
    es: "Trabajamos con todas las marcas y modelos. Contamos con licencia y seguro. La mayoría de los trabajos quedan listos en menos de una hora y le enviamos un mensaje cuando su auto esté listo.",
    fr: "Nous travaillons sur toutes les marques et tous les modèles. Nous sommes agréés et assurés. La plupart des travaux sont terminés en moins d’une heure, et nous vous textons quand votre véhicule est prêt." },
  "ab.p3": { en: "Hablamos español. Our team serves customers in English and Spanish.", es: "Hablamos español. Nuestro equipo atiende en inglés y en español.", fr: "Hablamos español. Notre équipe sert les clients en anglais et en espagnol." },
  "ab.std.eyebrow": { en: "What you get every visit", es: "Lo que recibe en cada visita", fr: "Ce que vous obtenez à chaque visite" },
  "ab.std1.t": { en: "Price before we start", es: "Precio antes de empezar", fr: "Le prix avant de commencer" },
  "ab.std1.p": { en: "You see the price first. Work begins after you say yes.", es: "Primero ve el precio. El trabajo empieza cuando usted dice que sí.", fr: "Vous voyez le prix d’abord. Les travaux commencent après votre accord." },
  "ab.std2.t": { en: "We show you what is worn", es: "Le mostramos lo desgastado", fr: "Nous vous montrons ce qui est usé" },
  "ab.std2.p": { en: "You see the worn part yourself before it is replaced.", es: "Usted mismo ve la pieza desgastada antes de cambiarla.", fr: "Vous voyez vous-même la pièce usée avant son remplacement." },
  "ab.std3.t": { en: "Done to manufacturer spec", es: "Según la especificación del fabricante", fr: "Selon les normes du fabricant" },
  "ab.std3.p": { en: "Each job is finished to the specification for your vehicle.", es: "Cada trabajo se termina según la especificación de su vehículo.", fr: "Chaque travail est réalisé selon les normes de votre véhicule." },
  "ab.std4.t": { en: "Text when it is ready", es: "Mensaje cuando esté listo", fr: "Un texto quand c’est prêt" },
  "ab.std4.p": { en: "We text you the moment your car is ready. Most jobs are done within the hour.", es: "Le enviamos un mensaje en cuanto su auto esté listo. La mayoría de los trabajos toman menos de una hora.", fr: "Nous vous textons dès que votre véhicule est prêt. La plupart des travaux prennent moins d’une heure." },
  "ab.rated": { en: "Rated on Google", es: "En Google", fr: "Sur Google" },
  "ab.makes": { en: "All Makes & Models", es: "Todas las marcas y modelos", fr: "Toutes marques et modèles" },
  "ab.cta": { en: "Book a time that works for you. Online booking is open 24/7.", es: "Reserve el horario que le convenga. La reserva en línea está abierta 24/7.", fr: "Réservez l’heure qui vous convient. La réservation en ligne est ouverte 24/7." },
});
addStrings(tireStrings);
initUI();
terrain(document.getElementById("terrain"), { play: true, intensity: 0.4, theme: "dark", label: "Decorative surface plot" });
document.documentElement.classList.add("ready");

// expanding cards: hover, focus or tap makes a card the active one
const stdCards = [...document.querySelectorAll(".std")];
const activate = (c) => stdCards.forEach((x) => x.classList.toggle("on", x === c));
stdCards.forEach((c) => ["pointerenter", "focus", "click"].forEach((ev) => c.addEventListener(ev, () => activate(c))));
