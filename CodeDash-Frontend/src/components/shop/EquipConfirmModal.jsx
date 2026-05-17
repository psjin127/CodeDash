// CodeDash 꾸미기 - 아이템 교체(장착) 확인 모달
// 꾸미기 시스템 단계 5/7(인벤토리)에서 신설.
//
// PurchaseConfirmModal 과 동일 스타일/동작 (z-70, ESC/백드롭 닫기).
// 같은 카테고리에 다른 아이템이 장착돼 있을 때만 띄운다.

import { useEffect } from "react";

/**
 * @param {{
 *   data: { newItem: import("../../data/cosmeticsCatalog.js").CosmeticItem,
 *           currentItem: import("../../data/cosmeticsCatalog.js").CosmeticItem | null } | null,
 *   isOpen: boolean,
 *   onConfirm: () => void,
 *   onCancel: () => void,
 * }} props
 */
const EquipConfirmModal = ({ data, isOpen, onConfirm, onCancel }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !data) return null;

  const { newItem, currentItem } = data;

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onCancel();
  };

  return (
    <div
      onClick={handleBackdrop}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
    >
      <div className="mx-4 w-full max-w-sm rounded-3xl bg-white p-8">
        <h3 className="mb-4 text-xl font-bold text-slate-900">아이템 교체</h3>

        <p className="mb-6 text-slate-600">
          현재 장착된 <b>{currentItem?.name ?? "기본 아이템"}</b>을(를)
          해제하고 <b>{newItem.name}</b>을(를) 장착할까요?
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
            장착하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default EquipConfirmModal;
