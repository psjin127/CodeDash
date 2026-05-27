// CodeDash 꾸미기 - 상점 아이템 카드
// 꾸미기 시스템 단계 4/7(포인트 상점)에서 신설.
//
// 상태 3종 시각 구분: 보유 중(indigo, 비활성) / P 부족(slate, 비활성) / 구매 가능(blue).
// 이미지 미리보기(ItemPreview)는 기존 그대로 유지.
// 구매 가능 여부는 LP가 아니라 실제 사용자 P(userPoint) 기준으로 판단.

import { useCosmetics } from "../../contexts/CosmeticsContext";
import ItemPreview from "./ItemPreview";
import TierBadge from "./TierBadge";

/**
 * @param {{
 *   item: import("../../data/cosmeticsCatalog.js").CosmeticItem,
 *   userPoint?: number,
 *   onPreview: (itemId: string) => void,
 *   onBuy: (itemId: string) => void,
 * }} props
 */
const ShopItemCard = ({ item, userPoint = 0, onPreview, onBuy }) => {
  const { hasItem } = useCosmetics();

  const owned = hasItem(item.id);

  const itemPrice = Number(item?.price ?? 0);
  const currentPoint = Number(userPoint ?? 0);

  const affordable = currentPoint >= itemPrice;
  const status = owned ? "owned" : affordable ? "buyable" : "poor";

  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-xl">
      <div className="mb-5">
        <ItemPreview item={item} variant="card" />
      </div>

      <div className="mb-1 flex items-start justify-between gap-2">
        <h4 className="text-lg font-bold text-slate-900">{item.name}</h4>
        <TierBadge tier={item.tier} />
      </div>

      <p className="mb-6 min-h-[2rem] text-xs text-slate-400">
        {item.description}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPreview(item.id)}
          className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-200"
        >
          미리보기
        </button>

        {status === "owned" && (
          <button
            type="button"
            disabled
            className="flex-[1.5] cursor-not-allowed rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white opacity-90"
          >
            보유 중
          </button>
        )}

        {status === "poor" && (
          <button
            type="button"
            disabled
            className="flex-[1.5] cursor-not-allowed rounded-xl bg-slate-400 py-2.5 text-xs font-bold text-white"
          >
            P 부족
          </button>
        )}

        {status === "buyable" && (
          <button
            type="button"
            onClick={() => onBuy(item.id)}
            className="flex-[1.5] rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-700"
          >
            {itemPrice.toLocaleString()} P
          </button>
        )}
      </div>
    </div>
  );
};

export default ShopItemCard;