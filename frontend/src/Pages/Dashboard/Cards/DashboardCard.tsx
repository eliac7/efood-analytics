import { Card } from "@mantine/core";
import type { ReactNode } from "react";
import PanelStrip from "../PanelStrip";
import styles from "../AnalyticsPanel.module.css";

/** A small lit panel: a tomato strip with its title, then its content. */
export default function DashboardCard({
  title,
  value,
}: {
  title: string;
  value: ReactNode;
}) {
  return (
    <Card
      component="section"
      aria-label={title}
      withBorder
      padding="md"
      h="100%"
      className={styles.panel}
      bg="var(--analytics-panel-bg)"
    >
      <PanelStrip title={title} order={3} />
      <div className="min-w-0 flex-1">{value}</div>
    </Card>
  );
}
