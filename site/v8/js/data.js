// Single source of truth for shop facts and the price list.
// Prices come from the shop's own promo graphics. Do not add numbers that are not here.
export const SHOP = {
  name: "Canadian Legacy Auto & Tire Service",
  address: "10 Cariboo Ave, Toronto, ON M6P 3T6",
  phone: "(647) 334-3628",
  tel: "tel:+16473343628",
  email: "canadianlegacyauto@gmail.com",
  cal: "ns-1i5iwa",
  map: "https://www.google.com/maps/search/?api=1&query=10+Cariboo+Ave+Toronto+ON+M6P+3T6",
};

// from: true means the price is a starting price ("starts at").
export const SERVICES = [
  { id: "oil", group: "oil", price: 80, from: true, time: "~45-60 min", en: "Oil change, fully synthetic", fr: "Vidange d’huile, 100 % synthétique" },
  { id: "brakes", group: "brakes", price: 250, from: true, en: "Brake job", fr: "Service de freins" },
  { id: "tirechange", group: "tires", price: 120, time: "~45-60 min", en: "Tire change, on and off rims", fr: "Changement de pneus, montage et démontage" },
  { id: "align2", group: "tires", price: 80, en: "Wheel alignment, 2-wheel", fr: "Alignement, 2 roues" },
  { id: "align4", group: "tires", price: 140, en: "Wheel alignment, 4-wheel 3D laser", fr: "Alignement laser 3D, 4 roues" },
  { id: "storage", group: "tires", price: 120, en: "Seasonal tire storage", fr: "Entreposage saisonnier de pneus" },
  { id: "plug", group: "tires", price: 30, en: "Tire plug", fr: "Mèche de pneu" },
  { id: "patch", group: "tires", price: 45, en: "Tire patch", fr: "Rustine de pneu" },
  { id: "valve", group: "tires", price: 30, en: "Valve replacement", fr: "Remplacement de valve" },
  { id: "tpms", group: "tires", price: 60, en: "TPMS supply and install", fr: "Capteur TPMS, fourni et installé" },
  { id: "undercoat", group: "undercoating", price: 130, from: true, en: "Undercoating, rust protection", fr: "Antirouille pour dessous de caisse" },
  { id: "det-basic-sedan", group: "detailing", price: 80, en: "Basic detail, sedan", fr: "Esthétique de base, berline" },
  { id: "det-basic-suv", group: "detailing", price: 100, en: "Basic detail, SUV", fr: "Esthétique de base, VUS" },
  { id: "det-ie-sedan", group: "detailing", price: 120, en: "Interior and exterior detail, sedan", fr: "Intérieur et extérieur, berline" },
  { id: "det-ie-suv", group: "detailing", price: 150, en: "Interior and exterior detail, SUV", fr: "Intérieur et extérieur, VUS" },
  { id: "det-deep-sedan", group: "detailing", price: 150, en: "Full deep clean, sedan", fr: "Nettoyage en profondeur, berline" },
  { id: "det-deep-suv", group: "detailing", price: 200, en: "Full deep clean, SUV", fr: "Nettoyage en profondeur, VUS" },
  { id: "diag", group: "extras", price: 120, en: "Car diagnosis", fr: "Diagnostic du véhicule" },
];

export const GROUPS = [
  { id: "oil", en: "Oil & fluids", fr: "Huile et fluides" },
  { id: "brakes", en: "Brakes", fr: "Freins" },
  { id: "tires", en: "Tires & alignment", fr: "Pneus et alignement" },
  { id: "undercoating", en: "Undercoating", fr: "Antirouille" },
  { id: "detailing", en: "Detailing", fr: "Esthétique auto" },
  { id: "extras", en: "Diagnostics & extras", fr: "Diagnostic et extras" },
];

// The four hotspots on the 3D assembly.
export const HOTSPOTS = [
  { id: "tire", service: "tirechange", en: "Tire & wheel", priceEn: "Tire change $120 · Alignment from $80", fr: "Pneu et roue", priceFr: "Changement de pneus 120 $ · Alignement dès 80 $" },
  { id: "brake", service: "brakes", en: "Brake assembly", priceEn: "Brake job from $250", fr: "Freins", priceFr: "Freins à partir de 250 $" },
  { id: "oil", service: "oil", en: "Oil & filter", priceEn: "Synthetic oil change from $80", fr: "Huile et filtre", priceFr: "Vidange synthétique dès 80 $" },
  { id: "under", service: "undercoat", en: "Undercarriage", priceEn: "Undercoating from $130", fr: "Dessous de caisse", priceFr: "Antirouille à partir de 130 $" },
];

// "My Visit" selection, kept across pages.
const KEY = "cl_visit";
export const visit = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } },
  has(id) { return this.get().includes(id); },
  toggle(id) {
    const v = this.get(); const i = v.indexOf(id);
    if (i < 0) v.push(id); else v.splice(i, 1);
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
    document.dispatchEvent(new CustomEvent("visit:change", { detail: v }));
    return i < 0;
  },
};
export const serviceById = (id) => SERVICES.find((s) => s.id === id);
