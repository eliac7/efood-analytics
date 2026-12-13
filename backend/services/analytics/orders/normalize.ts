import type { EfoodOrder } from "../../../analyticsTypes.js";
import { getOrderDateParts, parseOrderDate } from "../../../utils/orderDate.js";

export const toNumber = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

export const getEstimatedDeliveryTime = (order: EfoodOrder): number | null => {
  const minutes =
    toNumber(order.delivery?.time_estimation?.minutes) ??
    toNumber(order.delivery_time);
  return minutes !== null && minutes >= 0 ? minutes : null;
};

export const parseSubmissionDate = parseOrderDate;

export const getYearFromSubmission = (
  order: Pick<EfoodOrder, "submission_date">,
): string => {
  const date = parseSubmissionDate(order?.submission_date);
  return date ? String(getOrderDateParts(date).year) : "Unknown";
};

// The history writes the same city with and without a trailing comma.
const placeName = (value?: string) => value?.replace(/[\s,]+$/, "").trim();

export const getCityFromOrder = (
  order: Pick<EfoodOrder, "delivery_address" | "restaurant">,
): string =>
  placeName(order?.delivery_address?.city) ||
  placeName(order?.delivery_address?.area) ||
  order?.restaurant?.address?.split(",")[1]?.trim() ||
  "Unknown";
