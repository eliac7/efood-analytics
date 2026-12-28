import { MostOrderedProduct } from "../../../types";
import { formatAmount } from "../../../utils/helpers";
import noAvatar from "../../../Assets/Images/no-avatar.webp";
import DashboardCard from "./DashboardCard";
import FeatureRow from "./FeatureRow";

function OrderCard({ data }: { data: MostOrderedProduct }) {
  return (
    <DashboardCard
      title="Προϊόν με τη μεγαλύτερη ποσότητα (χωρίς προσφορές)"
      value={
        <FeatureRow
          image={data.image || noAvatar}
          imageAlt={data.name || "Προϊόν"}
          name={data.name || "Προϊόν"}
          count={data.quantity}
          countLabel="τεμάχια"
          amount={formatAmount(data.totalPrice)}
        />
      }
    />
  );
}

export default OrderCard;
