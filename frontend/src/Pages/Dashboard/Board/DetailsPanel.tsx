import { Card } from "@mantine/core";
import type { OrderStats } from "../../../types";
import {
  dateFormat,
  formatAmount,
  timeFormat,
} from "../../../utils/helpers";
import PanelStrip from "../PanelStrip";
import styles from "../AnalyticsPanel.module.css";

/** The rest of the bill, read like lines on the menu board. */
export default function DetailsPanel({ totals }: { totals: OrderStats }) {
  const rows = [
    { label: "Πρώτη παραγγελία", value: dateFormat(totals.firstOrder), money: false },
    { label: "Τελευταία παραγγελία", value: dateFormat(totals.lastOrder), money: false },
    { label: "Συνολικά Έξοδα Παράδοσης", value: formatAmount(totals.deliveryCost), money: true },
    { label: "Συνολικά φιλοδωρήματα", value: formatAmount(totals.totalTips), money: true },
    { label: "Έκπτωση από κουπόνια", value: formatAmount(totals.couponAmount), money: true },
    { label: "Μέση εκτίμηση χρόνου παράδοσης", value: timeFormat(totals.averageDeliveryTime), money: false },
  ];

  return (
    <Card
      component="section"
      aria-label="Λεπτομέρειες"
      withBorder
      padding="md"
      h="100%"
      className={styles.panel}
      bg="var(--analytics-panel-bg)"
    >
      <PanelStrip title="Λεπτομέρειες" order={2} />
      <dl className="m-0">
        {rows.map(({ label, value, money }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-4 border-b-2 border-dashed border-(--menu-panel-line) py-2.5 last:border-b-0"
          >
            <dt className="text-sm text-(--menu-ink-2)">{label}</dt>
            <dd className="m-0 text-right">
              {money ? (
                <span className="price-box">{value}</span>
              ) : (
                <span className="font-semibold">{value}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
