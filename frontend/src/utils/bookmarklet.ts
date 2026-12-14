// The "Efood Analytics" bookmarklet. Clicked on e-food.gr, it reads the session ID that e-food
// writes into its own page, opens this app and hands the ID over with postMessage.

/** The only origin this app accepts a session from. */
export const EFOOD_ORIGIN = "https://www.e-food.gr";
export const RECEIVE_HASH = "#receive";
export const READY_MESSAGE = "efood-analytics-ready";
export const SESSION_MESSAGE_KEY = "efoodAnalyticsSessionId";
export const SESSION_ID_PATTERN =
  /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

/** The same lookup, for the Console of the browser's developer tools. */
export const CONSOLE_COMMAND =
  "document.documentElement.innerHTML.match(/userSid[^0-9a-f]+([0-9a-f-]{36})/)?.[1]";

// Runs on e-food.gr. Kept as text so a bundler cannot rewrite it, and in old syntax so it runs anywhere.
const SOURCE = `(function (P) {
  var m = document.documentElement.innerHTML.match(/userSid[^0-9a-f]+([0-9a-f-]{36})/);
  if (!m || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(m[1])) { alert("Efood Analytics: Δεν βρέθηκε έγκυρο ID. Άνοιξε το www.e-food.gr, συνδέσου, κάνε ανανέωση της σελίδας και πάτα ξανά."); return; }
  var w = window.open(P + "/${RECEIVE_HASH}", "_blank");
  if (!w) { alert("Efood Analytics: Επίτρεψε τα αναδυόμενα παράθυρα στο e-food.gr και πάτα ξανά."); return; }
  var f = function (e) {
    if (e.origin === P && e.source === w && e.data === "${READY_MESSAGE}") {
      w.postMessage({ ${SESSION_MESSAGE_KEY}: m[1] }, P);
      removeEventListener("message", f);
    }
  };
  addEventListener("message", f);
})`;

export const bookmarkletHref = (appOrigin: string) =>
  `javascript:${encodeURIComponent(`${SOURCE}(${JSON.stringify(appOrigin)});void 0`)}`;
