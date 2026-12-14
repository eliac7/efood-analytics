import {
  useState,
  useContext,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import DefaultLayout from "../../Layouts/DefaultLayout/DefaultLayout";
import { Alert, Select } from "@mantine/core";
import Loading from "../../Components/Loading/Loading";
import { PerYear } from "../../types";
import { parseOrderAnalyticsResponse } from "../../utils/analyticsValidation";
import { GoGraph } from "react-icons/go";
import StoresPanel from "./Stores/StoresPanel";
import { useQuery } from "@tanstack/react-query";
import EfoodAxios from "../../Services/EfoodAxios/Efoodaxios";
import { UserContext } from "../../Services/UserContext/UserContext";
import TimeStampChecker from "./TimeStampChecker/TimeStampChecker";
import { showNotification } from "@mantine/notifications";
import RestaurantCard from "./Cards/RestaurantCard";
import OrderCard from "./Cards/OrderCard";
import PlatformAndPaymentChart from "./Charts/PlatformAndPaymentChart";
import WeekdayChart from "./Charts/WeekdayChart";
import HourCard from "./Cards/HourCard";
import MapCard from "./Cards/MapCard";
import CostBreakdownPanel from "./CostBreakdown/CostBreakdownPanel";
import SpendingPanel from "./Spending/SpendingPanel";
import OrderFiltersPanel from "./History/OrderFiltersPanel";
import OrderHistoryPanel from "./History/OrderHistoryPanel";
import LitBoard from "./Board/LitBoard";
import DetailsPanel from "./Board/DetailsPanel";
import CategoriesPanel from "./Categories/CategoriesPanel";
import type { CategoryDimension } from "../../../../backend/services/analytics/orders/categories.js";
import {
  buildFilteredView,
  EMPTY_ORDER_FILTERS,
  paymentLabel,
  type OrderFilters,
} from "../../utils/ordersAnalytics";

function Dashboard() {
  const { state, dispatch } = useContext(UserContext);
  const { user, orders: ordersState } = state;

  const years = useMemo(() => {
    if (!ordersState?.perYear) return [];
    const yearsList = ordersState.perYear.map((year: PerYear) => {
      return { label: year.year, value: year.year };
    });
    yearsList.unshift({ label: "Όλα τα έτη", value: "all" });
    return yearsList;
  }, [ordersState]);

  const defaultSelectedYear = useMemo(() => {
    return years.length > 0 ? years[0].value : null;
  }, [years]);

  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [filters, setFilters] = useState<OrderFilters>({
    ...EMPTY_ORDER_FILTERS,
  });

  const effectiveSelectedYear = years.some(
    (year) => year.value === selectedYear,
  )
    ? selectedYear
    : defaultSelectedYear;

  const fetchOrders = useCallback(
    async (signal: AbortSignal) => {
      if (!user?.session_id) {
        throw new Error("Session ID is required");
      }
      const response = await EfoodAxios.get("/orders", {
        signal,
        headers: {
          session_id: user.session_id,
        },
      });

      if (signal.aborted) throw new Error("Order request cancelled");
      const orders = parseOrderAnalyticsResponse(response.data);
      dispatch({ type: "SET_ORDERS", payload: orders, requestUser: user });
      showNotification({
        title: "Οι παραγγελίες σου είναι έτοιμες",
        message: `${orders.all.totalOrders} ${orders.all.totalOrders === 1 ? "παραγγελία" : "παραγγελίες"}`,
        color: "green",
        icon: <GoGraph />,
      });

      return response;
    },
    [user, dispatch],
  );

  const {
    refetch,
    isLoading: isInitialLoading,
    isRefetching,
    isError,
  } = useQuery({
    queryKey: ["orders", user?.session_id, user?.loginAt],
    queryFn: ({ signal }) => fetchOrders(signal),
    retry: false,
    refetchOnWindowFocus: false,
    enabled: !!user?.session_id && !ordersState?.all,
  });

  const isLoading = isInitialLoading || isRefetching;

  const view = useMemo(
    () =>
      ordersState
        ? buildFilteredView(
            ordersState,
            effectiveSelectedYear ?? "all",
            filters,
          )
        : undefined,
    [ordersState, effectiveSelectedYear, filters],
  );
  const selectedYearOrders = view?.all;
  const viewKey = `${ordersState?.timestamp.getTime() ?? 0}:${effectiveSelectedYear}:${JSON.stringify(filters)}`;
  const historyRef = useRef<HTMLDivElement>(null);
  const historyNavigation = useRef(false);
  const showStoreOrders = (restaurant: string) => {
    historyNavigation.current = true;
    setFilters((previous) => ({ ...previous, restaurant }));
  };
  const showCategoryOrders = (dimension: CategoryDimension, value: string) => {
    historyNavigation.current = true;
    setFilters((previous) => ({ ...previous, [dimension]: value }));
  };
  useEffect(() => {
    if (historyNavigation.current) {
      historyNavigation.current = false;
      historyRef.current?.scrollIntoView?.({
        block: "start",
        behavior: "smooth",
      });
      historyRef.current?.focus({ preventScroll: true });
    }
  }, [filters]);

  return (
    <>
      <Loading isLoading={isLoading} />
      <DefaultLayout>
        <div className={isLoading && !ordersState ? "hidden" : "flex flex-col gap-4 pb-6"}>
          {isError ? (
            <Alert color="red" title="Δεν φορτώθηκαν οι παραγγελίες">
              {ordersState
                ? "Τα προηγούμενα στοιχεία σου είναι ακόμα εδώ. "
                : ""}
              Δοκίμασε ξανά σε λίγο.
            </Alert>
          ) : null}

          <div className="flex items-end gap-2">
            <Select
              label="Επιλογή Έτους"
              placeholder="Επιλογή Έτους"
              data={years}
              value={effectiveSelectedYear}
              onChange={(value) => {
                if (value) {
                  setSelectedYear(value);
                }
              }}
              clearable={false}
              allowDeselect={false}
              className="min-w-0 flex-1 sm:max-w-60 sm:flex-none"
              styles={{ label: { fontWeight: 600 } }}
              comboboxProps={{ zIndex: 401 }}
            />
            <TimeStampChecker refetch={refetch} />
          </div>

          <LitBoard
            totals={selectedYearOrders}
            timeline={view?.timeline}
            year={effectiveSelectedYear ?? "all"}
            filtered={!!view?.scope}
          />

          {ordersState ? (
            <OrderFiltersPanel
              history={ordersState.history}
              appliedFilters={filters}
              matchingCount={view?.history.length ?? 0}
              onApply={setFilters}
            />
          ) : null}
          {(view?.excludedUndated ?? 0) > 0 ? (
            <Alert color="orange" title="Παραγγελίες χωρίς ημερομηνία">
              {view!.excludedUndated}{" "}
              {view!.excludedUndated === 1
                ? "παραγγελία δεν έχει ημερομηνία και μένει"
                : "παραγγελίες δεν έχουν ημερομηνία και μένουν"}{" "}
              έξω από αυτό το διάστημα. Για να{" "}
              {view!.excludedUndated === 1 ? "τη" : "τις"} δεις, επίλεξε «Όλα τα
              έτη» και καθάρισε τις ημερομηνίες στα φίλτρα.
            </Alert>
          ) : null}

          {view && (
            <SpendingPanel
              key={effectiveSelectedYear ?? "all"}
              timeline={view.timeline}
              history={view.history}
              year={effectiveSelectedYear ?? "all"}
              scope={view.scope}
            />
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {selectedYearOrders && <DetailsPanel totals={selectedYearOrders} />}
            {selectedYearOrders?.restaurantWithMostMoneySpent && (
              <RestaurantCard
                data={selectedYearOrders.restaurantWithMostMoneySpent}
              />
            )}
            {selectedYearOrders?.mostOrderedProduct && (
              <OrderCard data={selectedYearOrders.mostOrderedProduct} />
            )}
          </div>

          {view ? (
            <StoresPanel
              key={viewKey}
              restaurants={view.all.restaurants}
              history={view.history}
              totalPrice={view.all.totalPrice}
              onShowOrders={showStoreOrders}
            />
          ) : null}
          {view ? <CategoriesPanel history={view.history} onShowOrders={showCategoryOrders} /> : null}
          {selectedYearOrders && (
            <CostBreakdownPanel
              data={selectedYearOrders.costBreakdown}
              totalOrders={selectedYearOrders.totalOrders}
              totalPrice={selectedYearOrders.totalPrice}
            />
          )}
          {view ? (
            <div
              ref={historyRef}
              tabIndex={-1}
              aria-label="Προβολή ιστορικού"
              className="scroll-mt-4 outline-none"
            >
              <OrderHistoryPanel key={viewKey} history={view.history} />
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {selectedYearOrders?.phases && (
              <HourCard
                title="Ώρα με τις περισσότερες παραγγελίες"
                value={selectedYearOrders.phases}
              />
            )}
            {selectedYearOrders?.cities && (
              <MapCard
                title="Πόλη με τις περισσότερες παραγγελίες"
                value={selectedYearOrders.cities}
              />
            )}
            {selectedYearOrders?.months && (
              <WeekdayChart
                data={selectedYearOrders.months}
                title="Παραγγελίες ανά μήνα"
              />
            )}
            {selectedYearOrders?.weekdays && (
              <WeekdayChart
                data={selectedYearOrders.weekdays}
                title="Παραγγελίες ανά ημέρα"
              />
            )}
            {selectedYearOrders?.platforms && (
              <PlatformAndPaymentChart
                data={selectedYearOrders.platforms}
                title="Πλατφόρμες παραγγελιών"
              />
            )}
            {selectedYearOrders?.paymentMethods && (
              <PlatformAndPaymentChart
                data={selectedYearOrders.paymentMethods}
                title="Τρόποι Πληρωμής"
                formatLabel={paymentLabel}
              />
            )}
          </div>
        </div>
      </DefaultLayout>
    </>
  );
}

export default Dashboard;
