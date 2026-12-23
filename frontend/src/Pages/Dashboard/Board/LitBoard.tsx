import type { OrderStats, OrderTimeline } from "../../../types";
import { formatAmount, NO_DATA } from "../../../utils/helpers";
import styles from "./LitBoard.module.css";

const percent = (value: number) =>
  `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toLocaleString(
    "el-GR",
    { maximumFractionDigits: 0 },
  )}%`;

/** The lit board: total spend as the price, and how this period compares. */
export default function LitBoard({
  totals,
  timeline,
  year,
  filtered,
}: {
  totals: OrderStats | undefined;
  timeline: OrderTimeline | undefined;
  year: string;
  filtered: boolean;
}) {
  const fromYear = timeline?.coverage.from?.slice(0, 4);
  const throughYear = timeline?.coverage.through.slice(0, 4);
  const period =
    year !== "all"
      ? year
      : fromYear && throughYear && fromYear !== throughYear
        ? `${fromYear}–${throughYear}`
        : (throughYear ?? "");

  const comparisonKey = filtered
    ? "custom"
    : year === "all"
      ? "month"
      : `year:${year}`;
  const comparison = timeline?.comparisons.find((c) => c.key === comparisonKey);
  const change = comparison?.change?.totalPrice.percent ?? null;
  const against = filtered
    ? "vs προηγούμενο διάστημα"
    : year === "all"
      ? "Αυτός ο μήνας vs προηγούμενος"
      : `${year} vs ${Number(year) - 1}`;

  const average =
    totals && totals.totalOrders > 0
      ? formatAmount(totals.totalPrice / totals.totalOrders)
      : NO_DATA;

  const extras =
    totals && (totals.deliveryCost !== null || totals.totalTips !== null)
      ? formatAmount((totals.deliveryCost ?? 0) + (totals.totalTips ?? 0))
      : NO_DATA;

  return (
    <section aria-label="Σύνοψη δαπάνης" className={styles.counter}>
      <div className={styles.lit}>
        <div className={styles.strip}>
          <span>
            Σύνολο {period}
            {filtered ? " · με φίλτρα" : ""}
          </span>
          <span>
            <span>{totals?.totalOrders ?? NO_DATA}</span>{" "}
            <span>Συνολικές Παραγγελίες</span>
          </span>
        </div>

        <div className={styles.main}>
          <div>
            <span className={styles.label}>Συνολική Δαπάνη</span>
            <span className={styles.total}>
              {formatAmount(totals?.totalPrice)}
            </span>
          </div>

          <div className={styles.tag}>
            <span
              className={`${styles.change} ${
                change === null
                  ? styles.flat
                  : change > 0
                    ? styles.rise
                    : change < 0
                      ? styles.fall
                      : styles.flat
              }`}
            >
              {change === null ? NO_DATA : percent(change)}
            </span>
            <span className={styles.tagNote}>
              {against}
              {comparison && comparison.days > 0 ? (
                <>
                  <br />
                  ίδιες {comparison.days} πλήρεις ημέρες
                </>
              ) : (
                <>
                  <br />
                  δεν υπάρχει σύγκριση
                </>
              )}
            </span>
          </div>
        </div>

        <div className={styles.seams}>
          <div className={styles.seam}>
            <span className={styles.seamLabel}>Παράδοση + tips</span>
            <span className={styles.seamValue}>{extras}</span>
          </div>
          <div className={styles.seam}>
            <span className={styles.seamLabel}>Μέσος Όρος / Παραγγελία</span>
            <span className={styles.seamValue}>{average}</span>
          </div>
          <div className={styles.seam}>
            <span className={styles.seamLabel}>Μοναδικά καταστήματα</span>
            <span className={styles.seamValue}>
              {totals?.uniqueRestaurants ?? NO_DATA}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
