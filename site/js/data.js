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
  { id: "oil", group: "oil", price: 80, from: true, time: "~45-60 min", en: "Oil change, fully synthetic", es: "Cambio de aceite, 100% sintético", fr: "Vidange d’huile, 100 % synthétique" },
  { id: "brakes", group: "brakes", price: 250, from: true, en: "Brake job", es: "Servicio de frenos", fr: "Service de freins" },
  { id: "tirechange", group: "tires", price: 120, time: "~45-60 min", en: "Tire change, on and off rims", es: "Cambio de llantas, montaje y desmontaje", fr: "Changement de pneus, montage et démontage" },
  { id: "align2", group: "tires", price: 80, en: "Wheel alignment, 2-wheel", es: "Alineación, 2 ruedas", fr: "Alignement, 2 roues" },
  { id: "align4", group: "tires", price: 140, en: "Wheel alignment, 4-wheel 3D laser", es: "Alineación láser 3D, 4 ruedas", fr: "Alignement laser 3D, 4 roues" },
  { id: "storage", group: "tires", price: 120, en: "Seasonal tire storage", es: "Almacenamiento de llantas por temporada", fr: "Entreposage saisonnier de pneus" },
  { id: "plug", group: "tires", price: 30, en: "Tire plug", es: "Tapón de llanta", fr: "Mèche de pneu" },
  { id: "patch", group: "tires", price: 45, en: "Tire patch", es: "Parche de llanta", fr: "Rustine de pneu" },
  { id: "valve", group: "tires", price: 30, en: "Valve replacement", es: "Cambio de válvula", fr: "Remplacement de valve" },
  { id: "tpms", group: "tires", price: 60, en: "TPMS supply and install", es: "Sensor TPMS, suministro e instalación", fr: "Capteur TPMS, fourni et installé" },
  { id: "undercoat", group: "undercoating", price: 130, from: true, en: "Undercoating, rust protection", es: "Antioxidante para chasis", fr: "Antirouille pour dessous de caisse" },
  { id: "det-basic-sedan", group: "detailing", price: 80, en: "Basic detail, sedan", es: "Detallado básico, sedán", fr: "Esthétique de base, berline" },
  { id: "det-basic-suv", group: "detailing", price: 100, en: "Basic detail, SUV", es: "Detallado básico, SUV", fr: "Esthétique de base, VUS" },
  { id: "det-ie-sedan", group: "detailing", price: 120, en: "Interior and exterior detail, sedan", es: "Detallado interior y exterior, sedán", fr: "Intérieur et extérieur, berline" },
  { id: "det-ie-suv", group: "detailing", price: 150, en: "Interior and exterior detail, SUV", es: "Detallado interior y exterior, SUV", fr: "Intérieur et extérieur, VUS" },
  { id: "det-deep-sedan", group: "detailing", price: 150, en: "Full deep clean, sedan", es: "Limpieza profunda completa, sedán", fr: "Nettoyage en profondeur, berline" },
  { id: "det-deep-suv", group: "detailing", price: 200, en: "Full deep clean, SUV", es: "Limpieza profunda completa, SUV", fr: "Nettoyage en profondeur, VUS" },
  { id: "diag", group: "extras", price: 120, en: "Car diagnosis", es: "Diagnóstico del vehículo", fr: "Diagnostic du véhicule" },
];

export const GROUPS = [
  { id: "oil", en: "Oil & fluids", es: "Aceite y fluidos", fr: "Huile et fluides" },
  { id: "brakes", en: "Brakes", es: "Frenos", fr: "Freins" },
  { id: "tires", en: "Tires & alignment", es: "Llantas y alineación", fr: "Pneus et alignement" },
  { id: "undercoating", en: "Undercoating", es: "Antioxidante", fr: "Antirouille" },
  { id: "detailing", en: "Detailing", es: "Detallado", fr: "Esthétique auto" },
  { id: "extras", en: "Diagnostics & extras", es: "Diagnóstico y extras", fr: "Diagnostic et extras" },
];

// The four hotspots on the 3D assembly.
export const HOTSPOTS = [
  { id: "tire", service: "tirechange", en: "Tire & wheel", es: "Llanta y rin", priceEn: "Tire change $120 · Alignment from $80", priceEs: "Cambio de llantas $120 · Alineación desde $80", fr: "Pneu et roue", priceFr: "Changement de pneus 120 $ · Alignement dès 80 $" },
  { id: "brake", service: "brakes", en: "Brake assembly", es: "Frenos", priceEn: "Brake job from $250", priceEs: "Frenos desde $250", fr: "Freins", priceFr: "Freins à partir de 250 $" },
  { id: "oil", service: "oil", en: "Oil & filter", es: "Aceite y filtro", priceEn: "Synthetic oil change from $80", priceEs: "Aceite sintético desde $80", fr: "Huile et filtre", priceFr: "Vidange synthétique dès 80 $" },
  { id: "under", service: "undercoat", en: "Undercarriage", es: "Chasis", priceEn: "Undercoating from $130", priceEs: "Antioxidante desde $130", fr: "Dessous de caisse", priceFr: "Antirouille à partir de 130 $" },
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
