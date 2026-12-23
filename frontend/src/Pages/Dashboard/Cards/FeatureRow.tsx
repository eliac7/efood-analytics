import type { ReactNode } from "react";
import noAvatar from "../../../Assets/Images/no-avatar.webp";

/** One featured item: picture, name, details, then its count and price box. */
export default function FeatureRow({
  image,
  imageAlt,
  name,
  detail,
  tags,
  count,
  countLabel,
  amount,
}: {
  image: string;
  imageAlt: string;
  name: string;
  detail?: ReactNode;
  tags?: ReactNode;
  count: number;
  countLabel: string;
  amount: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <img
          src={image}
          alt={imageAlt}
          onError={(event) => {
            if (!event.currentTarget.src.endsWith(noAvatar))
              event.currentTarget.src = noAvatar;
          }}
          className="size-16 shrink-0 rounded-full border-2 border-(--menu-panel-line) bg-white object-cover"
        />
        <div className="min-w-0">
          <p className="m-0 font-[family-name:var(--font-display)] text-(length:--num-3) leading-tight font-extrabold break-words">
            {name}
          </p>
          {detail ? (
            <div className="mt-0.5 text-sm text-(--menu-ink-2)">{detail}</div>
          ) : null}
        </div>
      </div>
      {tags}
      <div className="flex items-center justify-between gap-3 border-t-2 border-dashed border-(--menu-panel-line) pt-3">
        <span className="text-sm text-(--menu-ink-2)">
          <b className="font-[family-name:var(--font-display)] text-(length:--num-4) text-(--menu-ink) tabular-nums">
            {count}
          </b>{" "}
          {countLabel}
        </span>
        <span className="price-box">{amount}</span>
      </div>
    </div>
  );
}
