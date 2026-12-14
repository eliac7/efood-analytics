import { ActionIcon, Tooltip } from "@mantine/core";
import { Link, useNavigate } from "react-router";
import { FiLogOut } from "react-icons/fi";
import { useAuth } from "../../Hooks/Auth/useAuth";
import ToggleDarkMode from "../../Components/ToggleDarkMode/ToggleDarkMode";
import logo from "../../Assets/Images/efood-analytics-logo.png";

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-(--menu-panel-line) bg-(--menu-panel) text-(--menu-ink)">
      <div className="mx-auto flex h-16 w-full items-center justify-between gap-3 px-3 sm:px-4 lg:px-8">
        <Link
          to="/"
          aria-label="efood Analytics, αρχική"
          className="rounded-md no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--menu-mustard)"
        >
          <img src={logo} alt="efood Analytics" className="header-logo block h-10 w-auto" />
        </Link>

        <div className="flex items-center gap-2">
          <ToggleDarkMode />
          {user && (
            <Tooltip label="Αποσύνδεση" withArrow>
              <ActionIcon
                aria-label="Αποσύνδεση"
                variant="filled"
                color="tomato"
                size="lg"
                radius="md"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                <FiLogOut size={18} />
              </ActionIcon>
            </Tooltip>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
