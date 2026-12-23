import { describe, expect, it } from "vitest";
import { buildCategoryRows, categoryOptions } from "./categoryAnalytics";
import { testOrders } from "../test/fixtures";

describe("category spending", () => {
  const history = testOrders.history.map((entry, index) => ({
    ...entry,
    price: [0.1, 0.2, 0.3, 0][index],
    category: {
      vertical:
        index < 2
          ? ("food" as const)
          : index === 2
            ? ("darkstores" as const)
            : null,
      cuisine: index < 2 ? "kafes" : null,
    },
  }));
  it("includes unknown and undated orders and conserves cents, counts and the full spending denominator", () => {
    for (const dimension of ["vertical", "cuisine"] as const) {
      const summary = buildCategoryRows(history, dimension);
      expect(summary.totalPrice).toBe(0.6);
      expect(
        summary.rows.reduce(
          (sum, row) => sum + Math.round(row.totalPrice * 100),
          0,
        ),
      ).toBe(60);
      expect(summary.rows.reduce((sum, row) => sum + row.orders, 0)).toBe(4);
      expect(
        summary.rows.reduce((sum, row) => sum + (row.share ?? 0), 0),
      ).toBeCloseTo(100);
      expect(summary.rows.find((row) => row.value === "unknown")).toMatchObject(
        {
          label: "Άγνωστη κατηγορία",
          orders: dimension === "vertical" ? 1 : 2,
        },
      );
    }
    expect(buildCategoryRows(history, "cuisine")).toMatchObject({
      knownOrders: 2,
      totalOrders: 4,
    });
    expect(
      buildCategoryRows(history, "cuisine").rows.find(
        (row) => row.value === "kafes",
      ),
    ).toMatchObject({ totalPrice: 0.3, orders: 2, average: 0.15, share: 50 });
  });

  it("retains signed amounts without inventing percentages for a zero or negative total", () => {
    const adjusted = history.map((entry, index) => ({
      ...entry,
      price: index === 0 ? -1 : 0,
    }));
    expect(buildCategoryRows(adjusted, "vertical").totalPrice).toBe(-1);
    expect(
      buildCategoryRows(adjusted, "vertical").rows.every(
        (row) => row.share === null,
      ),
    ).toBe(true);
    expect(
      buildCategoryRows(
        history.map((entry) => ({ ...entry, price: 0 })),
        "vertical",
      ).rows.every((row) => row.share === null),
    ).toBe(true);
    expect(buildCategoryRows([], "cuisine")).toEqual({
      rows: [],
      totalPrice: 0,
      totalOrders: 0,
      knownOrders: 0,
    });
  });

  it("offers only observed filter values with one option for unknown categories", () => {
    expect(categoryOptions(history, "cuisine")).toEqual([
      { value: "unknown", label: "Άγνωστη κατηγορία" },
      { value: "kafes", label: "Καφές" },
    ]);
  });
});
