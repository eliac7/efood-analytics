import { Title } from "@mantine/core";
import type { ReactNode } from "react";
import styles from "./AnalyticsPanel.module.css";

/** The tomato strip that names a panel; must be the first child of a Card. */
export default function PanelStrip({
  title,
  order = 2,
  children,
}: {
  title: ReactNode;
  order?: 2 | 3;
  children?: ReactNode;
}) {
  return (
    <div className={styles.strip}>
      <Title order={order} className={styles.stripTitle}>
        {title}
      </Title>
      {children}
    </div>
  );
}
