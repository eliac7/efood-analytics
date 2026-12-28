import type { EfoodOrder, OrderCategory } from "../../../analyticsTypes.js";

export type CategoryDimension = keyof OrderCategory;
export const UNKNOWN_CATEGORY = "unknown";
export const VERTICAL_LABELS = new Map<string, string>([
  ["food", "Φαγητό και καφές"],
  ["supermarket", "Supermarket"],
  ["agora", "Λοιπά καταστήματα"],
  ["darkstores", "efood market"],
]);
// Explicit mapping of the primary_cuisine codes observed in the history snapshot.
export const CUISINE_LABELS = new Map<string, string>([
  ["kafes", "Καφές"],
  ["pizza", "Πίτσα"],
  ["supermarket", "Supermarket"],
  ["souvlakia", "Σουβλάκια"],
  ["burger", "Burger"],
  ["kotopoyla", "Κοτόπουλο"],
  ["italiki", "Ιταλική κουζίνα"],
  ["crepes", "Κρέπες"],
  ["artopoiimata", "Αρτοποιήματα"],
  ["koulouria", "Κουλούρια"],
  ["sandwich", "Sandwich"],
  ["mini-market", "Mini market"],
  ["psita", "Ψητά"],
  ["efood-market", "efood market"],
  ["zaharoplastio", "Ζαχαροπλαστείο"],
  ["salates", "Σαλάτες"],
  ["magireuta", "Μαγειρευτά"],
  ["bougatsa", "Μπουγάτσα"],
  ["thalassina", "Θαλασσινά"],
  ["donuts", "Donuts"],
  ["sfoliates", "Σφολιάτες"],
  ["piroski", "Πιροσκί"],
]);
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const code = (v: unknown) =>
  typeof v === "string" ? v.trim().toLowerCase() : "";
export const categoryLabels = (dimension: CategoryDimension) =>
  dimension === "vertical" ? VERTICAL_LABELS : CUISINE_LABELS;
export const categoryLabel = (
  dimension: CategoryDimension,
  value: string | null,
) => categoryLabels(dimension).get(value ?? "") ?? "Άγνωστη κατηγορία";

/** Read only the documented fields. Never infer categories from names or other attributes. */
export function getOrderCategory(order: EfoodOrder): OrderCategory {
  const vertical = record(order.restaurant.vertical)
    ? code(order.restaurant.vertical.name)
    : "";
  const cuisines = Array.isArray(order.attributes)
    ? order.attributes
        .filter((value): value is string => typeof value === "string")
        .map(code)
        .filter((value) => value.startsWith("primary_cuisine:"))
        .map((value) => value.slice("primary_cuisine:".length).trim())
    : [];
  const unique = [...new Set(cuisines)];
  return {
    vertical: VERTICAL_LABELS.has(vertical)
      ? (vertical as OrderCategory["vertical"])
      : null,
    cuisine:
      unique.length === 1 && CUISINE_LABELS.has(unique[0]) ? unique[0] : null,
  };
}

export function isOrderCategory(value: unknown): value is OrderCategory {
  return (
    record(value) &&
    Object.keys(value).length === 2 &&
    Object.keys(value).every(
      (key) => key === "vertical" || key === "cuisine",
    ) &&
    (value.vertical === null ||
      (typeof value.vertical === "string" &&
        VERTICAL_LABELS.has(value.vertical))) &&
    (value.cuisine === null ||
      (typeof value.cuisine === "string" && CUISINE_LABELS.has(value.cuisine)))
  );
}
