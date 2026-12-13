import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Group,
  NativeSelect,
  Progress,
  ScrollArea,
  Table,
  Text,
  Title,
} from "@mantine/core";
import type { OrderHistoryEntry } from "../../../types";
import { buildCategoryRows } from "../../../utils/categoryAnalytics";
import { formatAmount } from "../../../utils/helpers";
import { formatStoreShare } from "../../../utils/storeAnalytics";
import {
  UNKNOWN_CATEGORY,
  type CategoryDimension,
} from "../../../../../backend/services/analytics/orders/categories.js";
import styles from "../AnalyticsPanel.module.css";

export default function CategoriesPanel({
  history,
  onShowOrders,
}: {
  history: OrderHistoryEntry[];
  onShowOrders: (dimension: CategoryDimension, value: string) => void;
}) {
  const [dimension, setDimension] = useState<CategoryDimension>("vertical");
  const summary = useMemo(
    () => buildCategoryRows(history, dimension),
    [history, dimension],
  );
  const unknown = summary.totalOrders - summary.knownOrders;
  return (
    <Card
      component="section"
      aria-label="Οι αγορές σου"
      className={styles.panel}
      bg="var(--analytics-panel-bg)"
      withBorder
      p="lg"
      my="md"
    >
      <Group justify="space-between">
        <Title order={2} size="h3">
          Οι αγορές σου
        </Title>
        <Badge>
          {summary.totalOrders}{" "}
          {summary.totalOrders === 1 ? "παραγγελία" : "παραγγελίες"}
        </Badge>
      </Group>
      <Text size="sm" c="dimmed" mt="xs">
        Πόσα ξόδεψες σε φαγητό, καφέ και άλλες αγορές, με τα φίλτρα που έχεις
        επιλέξει.
      </Text>
      <NativeSelect
        label="Ανάλυση αγορών"
        value={dimension}
        onChange={(event) =>
          setDimension(event.currentTarget.value as CategoryDimension)
        }
        mt="md"
        w={{ base: "100%", sm: 280 }}
        data={[
          { value: "vertical", label: "Είδος αγοράς" },
          { value: "cuisine", label: "Κατηγορία καταστήματος" },
        ]}
      />
      {summary.totalOrders ? (
        <>
          <Text size="sm" c="dimmed" my="sm" role="status">
            Γνωστή κατηγορία σε {summary.knownOrders} από {summary.totalOrders}{" "}
            παραγγελίες.
            {unknown > 0
              ? ` Οι υπόλοιπες ${unknown} εμφανίζονται ως «Άγνωστη κατηγορία».`
              : ""}
          </Text>
          <ScrollArea.Autosize mah={430}>
            <Table miw={650} striped withTableBorder>
              <Table.Caption>
                {dimension === "vertical"
                  ? "Δαπάνη ανά είδος αγοράς"
                  : "Δαπάνη ανά κατηγορία καταστήματος"}
              </Table.Caption>
              <Table.Thead>
                <Table.Tr>
                  {[
                    "Κατηγορία",
                    "Ποσό",
                    "Παραγγελίες",
                    "Μέσο καλάθι",
                    "Μερίδιο εξόδων",
                    "Προβολή",
                  ].map((label) => (
                    <Table.Th key={label}>{label}</Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {summary.rows.map((row) => (
                  <Table.Tr key={row.value}>
                    <Table.Th scope="row">{row.label}</Table.Th>
                    <Table.Td>{formatAmount(row.totalPrice)}</Table.Td>
                    <Table.Td>{row.orders}</Table.Td>
                    <Table.Td>{formatAmount(row.average)}</Table.Td>
                    <Table.Td>
                      <Text size="sm">{formatStoreShare(row.share)}</Text>
                      {row.share !== null &&
                      row.share >= 0 &&
                      row.share <= 100 ? (
                        <Progress
                          aria-label={`Μερίδιο εξόδων: ${row.label}`}
                          value={row.share}
                          size="xs"
                          color={
                            row.value === UNKNOWN_CATEGORY ? "gray" : "blue"
                          }
                          mt={4}
                        />
                      ) : null}
                    </Table.Td>
                    <Table.Td>
                      <Button
                        size="xs"
                        variant="light"
                        aria-label={`Παραγγελίες κατηγορίας: ${row.label}`}
                        onClick={() => onShowOrders(dimension, row.value)}
                      >
                        Παραγγελίες
                      </Button>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea.Autosize>
          <Text size="xs" c="dimmed" mt="sm">
            Η κατηγορία αφορά το κατάστημα, όχι κάθε προϊόν στο καλάθι. Τα ποσά
            περιλαμβάνουν ολόκληρη την παραγγελία, μαζί με τις χρεώσεις και τις
            εκπτώσεις της.
          </Text>
        </>
      ) : (
        <Text c="dimmed" mt="md">
          Δεν βρέθηκαν παραγγελίες με αυτά τα φίλτρα.
        </Text>
      )}
    </Card>
  );
}
