import { Routes, Route } from "react-router";
import {
  MantineProvider,
  Table,
  createTheme,
  type MantineColorsTuple,
  type MantineColorSchemeManager,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import Home from "./Pages/Home/Home";
import Dashboard from "./Pages/Dashboard/Dashboard";
import NotFound from "./Pages/404/404";
import ProtectedRoutes from "./Hooks/ProtectedRoutes/ProtectedRoute";

const tomato: MantineColorsTuple = [
  "#fff1ed",
  "#ffe0d8",
  "#fbbcad",
  "#f6937d",
  "#f07054",
  "#ea5a3b",
  "#c42d19",
  "#ab2514",
  "#a52213",
  "#8c180c",
];

const mustard: MantineColorsTuple = [
  "#fff9e1",
  "#fff0bf",
  "#ffe38f",
  "#ffd55c",
  "#fbc72f",
  "#f6bd16",
  "#f2b705",
  "#d29e00",
  "#b58800",
  "#8f6b00",
];

// Warm charcoal in place of Mantine's blue-grey dark scale.
const dark: MantineColorsTuple = [
  "#f6eedd",
  "#d9cfbb",
  "#bdb4a1",
  "#8f8776",
  "#5d574d",
  "#3a3630",
  "#2c2924",
  "#221f1b",
  "#1a1815",
  "#12110f",
];

// Warm greys so Mantine's neutral controls match the counter, not a cool slate.
const gray: MantineColorsTuple = [
  "#f7f4ef",
  "#eee9e1",
  "#e0d9ce",
  "#cbc2b4",
  "#aaa193",
  "#8b8376",
  "#6f685c",
  "#575148",
  "#3f3a34",
  "#2a2622",
];

const theme = createTheme({
  fontFamily: "var(--font-body)",
  fontFamilyMonospace: "ui-monospace, Menlo, monospace",
  headings: {
    fontFamily: "var(--font-display)",
    fontWeight: "600",
  },
  colors: { tomato, mustard, dark, gray },
  primaryColor: "tomato",
  primaryShade: 6,
  defaultRadius: "md",
  cursorType: "pointer",
  components: {
    Table: Table.extend({
      defaultProps: {
        stripedColor: "color-mix(in srgb, var(--menu-ink) 3%, transparent)",
        highlightOnHoverColor:
          "color-mix(in srgb, var(--menu-ink) 6%, transparent)",
        borderColor: "var(--menu-panel-line)",
      },
    }),
  },
});

const colorSchemeManager: MantineColorSchemeManager = {
  get: (defaultValue) => {
    if (typeof window === "undefined") return defaultValue;
    const stored = localStorage.getItem("mantine-color-scheme");
    return stored === "light" || stored === "dark" ? stored : defaultValue;
  },
  set: (value) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("mantine-color-scheme", value);
    }
  },
  subscribe: () => () => {},
  unsubscribe: () => {},
  clear: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("mantine-color-scheme");
    }
  },
};

function App() {
  return (
    <MantineProvider
      theme={theme}
      colorSchemeManager={colorSchemeManager}
      defaultColorScheme="auto"
    >
      <Notifications position="bottom-right" />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/" element={<ProtectedRoutes />}>
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MantineProvider>
  );
}

export default App;
