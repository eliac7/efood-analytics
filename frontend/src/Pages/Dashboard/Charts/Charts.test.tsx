import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import { renderWithProviders } from "../../../test/render";
import { NO_DATA } from "../../../utils/helpers";
import WeekdayChart from "./WeekdayChart";
import PlatformAndPaymentChart from "./PlatformAndPaymentChart";
import { paymentLabel } from "../../../utils/ordersAnalytics";

vi.mock("react-apexcharts", () => ({
  default: ({
    options,
  }: {
    options: { xaxis?: { categories: string[] }; labels?: string[] };
  }) => (
    <div data-testid="chart">
      {(options.xaxis?.categories ?? options.labels)?.join(",")}
    </div>
  ),
}));

describe("chart periods", () => {
  it("updates axis categories together with the selected period", () => {
    const { rerender } = render(
      <WeekdayChart data={{ March: 2, December: 1 }} title="Months" />,
      {
        wrapper: ({ children }) => (
          <MantineProvider>{children}</MantineProvider>
        ),
      },
    );
    expect(screen.getByTestId("chart")).toHaveTextContent("March,December");
    rerender(<WeekdayChart data={{ December: 1 }} title="Months" />);
    expect(screen.getByTestId("chart")).toHaveTextContent(/^December$/);
  });
  it("names payment methods with their labels and keeps other keys capitalized", () => {
    renderWithProviders(
      <>
        <PlatformAndPaymentChart
          data={{ revolutpay: 2, cash: 1 }}
          title="Payments"
          formatLabel={paymentLabel}
        />
        <PlatformAndPaymentChart data={{ web: 1 }} title="Platforms" />
      </>,
    );
    const [payments, platforms] = screen.getAllByTestId("chart");
    expect(payments).toHaveTextContent("Revolut Pay,Μετρητά");
    expect(platforms).toHaveTextContent(/^Web$/);
  });
  it("shows a fallback instead of drawing charts without observations", () => {
    renderWithProviders(
      <>
        <WeekdayChart data={{}} title="Months" />
        <PlatformAndPaymentChart data={{ web: 0 }} title="Platforms" />
      </>,
    );
    expect(screen.getAllByText(NO_DATA)).toHaveLength(2);
    expect(screen.queryByTestId("chart")).not.toBeInTheDocument();
  });
});
