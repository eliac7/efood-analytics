import type { OrderHistoryEntry } from "../types";
import { toCents } from "../../../backend/services/analytics/orders/money.js";
import {
  categoryLabel,
  UNKNOWN_CATEGORY,
  type CategoryDimension,
} from "../../../backend/services/analytics/orders/categories.js";

export function buildCategoryRows(
  history: OrderHistoryEntry[],
  dimension: CategoryDimension,
) {
  const groups = new Map<string, { cents: number; orders: number }>();
  let totalCents = 0,
    knownOrders = 0;
  for (const entry of history) {
    const value = entry.category?.[dimension] ?? UNKNOWN_CATEGORY;
    const group = groups.get(value) ?? { cents: 0, orders: 0 };
    const cents = toCents(entry.price);
    group.cents += cents;
    group.orders++;
    groups.set(value, group);
    totalCents += cents;
    if (value !== UNKNOWN_CATEGORY) knownOrders++;
  }
  const rows = [...groups]
    .map(([value, group]) => ({
      value,
      label: categoryLabel(dimension, value),
      totalPrice: group.cents / 100,
      orders: group.orders,
      average: group.cents / group.orders / 100,
      share: totalCents > 0 ? (group.cents / totalCents) * 100 : null,
    }))
    .sort(
      (a, b) =>
        b.totalPrice - a.totalPrice || a.label.localeCompare(b.label, "el"),
    );
  return {
    rows,
    totalPrice: totalCents / 100,
    knownOrders,
    totalOrders: history.length,
  };
}

export function categoryOptions(
  history: OrderHistoryEntry[],
  dimension: CategoryDimension,
) {
  return [
    ...new Set(
      history.map((entry) => entry.category?.[dimension] ?? UNKNOWN_CATEGORY),
    ),
  ]
    .map((value) => ({ value, label: categoryLabel(dimension, value) }))
    .sort((a, b) => a.label.localeCompare(b.label, "el"));
}
