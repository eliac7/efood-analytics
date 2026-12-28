import { describe, expect, it } from "vitest";
import {
  getOrderCategory,
  isOrderCategory,
} from "../services/analytics/orders/categories.js";
import { costOrder } from "./fixtures/cost-orders.js";
import { normalizeOrders } from "../services/orderValidation.js";
import { toOrderHistory } from "../services/orderHistory.js";

describe("order categories", () => {
  it("maps observed vertical and primary cuisine fields through normalization and safe history", () => {
    const inputs = [
      ["food", "KAFES", "kafes"],
      ["supermarket", "Supermarket", "supermarket"],
      ["agora", "mini-market", "mini-market"],
      ["darkstores", "efood-market", "efood-market"],
    ];
    for (const [vertical, rawCuisine, cuisine] of inputs) {
      const [entry] = toOrderHistory(
        normalizeOrders([
          costOrder({
            restaurant: { id: "store", vertical: { name: vertical } },
            attributes: [`primary_cuisine:${rawCuisine}`, "irrelevant:private"],
          }),
        ]),
      );
      expect(entry.category).toEqual({ vertical, cuisine });
      expect(isOrderCategory(entry.category)).toBe(true);
      expect(JSON.stringify(entry)).not.toContain("irrelevant");
    }
  });

  it("does not infer missing or unsupported categories from a store name or unrelated fields", () => {
    for (const vertical of [
      null,
      "food",
      {},
      { name: "new_kind" },
      { name: 4 },
      { name: "constructor" },
    ]) {
      const order = costOrder({
        restaurant: { id: "store", name: "Coffee Pizza Supermarket", vertical },
        attributes: [
          "cuisine:kafes",
          "primary_cuisine:unseen",
          { primary_cuisine: "pizza" },
        ],
      });
      expect(getOrderCategory(order)).toEqual({
        vertical: null,
        cuisine: null,
      });
    }
  });

  it("normalizes whitespace and duplicates but treats contradictory or malformed primary cuisines as unknown", () => {
    const category = (attributes: unknown) =>
      getOrderCategory(
        costOrder({
          restaurant: { id: "store", vertical: { name: " FOOD " } },
          attributes,
        }),
      );
    expect(
      category([" primary_cuisine:KAFES ", "primary_cuisine:kafes"]),
    ).toEqual({ vertical: "food", cuisine: "kafes" });
    for (const attrs of [
      undefined,
      {},
      ["primary_cuisine:kafes", "primary_cuisine:pizza"],
      ["primary_cuisine:kafes", "primary_cuisine:"],
      ["primary_cuisine:__proto__"],
    ]) {
      expect(category(attrs)).toEqual({ vertical: "food", cuisine: null });
    }
  });

  it("accepts explicit unknowns and rejects unapproved or extra client category fields", () => {
    expect(isOrderCategory({ vertical: null, cuisine: null })).toBe(true);
    for (const value of [
      undefined,
      {},
      { vertical: "food" },
      { vertical: "new", cuisine: null },
      { vertical: "food", cuisine: "constructor" },
      { vertical: null, cuisine: null, attributes: ["secret"] },
    ])
      expect(isOrderCategory(value)).toBe(false);
  });
});
