import { useState } from "react";
import { useForm } from "@mantine/form";
import { TextInput, Button, Stack } from "@mantine/core";
import { useAuth } from "../../Hooks/Auth/useAuth";
import InstructionsMoal from "./InstructionsModal";
import { SESSION_ID_PATTERN } from "../../utils/bookmarklet";

function LoginFormWithID() {
  const { loginWithSessionId, loading } = useAuth();
  const [openModal, setOpenModal] = useState(false);

  const form = useForm({
    initialValues: {
      id: "",
    },
    validate: {
      id: (value) => {
        value = value.replace(/\s/g, "").replace(/['"]+/g, "");

        if (!value) return "Το ID είναι υποχρεωτικό";
        if (!SESSION_ID_PATTERN.test(value)) {
          return "Το ID πρέπει να έχει τη μορφή XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX";
        }
        return null;
      },
    },
  });

  return (
    <>
      <form
        className="w-full"
        onSubmit={form.onSubmit((values) => {
          loginWithSessionId(
            values.id.replace(/\s/g, "").replace(/['"]+/g, ""),
          );
        })}
      >
        <Stack>
          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <label htmlFor="session-id" className="text-sm font-semibold">
                ID{" "}
                <span
                  aria-hidden="true"
                  className="text-(--menu-red) dark:text-[#ff8979]"
                >
                  *
                </span>
              </label>
              <button
                type="button"
                onClick={() => setOpenModal(true)}
                className="cursor-pointer rounded-sm border-0 bg-transparent p-0 text-sm font-medium text-(--menu-ink-2) underline underline-offset-4 hover:text-(--menu-ink) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--menu-red)"
              >
                Πώς το βρίσκω;
              </button>
            </div>
            <TextInput
              id="session-id"
              placeholder="Εισήγαγε το ID σου"
              required
              {...form.getInputProps("id")}
              error={form.errors.id}
            />
          </div>
          <p className="-mt-2 mb-0 text-sm text-(--menu-ink-2)">
            Εναλλακτικά, επίλεξε σύνδεση με E-mail παραπάνω.
          </p>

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

      <InstructionsMoal open={openModal} onClose={() => setOpenModal(false)} />
    </>
  );
}

export default LoginFormWithID;
