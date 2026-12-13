import { Badge, Group } from "@mantine/core";
import { AiFillHeart } from "react-icons/ai";
import { GiForkKnifeSpoon, GiKnifeFork } from "react-icons/gi";
import { Restaurant } from "../../../types";
import { formatAmount, NO_DATA } from "../../../utils/helpers";
import noAvatar from "../../../Assets/Images/no-avatar.webp";
import DashboardCard from "./DashboardCard";
import FeatureRow from "./FeatureRow";

function RestaurantCard({ data }: { data: Restaurant }) {
  const hasLocation =
    typeof data.latitude === "number" &&
    Number.isFinite(data.latitude) &&
    Math.abs(data.latitude) <= 90 &&
    typeof data.longitude === "number" &&
    Number.isFinite(data.longitude) &&
    Math.abs(data.longitude) <= 180;

  return (
    <DashboardCard
      title="Το κατάστημα στο οποίο ξοδεύτηκαν τα περισσότερα χρήματα"
      value={
        <FeatureRow
          image={data.logo || noAvatar}
          imageAlt={data.name || "Κατάστημα"}
          name={data.name || "Κατάστημα"}
          detail={
            hasLocation ? (
              <a
                className="text-(--menu-ink-2) hover:text-(--menu-ink) hover:underline"
                href={`https://maps.google.com/?q=${data.latitude},${data.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                {data.address || "Δες στον χάρτη"}
              </a>
            ) : (
              <span>{data.address || NO_DATA}</span>
            )
          }
          tags={
            data.is_favorite || data.is_open !== undefined ? (
              <Group gap={6}>
                {data.is_favorite ? (
                  <Badge
                    color="tomato"
                    variant="light"
                    leftSection={<AiFillHeart aria-hidden />}
                  >
                    Στα αγαπημένα
                  </Badge>
                ) : null}
                {data.is_open === undefined ? null : data.is_open ? (
                  <Badge
                    color="green"
                    variant="light"
                    leftSection={<GiForkKnifeSpoon aria-hidden />}
                  >
                    Ανοιχτό
                  </Badge>
                ) : (
                  <Badge
                    color="gray"
                    variant="light"
                    leftSection={<GiKnifeFork aria-hidden />}
                  >
                    Κλειστό
                  </Badge>
                )}
              </Group>
            ) : null
          }
          count={data.orders}
          countLabel="παραγγελίες"
          amount={formatAmount(data.totalPrice)}
        />
      }
    />
  );
}

export default RestaurantCard;
