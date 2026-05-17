// CodeDash 꾸미기 - 등급 배지
// 꾸미기 시스템 단계 4/7(포인트 상점)에서 신설. 카드/모달 공용.

import { COSMETIC_TIERS } from "../../data/cosmeticsCatalog";

const TIER_STYLES = {
  basic: "bg-stone-100 text-stone-600",
  normal: "bg-blue-100 text-blue-700",
  special: "bg-amber-100 text-amber-700",
  legendary:
    "bg-gradient-to-r from-yellow-200 via-pink-200 to-purple-200 text-purple-900",
};

const TIER_LABELS = Object.fromEntries(
  COSMETIC_TIERS.map(({ key, label }) => [key, label])
);

/**
 * @param {{ tier: import("../../data/cosmeticsCatalog.js").CosmeticTier }} props
 */
const TierBadge = ({ tier }) => {
  const style = TIER_STYLES[tier] ?? TIER_STYLES.basic;
  const label = TIER_LABELS[tier] ?? tier;

  return (
    <span
      className={[
        "inline-block rounded-md px-2 py-0.5 text-[10px] font-bold",
        style,
      ].join(" ")}
    >
      {label}
    </span>
  );
};

export default TierBadge;
