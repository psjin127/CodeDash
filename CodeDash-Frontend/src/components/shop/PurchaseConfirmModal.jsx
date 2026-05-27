// CodeDash 꾸미기 - 구매 확인 모달
// 꾸미기 시스템 단계 4/7(포인트 상점)에서 신설.
//
// 닫기: 취소 버튼 / 백그라운드 클릭 / ESC. PreviewModal(z-60) 위에 z-70.

import { useEffect } from "react";

/**
 * @param {{
 *   item: import("../../data/cosmeticsCatalog.js").CosmeticItem | null,
 *   isOpen: boolean,
 *   onConfirm: () => void,
 *   onCancel: () => void,
 * }} props
 */
const PurchaseConfirmModal = ({ item, isOpen, onConfirm, onCancel }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !item) return null;

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onCancel();
  };

  return (
    <div
      onClick={handleBackdrop}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
    >
      <div className="mx-4 w-full max-w-sm rounded-3xl bg-white p-8">
        <h3 className="mb-4 text-xl font-bold text-slate-900">아이템 구매</h3>

        <p className="mb-6 text-slate-600">
          <b>{item.name}</b>을(를){" "}
          <span className="font-bold text-blue-600">
            {Number(item.price ?? 0).toLocaleString()} P
          </span>
          에 구매하시겠습니까?
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl bg-slate-100 py-2.5 font-bold text-slate-600 transition-colors hover:bg-slate-200"
          >
            취소
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 font-bold text-white transition-colors hover:bg-blue-700"
          >
            구매하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default PurchaseConfirmModal;
