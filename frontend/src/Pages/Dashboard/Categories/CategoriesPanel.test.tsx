import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "../../../test/render";
import { testOrders } from "../../../test/fixtures";
import CategoriesPanel from "./CategoriesPanel";

describe("category panel", () => {
  it("shows coverage and unknown spending when switching from vertical to primary category", () => {
    const onShowOrders = vi.fn();
    renderWithProviders(
      <CategoriesPanel
        history={testOrders.history}
        onShowOrders={onShowOrders}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Γνωστή κατηγορία σε 4 από 4",
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Ανάλυση αγορών" }), {
      target: { value: "cuisine" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Γνωστή κατηγορία σε 3 από 4",
    );
    const table = screen.getByRole("table", {
      name: "Δαπάνη ανά κατηγορία καταστήματος",
    });
    expect(
      within(table).getByRole("row", { name: /Άγνωστη κατηγορία/ }),
    ).toHaveTextContent("7,00");
    fireEvent.click(
      screen.getByRole("button", {
        name: "Παραγγελίες κατηγορίας: Άγνωστη κατηγορία",
      }),
    );
    expect(onShowOrders).toHaveBeenCalledWith("cuisine", "unknown");
  });

  it("keeps zero spending visible and handles an empty selection", () => {
    const { unmount } = renderWithProviders(
      <CategoriesPanel
        history={testOrders.history.map((entry) => ({ ...entry, price: 0 }))}
        onShowOrders={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("row", { name: /Φαγητό και καφές/ }),
    ).toHaveTextContent("0,00");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    unmount();
    renderWithProviders(
      <CategoriesPanel history={[]} onShowOrders={vi.fn()} />,
    );
    expect(
      screen.getByText("Δεν βρέθηκαν παραγγελίες με αυτά τα φίλτρα."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
