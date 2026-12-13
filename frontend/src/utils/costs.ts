import type { CostComponentKey } from "../types";

export const COST_COMPONENT_KEYS: CostComponentKey[] = [
  "productLines",
  "delivery",
  "service",
  "bags",
  "tips",
  "priority",
  "smallOrder",
  "donation",
  "coupon",
  "joker",
];
export const CHARGE_KEYS: CostComponentKey[] = [
  "delivery",
  "service",
  "bags",
  "tips",
  "priority",
  "smallOrder",
  "donation",
];

export const COST_LABELS: Record<CostComponentKey, string> = {
  productLines: "Προϊόντα και εκπτώσεις",
  delivery: "Παράδοση",
  service: "Χρέωση υπηρεσίας",
  bags: "Σακούλες",
  tips: "Φιλοδωρήματα",
  priority: "Προτεραιότητα",
  smallOrder: "Χρέωση μικρής παραγγελίας",
  donation: "Δωρεές",
  coupon: "Επιπλέον έκπτωση κουπονιών",
  joker: "Πεινιάτα",
};

export const CHARGE_COLORS: Record<string, string> = {
  delivery: "#2563eb",
  service: "#7c3aed",
  bags: "#0d9488",
  tips: "#ea580c",
  priority: "#c026d3",
  smallOrder: "#dc2626",
  donation: "#475569",
};
