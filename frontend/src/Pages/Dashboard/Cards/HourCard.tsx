import { Text } from "@mantine/core";
import { Phases } from "../../../types";
import { highestCount, NO_DATA } from "../../../utils/helpers";
import DashboardCard from "./DashboardCard";

const PHASES: Record<string, { label: string; hours: string }> = {
  morning: { label: "πρωί", hours: "06:00-12:00" },
  noon: { label: "μεσημέρι", hours: "12:00-17:00" },
  afternoon: { label: "απόγευμα", hours: "17:00-20:00" },
  night: { label: "νύχτα", hours: "20:00-06:00" },
};

export default function HourCard({
  title,
  value,
}: {
  title: string;
  value: Phases;
}) {
  const mostFrequent = highestCount({ ...value });
  const phase = PHASES[mostFrequent?.[0] ?? "morning"] ?? PHASES.morning;
  const orders = mostFrequent?.[1];

  return (
    <DashboardCard
      title={title}
      value={
        <Text size="lg" lh={1.5}>
          {mostFrequent ? (
            <>
              Τις περισσότερες φορές, λιγουρεύτηκες{" "}
              {phase.label === "νύχτα" ? "τη " : "το "}
              <b>
                {phase.label} ({phase.hours})
              </b>{" "}
              με <span className="price-box">{orders}</span> παραγγελίες
              συνολικά
            </>
          ) : (
            NO_DATA
          )}
        </Text>
      }
    />
  );
}
