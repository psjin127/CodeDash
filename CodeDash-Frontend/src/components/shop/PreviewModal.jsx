// CodeDash 꾸미기 - 아이템 미리보기 모달
// 꾸미기 시스템 단계 4/7(포인트 상점)에서 신설.
//
// 닫기: 우상단 X / 백그라운드 클릭 / ESC. 하단 버튼은 보유 상태에 따라 분기.

import { useEffect } from "react";
import { useCosmetics } from "../../contexts/CosmeticsContext";
import ItemPreview from "./ItemPreview";
import TierBadge from "./TierBadge";

/**
 * @param {{
 *   item: import("../../data/cosmeticsCatalog.js").CosmeticItem | null,
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onBuy: (itemId: string) => void,
 * }} props
 */
const PreviewModal = ({ item, isOpen, onClose, onBuy }) => {
  const { hasItem, lp } = useCosmetics();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const owned = hasItem(item.id);
  const affordable = lp >= item.price;
  const status = owned ? "owned" : affordable ? "buyable" : "poor";

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      onClick={handleBackdrop}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
    >
      <div className="relative mx-4 w-full max-w-2xl rounded-3xl bg-white p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="mb-5 flex items-center gap-3 pr-10">
          <h3 className="text-2xl font-black text-slate-900">{item.name}</h3>
          <TierBadge tier={item.tier} />
          <span className="ml-auto text-lg font-bold text-blue-600">
            {item.price.toLocaleString()} LP
          </span>
        </div>

        <div className="mb-5">
          <ItemPreview item={item} variant="modal" />
        </div>

        <p className="mb-6 text-sm text-slate-500">{item.description}</p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-slate-100 py-2.5 font-bold text-slate-600 transition-colors hover:bg-slate-200"
          >
            닫기
          </button>

          {status === "owned" && (
            <button
              type="button"
              disabled
              className="flex-1 cursor-not-allowed rounded-xl bg-indigo-600 py-2.5 font-bold text-white opacity-90"
            >
              보유 중
            </button>
          )}

          {status === "poor" && (
            <button
              type="button"
              disabled
              className="flex-1 cursor-not-allowed rounded-xl bg-slate-400 py-2.5 font-bold text-white"
            >
              LP 부족
            </button>
          )}

          {status === "buyable" && (
            <button
              type="button"
              onClick={() => onBuy(item.id)}
              className="flex-1 rounded-xl bg-blue-600 py-2.5 font-bold text-white transition-colors hover:bg-blue-700"
            >
              구매하기
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
