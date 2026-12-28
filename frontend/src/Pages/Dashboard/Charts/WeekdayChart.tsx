import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";
import DashboardCard from "../Cards/DashboardCard";
import { highestCount, NO_DATA } from "../../../utils/helpers";
import { useChartTheme } from "../chartTheme";

function WeekdayChart({
  data,
  title,
}: {
  data: { [key: string]: number };
  title: string;
}) {
  const chartTheme = useChartTheme();

  const options = useMemo(
    () => ({
      options: {
        xaxis: { categories: Object.keys(data) },
        colors: [chartTheme.spend],
        dataLabels: {
          enabled: true,
          style: { colors: ["#1c1a17"], fontWeight: 700 },
        },
        stroke: { colors: [chartTheme.panel], width: 2 },
        plotOptions: { heatmap: { radius: 4, shadeIntensity: 0.6 } },
        tooltip: { enabled: false },
        chart: {
          toolbar: { show: false },
          foreColor: chartTheme.ink2,
          fontFamily: chartTheme.fontFamily,
        },
      },
      series: [
        {
          name: "Παραγγελίες",
          data: Object.keys(data).map((key) => ({ x: key, y: data[key] })),
        },
      ],
    }),
    [data, chartTheme],
  );

  return (
    <DashboardCard
      title={title}
      value={
        highestCount(data) ? (
          <ReactApexChart
            type="heatmap"
            options={options.options}
            series={options.series}
            height={150}
          />
        ) : (
          NO_DATA
        )
      }
    />
  );
}

export default WeekdayChart;
