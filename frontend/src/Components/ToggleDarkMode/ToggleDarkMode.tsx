import {
  ActionIcon,
  Tooltip,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import { HiMoon, HiSun } from "react-icons/hi";

function ToggleDarkMode() {
  const { setColorScheme } = useMantineColorScheme();
  const isDark = useComputedColorScheme("light") === "dark";
  const label = isDark ? "Φωτεινό θέμα" : "Σκοτεινό θέμα";

  return (
    <Tooltip label={label} withArrow>
      <ActionIcon
        aria-label={label}
        variant="subtle"
        color="mustard"
        c="var(--menu-mustard)"
        size="lg"
        radius="md"
        onClick={() => setColorScheme(isDark ? "light" : "dark")}
      >
        {isDark ? <HiSun size={20} /> : <HiMoon size={20} />}
      </ActionIcon>
    </Tooltip>
  );
}

export default ToggleDarkMode;
