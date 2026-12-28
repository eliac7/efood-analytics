import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";
import { PaymentMethods, Platforms } from "../../../types";
import DashboardCard from "../Cards/DashboardCard";
import { highestCount, NO_DATA } from "../../../utils/helpers";
import { categoryColor, useChartTheme } from "../chartTheme";

const capitalize = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

function PlatformAndPaymentChart({
  data,
  title,
  formatLabel = capitalize,
}: {
  data: Platforms | PaymentMethods;
  title: string;
  formatLabel?: (key: string) => string;
}) {
  const chartTheme = useChartTheme();

  const options = useMemo(
    () => ({
      options: {
        labels: Object.keys(data).map(formatLabel),
        colors: Object.keys(data).map((key) =>
          categoryColor(key, chartTheme.categories),
        ),
        stroke: { colors: [chartTheme.panel], width: 2 },
        legend: { position: "bottom" as const, labels: { colors: chartTheme.ink } },
        dataLabels: { style: { fontWeight: 700 }, dropShadow: { enabled: false } },
        plotOptions: { pie: { donut: { size: "58%" } } },
        tooltip: { enabled: true },
        chart: {
          foreColor: chartTheme.ink2,
          fontFamily: chartTheme.fontFamily,
        },
      },
      series: Object.values(data),
    }),
    [data, chartTheme, formatLabel],
  );

  return (
    <DashboardCard
      title={title}
      value={
        highestCount(data) ? (
          <ReactApexChart
            type="donut"
            options={options.options}
            series={options.series}
            height={300}
          />
        ) : (
          NO_DATA
        )
      }
    />
  );
}

export default PlatformAndPaymentChart;
