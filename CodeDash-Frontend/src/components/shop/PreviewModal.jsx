// CodeDash 꾸미기 - 아이템 미리보기 모달
// 포인트 단위: LP → P 통일
// 구매 가능 여부도 실제 사용자 P(userPoint) 기준으로 판단

import { useCosmetics } from "../../contexts/CosmeticsContext";
import ItemPreview from "./ItemPreview";
import TierBadge from "./TierBadge";

const PreviewModal = ({
  item,
  isOpen,
  onClose,
  onBuy,
  userPoint = 0,
}) => {
  const { hasItem } = useCosmetics();

  if (!isOpen || !item) return null;

  const itemPrice = Number(item?.price ?? 0);
  const currentPoint = Number(userPoint ?? 0);

  const owned = hasItem(item.id);
  const canBuy = currentPoint >= itemPrice;

  const handleBuyClick = () => {
    if (owned) return;
    if (!canBuy) return;

    onBuy(item.id);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-black text-slate-900">
              {item.name}
            </h3>

            <TierBadge tier={item.tier} />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-black text-blue-600">
              {itemPrice.toLocaleString()} P
            </span>

            <button
              type="button"
              onClick={onClose}
              className="text-xl font-bold text-slate-400 transition hover:text-slate-700"
            >
              ×
            </button>
          </div>
        </div>

        <div className="mb-6 overflow-hidden rounded-2xl bg-slate-100">
          <ItemPreview item={item} variant="modal" />
        </div>

        <p className="mb-6 text-sm font-medium leading-6 text-slate-500">
          {item.description}
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-slate-100 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
          >
            닫기
          </button>

          {owned ? (
            <button
              type="button"
              disabled
              className="flex-1 cursor-not-allowed rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white opacity-90"
            >
              보유 중
            </button>
          ) : canBuy ? (
            <button
              type="button"
              onClick={handleBuyClick}
              className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              {itemPrice.toLocaleString()} P
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 cursor-not-allowed rounded-xl bg-slate-400 py-3 text-sm font-bold text-white"
            >
              P 부족
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;