import { Button } from "@mantine/core";
import { Link } from "react-router";
import { useAuth } from "../../Hooks/Auth/useAuth";

function AlreadyLoggedIn() {
  const { user } = useAuth();
  return (
    <div className="flex flex-col gap-5">
      <h2 className="m-0 text-xl font-semibold">
        Καλώς ήρθες {user?.name}
      </h2>

      <Button component={Link} to="/dashboard" color="tomato" size="md" fullWidth>
        Δες τα στατιστικά σου
      </Button>
    </div>
  );
}

export default AlreadyLoggedIn;
