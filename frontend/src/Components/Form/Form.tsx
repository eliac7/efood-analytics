import { useAuth } from "../../Hooks/Auth/useAuth";
import { useSessionReceiver } from "../../Hooks/Auth/useSessionReceiver";
import AlreadyLoggedIn from "./AlreadyLoggedIn";
import Login from "./Login";
import styles from "./HomeIllustration.module.css";

function Form() {
  const { user, loginWithSessionId } = useAuth();
  useSessionReceiver(loginWithSessionId);

  return (
    <div className="grid w-full items-center gap-8 md:grid-cols-[1fr_0.85fr] md:gap-16">
      <section
        aria-labelledby="home-title"
        className="text-(--menu-ink)"
      >
        <div>
          <h1
            id="home-title"
            className="m-0 max-w-[16ch] text-balance text-4xl leading-tight font-semibold sm:text-5xl"
          >
            Πόσα έχεις ξοδέψει στο e-food;
          </h1>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-(--menu-ink-2)">
            {user
              ? "Δες τη συνολική σου δαπάνη, τα αγαπημένα σου μαγαζιά και πώς αλλάζουν οι παραγγελίες σου με τον χρόνο."
              : "Σύνδεσε τον λογαριασμό σου και δες τη συνολική σου δαπάνη, τα αγαπημένα σου μαγαζιά και τις παραγγελίες σου με τον χρόνο."}
          </p>
        </div>
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.chart}>
            <div className={styles.chartHeader}>
              <span>Οι παραγγελίες σου</span>
              <span className={styles.chartDot} />
            </div>
            <div className={styles.chartLines}>
              <span /><span /><span /><span /><span /><span /><span />
            </div>
            <div className={styles.chartFooter}>
              <span>Με μια ματιά</span>
              <span>efood Analytics</span>
            </div>
          </div>
          <div className={styles.receipt}>
            <span className={styles.receiptIcon}>€</span>
            <span className={styles.receiptTitle}>Η δική σου<br />ιστορία</span>
            <span className={styles.receiptRule} />
            <span className={styles.receiptLine} />
            <span className={styles.receiptLineShort} />
            <span className={styles.receiptLine} />
          </div>
        </div>
      </section>

      <section
        aria-label={user ? "Τα στατιστικά σου" : "Σύνδεση"}
        className="overflow-hidden rounded-2xl border border-(--menu-panel-line) bg-(--menu-panel)"
      >
        <div className="border-b border-(--menu-panel-line) px-6 py-4 text-lg font-semibold text-(--menu-ink)">
          {user ? "Τα στατιστικά σου" : "Σύνδεση"}
        </div>
        <div className="p-5 md:p-6">
          {user ? <AlreadyLoggedIn /> : <Login />}
          <p className="mt-6 text-sm leading-relaxed text-(--menu-ink-2)">
            Το Efood Analytics είναι μια ξεχωριστή υπηρεσία από το e-food.gr.
            Η συνεδρία και τα στατιστικά αποθηκεύονται τοπικά στον browser σας.
            Δεν υποστηριζόμαστε από το e-food.gr.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Form;
