import { useState } from "react";
import { SegmentedControl, Stack, Text } from "@mantine/core";
import { useAuth } from "../../Hooks/Auth/useAuth";
import Loading from "../Loading/Loading";
import LoginFormWithEmail from "./LoginFormWithEmail";
import LoginFormWithID from "./LoginFormWithID";
import { FiLock } from "react-icons/fi";

function Login() {
  const { loading } = useAuth();
  const [selectedLoginOption, setSelectedLoginOption] = useState<
    "email" | "userid"
  >("userid");

  return (
    <>
      <Loading isLoading={loading} variant="login" />
      <Stack gap="md">
        <div>
          <Text id="login-method" size="sm" fw={600} mb={6}>
            Επίλεξε τρόπο σύνδεσης
          </Text>
          <SegmentedControl
            aria-labelledby="login-method"
            fullWidth
            color="tomato"
            value={selectedLoginOption}
            onChange={(value) =>
              setSelectedLoginOption(value as "email" | "userid")
            }
            data={[
              { value: "userid", label: "ID" },
              { value: "email", label: "E-mail" },
            ]}
          />
        </div>

        {selectedLoginOption === "email" ? (
          <LoginFormWithEmail />
        ) : (
          <LoginFormWithID />
        )}
        <p className="m-0 flex items-start gap-2 text-sm leading-relaxed text-(--menu-ink-2)">
          <FiLock aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
          <span>Η συνεδρία και τα στατιστικά σου αποθηκεύονται στον browser σου.</span>
        </p>
      </Stack>
    </>
  );
}

export default Login;
