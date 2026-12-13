import React, { useEffect, useMemo, useState } from "react";
import { Loader } from "@mantine/core";
import calculatingOrders from "../../Assets/Images/calculating-orders.png";
import styles from "./Loading.module.css";

interface LoadingProps {
  isLoading: boolean;
  variant?: "analytics" | "login";
}

const Loading: React.FC<LoadingProps> = ({
  isLoading,
  variant = "analytics",
}) => {
  const analyticsMessages = useMemo(
    () => [
      "Φέρνουμε το ιστορικό παραγγελιών σου…",
      "Αν έχεις πολλές παραγγελίες, μπορεί να χρειαστεί λίγος χρόνος…",
    ],
    [],
  );

  const loginMessages = useMemo(
    () => [
      "Επαληθεύουμε τα στοιχεία σου…",
      "Η σύνδεση μπορεί να χρειαστεί λίγα δευτερόλεπτα…",
    ],
    [],
  );

  const messages = variant === "analytics" ? analyticsMessages : loginMessages;
  const title =
    variant === "analytics"
      ? "Ετοιμάζουμε τα στατιστικά σου"
      : "Σύνδεση σε εξέλιξη";

  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 1800);

    return () => clearInterval(interval);
  }, [isLoading, messages.length]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-1000 flex items-center justify-center bg-(--menu-ground) px-4">
      <div
        role="status"
        className="w-full max-w-sm rounded-2xl border border-(--menu-panel-line) bg-(--menu-panel) p-6 text-(--menu-ink) sm:p-8"
      >
        {variant === "analytics" ? (
          <div className={styles.illustration} aria-hidden="true">
            <img src={calculatingOrders} alt="" className={styles.calculator} />
            <div className={styles.dots}><span /><span /><span /></div>
          </div>
        ) : (
          <Loader color="tomato" size="md" />
        )}
        <p className="mb-0 mt-5 text-lg font-semibold">{title}</p>
        <p className="mb-0 mt-2 min-h-10 text-sm leading-relaxed text-(--menu-ink-2)" aria-live="polite">
          {messages[messageIndex]}
        </p>
      </div>
    </div>
  );
};

export default Loading;
