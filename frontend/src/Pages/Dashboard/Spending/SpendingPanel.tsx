import { useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Card,
  Group,
  NativeSelect,
  ScrollArea,
  Table,
  Text,
  Title,
} from "@mantine/core";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type {
  MetricChange,
  OrderTimeline,
  PeriodComparison,
  TimeBucket,
  OrderHistoryEntry,
} from "../../../types";
import { getHistoryDay } from "../../../utils/ordersAnalytics";
import { parseOrderDate } from "../../../utils/orderDate";
import { formatAmount, NO_DATA } from "../../../utils/helpers";
import styles from "../AnalyticsPanel.module.css";
import PanelStrip from "../PanelStrip";
import { useChartTheme } from "../chartTheme";

const dateLabel = (value: string) => value.split("-").reverse().join("/");
const decimal = (value: number) =>
  value.toLocaleString("el-GR", { maximumFractionDigits: 1 });
const sign = (value: number) => (value > 0 ? "+" : "");
type Frequency = "years" | "months" | "weeks";
const periodLabel = (bucket: TimeBucket, frequency: Frequency) =>
  frequency === "years" ? bucket.key : frequency === "weeks"
    ? `${dateLabel(bucket.from)}–${dateLabel(bucket.through)}`
    : `${bucket.key.slice(5)}/${bucket.key.slice(0, 4)}`;

function ChangeValue({
  value,
  money,
}: {
  value: MetricChange | null;
  money: boolean;
}) {
  if (!value) return <Text c="dimmed">{NO_DATA}</Text>;
  return (
    <Text>
      {sign(value.absolute)}
      {money ? formatAmount(value.absolute) : decimal(value.absolute)}
      <Text component="span" size="sm" c="dimmed">
        {value.percent === null
          ? " · χωρίς ποσοστό (πριν: 0)"
          : ` · ${sign(value.percent)}${decimal(value.percent)}%`}
      </Text>
    </Text>
  );
}

function ComparisonTable({ comparison }: { comparison: PeriodComparison }) {
  const { current, previous, change } = comparison;
  const rows = [
    { key: "totalPrice", label: "Δαπάνη", money: true },
    { key: "totalOrders", label: "Παραγγελίες", money: false },
    { key: "averagePrice", label: "Μέσο ποσό", money: true },
    { key: "medianPrice", label: "Διάμεσο ποσό", money: true },
  ] as const;
  return (
    <>
      <Text size="sm" my="sm">
        Συγκρίνουμε {comparison.days} πλήρεις ημέρες: {dateLabel(current.from)}–
        {dateLabel(current.through)} με {dateLabel(previous.from)}–
        {dateLabel(previous.through)}.
      </Text>
      {change === null ? (
        <Alert
          color="blue"
          title="Δεν έχουμε αρκετά στοιχεία για σύγκριση"
          mb="sm"
        >
          {comparison.days === 0
            ? "Δεν έχει ολοκληρωθεί ακόμα μία ημέρα σε αυτό το διάστημα."
            : "Λείπει ιστορικό από κάποια περίοδο ή υπάρχουν παραγγελίες χωρίς σωστή ημερομηνία. Δείχνουμε τα γνωστά ποσά, αλλά δεν υπολογίζουμε μεταβολή."}
        </Alert>
      ) : null}
      <ScrollArea>
        <Table miw={550} striped withTableBorder>
          <Table.Caption>Σύγκριση περιόδων</Table.Caption>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Μετρική</Table.Th>
              <Table.Th>
                Τρέχουσα{!current.complete ? " (ελλιπή στοιχεία)" : ""}
              </Table.Th>
              <Table.Th>
                Προηγούμενη{!previous.complete ? " (ελλιπή στοιχεία)" : ""}
              </Table.Th>
              <Table.Th>Μεταβολή</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map(({ key, label, money }) => (
              <Table.Tr key={key}>
                <Table.Th scope="row">{label}</Table.Th>
                <Table.Td>
                  {money ? formatAmount(current[key]) : current[key]}
                </Table.Td>
                <Table.Td>
                  {money ? formatAmount(previous[key]) : previous[key]}
                </Table.Td>
                <Table.Td>
                  <ChangeValue value={change?.[key] ?? null} money={money} />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </ScrollArea>
    </>
  );
}

export default function SpendingPanel({
  timeline,
  year,
  scope,
  history,
}: {
  timeline: OrderTimeline;
  year: string;
  scope?: { from: string; through: string };
  history: OrderHistoryEntry[];
}) {
  const [selection, setSelection] = useState<{ year: string; frequency: Frequency } | null>(null);
  const frequency = selection?.year === year ? selection.frequency : year === "all" ? "years" : "months";
  const [rangeSelection, setRangeSelection] = useState<{ frequency: Frequency; range: string } | null>(null);
  const range = rangeSelection?.frequency === frequency ? rangeSelection.range : frequency === "years" ? "all" : "24";
  const [comparisonKey, setComparisonKey] = useState("month");
  const chartTheme = useChartTheme();
  const weekly = frequency === "weeks";
  const periodName = frequency === "years" ? "έτος" : weekly ? "εβδομάδα" : "μήνα";
  const annual = useMemo(() => {
    const groups = new Map<string, number[]>();
    const asOf = new Date(timeline.asOf).getTime();
    for (const entry of history) {
      const date = parseOrderDate(entry.submissionDate);
      const day = getHistoryDay(entry);
      if (!date || !day || date.getTime() > asOf) continue;
      const key = day.slice(0, 4);
      const prices = groups.get(key) ?? [];
      prices.push(Math.round(entry.price * 100));
      groups.set(key, prices);
    }
    const years = [...new Set(timeline.months.map((month) => month.from.slice(0, 4)))];
    return years.map((key): TimeBucket => {
      const months = timeline.months.filter((month) => month.from.startsWith(key));
      const prices = (groups.get(key) ?? []).sort((a, b) => a - b);
      const cents = prices.reduce((sum, price) => sum + price, 0);
      const middle = Math.floor(prices.length / 2);
      return {
        key, from: `${key}-01-01`, through: `${key}-12-31`,
        partial: months.length < 12 || months.some((month) => month.partial),
        totalOrders: prices.length, totalPrice: cents / 100,
        averagePrice: prices.length ? Math.round(cents / prices.length) / 100 : null,
        medianPrice: prices.length ? Math.round(prices.length % 2 ? prices[middle] : (prices[middle - 1] + prices[middle]) / 2) / 100 : null,
      };
    });
  }, [history, timeline]);
  const buckets = useMemo(() => {
    const source = frequency === "years" ? annual : weekly ? timeline.weeks : timeline.months;
    const filtered = source.filter(
      (b) =>
        (year === "all" || b.from.startsWith(`${year}-`)) &&
        (!scope || (b.through >= scope.from && b.from <= scope.through)),
    );
    return range === "all" ? filtered : filtered.slice(-Number(range));
  }, [timeline, annual, frequency, weekly, year, range, scope]);
  const labels = buckets.map((b) => periodLabel(b, frequency));
  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: false },
        foreColor: chartTheme.ink2,
        fontFamily: chartTheme.fontFamily,
        animations: { enabled: false },
      },
      grid: { borderColor: chartTheme.line, strokeDashArray: 4 },
      plotOptions: { bar: { borderRadius: 3, columnWidth: "64%" } },
      xaxis: {
        categories: buckets.map((b) => periodLabel(b, frequency)),
        labels: { hideOverlappingLabels: true },
      },
      yaxis: { labels: { formatter: (value: number) => formatAmount(value) } },
      tooltip: { y: { formatter: (value: number) => formatAmount(value) } },
      colors: [chartTheme.spend],
      dataLabels: { enabled: false },
      stroke: { width: 2, curve: "straight" },
    }),
    [buckets, frequency, chartTheme],
  );
  const referenceYear = timeline.coverage.through.slice(0, 4);
  const activeKey = scope
    ? "custom"
    : year === "all"
      ? comparisonKey
      : `year:${year}`;
  const comparison = timeline.comparisons.find((c) => c.key === activeKey);
  const c = timeline.coverage;

  return (
    <Card
      component="section"
      aria-label="Δαπάνη και τάσεις"
      withBorder
      padding="lg"
      className={styles.panel}
      bg="var(--analytics-panel-bg)"
    >
      <PanelStrip title="Δαπάνη και τάσεις">
        <Badge>{year === "all" ? "Όλα τα έτη" : year}</Badge>
      </PanelStrip>
      {c.undatedOrders > 0 || c.futureOrders > 0 ? (
        <Alert color="orange" title="Παραγγελίες εκτός γραφήματος" mb="md">
          {c.undatedOrders > 0
            ? `${c.undatedOrders} ${c.undatedOrders === 1 ? "παραγγελία" : "παραγγελίες"} (${formatAmount(c.undatedAmount)}) χωρίς σωστή ημερομηνία. `
            : ""}
          {c.futureOrders > 0
            ? `${c.futureOrders} ${c.futureOrders === 1 ? "παραγγελία" : "παραγγελίες"} (${formatAmount(c.futureAmount)}) με ημερομηνία μετά την τελευταία ενημέρωση. `
            : ""}
          Τα ποσά μετρούν στο σύνολο, αλλά δεν μπαίνουν στο γράφημα. Όσο λείπουν
          σωστές ημερομηνίες, δεν υπολογίζουμε μεταβολή.
        </Alert>
      ) : null}
      <Group align="flex-end" mb="sm" gap="sm">
        <NativeSelect
          className="min-w-36 flex-1"
          label="Ομαδοποίηση δαπάνης"
          value={frequency}
          onChange={(event) => setSelection({ year, frequency: event.currentTarget.value as Frequency })}
          data={[
            { value: "years", label: "Έτος" },
            { value: "months", label: "Μήνας" },
            { value: "weeks", label: "Εβδομάδα" },
          ]}
        />
        <NativeSelect
          className="min-w-52 flex-[2]"
          label="Διάστημα γραφήματος"
          value={range}
          onChange={(event) => setRangeSelection({ frequency, range: event.currentTarget.value })}
          data={[
            { value: "24", label: "Τελευταίες 24 περίοδοι" },
            { value: "52", label: "Τελευταίες 52 περίοδοι" },
            { value: "all", label: "Όλες οι περίοδοι" },
          ]}
        />
      </Group>
      {buckets.length > 0 ? (
        <>
          <div
            role="img"
            aria-label={`Γράφημα δαπάνης ανά ${periodName}. Οι ακριβείς τιμές βρίσκονται στον πίνακα.`}
          >
            <ReactApexChart
              type="bar"
              height={280}
              options={options}
              series={[
                { name: "Δαπάνη", data: buckets.map((b) => b.totalPrice) },
              ]}
            />
          </div>
          <Text size="sm" c="dimmed" mb="sm">
            Οι περίοδοι χωρίς παραγγελίες εμφανίζονται με 0 €. Η ένδειξη «Μερική
            περίοδος» σημαίνει ότι δεν καλύπτονται όλες οι ημέρες. Οι εβδομάδες
            ξεκινούν Δευτέρα.
          </Text>
          <ScrollArea h={290}>
            <Table miw={580} striped stickyHeader>
              <Table.Caption>
                Δαπάνη ανά {periodName}
              </Table.Caption>
              <Table.Thead>
                <Table.Tr>
                  {[
                    "Περίοδος",
                    "Δαπάνη",
                    "Πλήθος",
                    "Μέσο ποσό",
                    "Διάμεσο ποσό",
                  ].map((label) => (
                    <Table.Th key={label}>{label}</Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {buckets.map((bucket, index) => (
                  <Table.Tr key={bucket.key}>
                    <Table.Th scope="row">
                      {labels[index]}
                      {bucket.partial ? (
                        <Text size="xs" c="dimmed">
                          Μερική περίοδος
                        </Text>
                      ) : null}
                    </Table.Th>
                    <Table.Td>{formatAmount(bucket.totalPrice)}</Table.Td>
                    <Table.Td>{bucket.totalOrders}</Table.Td>
                    <Table.Td>{formatAmount(bucket.averagePrice)}</Table.Td>
                    <Table.Td>{formatAmount(bucket.medianPrice)}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </>
      ) : (
        <Text my="md">{NO_DATA}</Text>
      )}
      <Text size="sm" c="dimmed">
        Ενημερώθηκε:{" "}
        {new Date(timeline.asOf).toLocaleString("el-GR", {
          timeZone: "Europe/Athens",
        })}{" "}
        (ώρα Αθήνας). Ιστορικό:{" "}
        {c.from ? `${dateLabel(c.from)}–${dateLabel(c.through)}` : NO_DATA}.
      </Text>
      <Text size="sm" c="dimmed" mb="md">
        Το γράφημα περιλαμβάνει και τη σημερινή ημέρα μέχρι την τελευταία
        ενημέρωση. Για τη σύγκριση μετράμε μόνο πλήρεις ημέρες, όσες χωρούν και
        στις δύο περιόδους.
      </Text>
      <Title order={3} size="h4" mt="lg">
        Σύγκριση περιόδων
      </Title>
      {scope ? (
        <Text size="sm" mt="sm">
          Σύγκριση με το προηγούμενο διάστημα, ίδιας διάρκειας και με τα ίδια
          φίλτρα.
        </Text>
      ) : year === "all" ? (
        <NativeSelect
          label="Περίοδος σύγκρισης"
          value={comparisonKey}
          onChange={(event) => setComparisonKey(event.currentTarget.value)}
          mt="sm"
          data={[
            { value: "month", label: "Τρέχων μήνας / προηγούμενος μήνας" },
            {
              value: "days30",
              label: "Τελευταίες 30 ημέρες / προηγούμενες 30",
            },
            {
              value: "days90",
              label: "Τελευταίες 90 ημέρες / προηγούμενες 90",
            },
            {
              value: `year:${referenceYear}`,
              label: `${referenceYear} / ${Number(referenceYear) - 1}`,
            },
          ]}
        />
      ) : (
        <Text size="sm" mt="sm">
          {year} / {Number(year) - 1}
        </Text>
      )}
      {comparison ? (
        <ComparisonTable comparison={comparison} />
      ) : (
        <Text my="sm">{NO_DATA}</Text>
      )}
      <Text size="xs" c="dimmed" mt="sm">
        Το μέσο ποσό αλλάζει και ανάλογα με το τι παραγγέλνεις. Δεν δείχνει μόνο
        αλλαγές στις τιμές.
      </Text>
    </Card>
  );
}
