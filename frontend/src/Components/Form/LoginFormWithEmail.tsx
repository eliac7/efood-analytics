import { useForm } from "@mantine/form";
import { TextInput, PasswordInput, Button, Stack } from "@mantine/core";
import { useAuth } from "../../Hooks/Auth/useAuth";

function LoginFormWithEmail() {
  const { login, loading } = useAuth();

  const form = useForm({
    initialValues: {
      email: "",
      password: "",
    },
    validate: {
      email: (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? null
          : "Εισήγαγε ένα έγκυρο email",
      password: (value) =>
        value.length >= 6 && value.length <= 128
          ? null
          : "Ο κωδικός πρέπει να έχει 6–128 χαρακτήρες",
    },
  });

  return (
    <form
      onSubmit={form.onSubmit((values) => {
        login(values.email, values.password);
      })}
      className="w-full"
    >
      <Stack>
        <TextInput
          required
          label="Email"
          placeholder="Εισήγαγε το email σου"
          value={form.values.email}
          onChange={(event) =>
            form.setFieldValue("email", event.currentTarget.value)
          }
          error={form.errors.email}
        />

        <PasswordInput
          required
          label="Password"
          placeholder="Εισήγαγε τον κωδικό σου"
          value={form.values.password}
          onChange={(event) =>
            form.setFieldValue("password", event.currentTarget.value)
          }
          error={form.errors.password}
        />

        <Button
          loading={loading}
          disabled={loading}
          type="submit"
          color="tomato"
          size="md"
          fullWidth
          mt="xs"
        >
          Σύνδεση
        </Button>
      </Stack>
    </form>
  );
}

export default LoginFormWithEmail;
