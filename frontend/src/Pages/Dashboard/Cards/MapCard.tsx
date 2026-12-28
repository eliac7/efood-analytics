import { Text } from "@mantine/core";
import { highestCount, NO_DATA } from "../../../utils/helpers";
import DashboardCard from "./DashboardCard";

export default function MapCard({
  title,
  value,
}: {
  title: string;
  value: { [key: string]: number };
}) {
  const mostFrequent = highestCount(value);
  return (
    <DashboardCard
      title={title}
      value={
        <Text size="lg" lh={1.5}>
          {mostFrequent ? (
            <>
              Η πόλη στην οποία πραγματοποιήσατε τις περισσότερες παραγγελίες
              είναι η πόλη <b>"{mostFrequent[0]}"</b> με{" "}
              <span className="price-box">{mostFrequent[1]}</span> παραγγελίες.
            </>
          ) : (
            NO_DATA
          )}
        </Text>
      }
    />
  );
}
