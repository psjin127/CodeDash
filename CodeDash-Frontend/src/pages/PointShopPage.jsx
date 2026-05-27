// CodeDash 포인트 상점
// 꾸미기 시스템 단계 4/7에서 실제 카탈로그(cosmeticsCatalog) + CosmeticsContext 연결.
// 기존 하드코딩 가짜 카드 전부 제거, hero-gradient 디자인은 유지.
// 포인트 단위: LP 제거, P 기준 구매 처리
// 미리보기에서 구매 시 미리보기 닫고 구매 확인 모달 표시

import { useRef, useState } from "react";
import Header from "../components/common/Header";
import {
  COSMETIC_CATEGORIES,
  getItemsByCategory,
} from "../data/cosmeticsCatalog";
import { resolveItem } from "../utils/cosmeticsStorage";
import { useCosmetics } from "../contexts/CosmeticsContext";
import ShopItemCard from "../components/shop/ShopItemCard";
import PreviewModal from "../components/shop/PreviewModal";
import PurchaseConfirmModal from "../components/shop/PurchaseConfirmModal";
import { useAuth } from "../contexts/AuthContext";

const FILTER_TABS = [{ key: "all", label: "전체" }, ...COSMETIC_CATEGORIES];

export default function PointShopPage() {
  const { purchaseItem } = useCosmetics();
  const { user, addPoints } = useAuth();

  const userPoint = Number(user?.points ?? user?.point ?? user?.p ?? 0);

  const [activeCategory, setActiveCategory] = useState("all");
  const [previewItemId, setPreviewItemId] = useState(null);
  const [pendingPurchaseId, setPendingPurchaseId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const previewItem = previewItemId ? resolveItem(previewItemId) : null;
  const pendingItem = pendingPurchaseId ? resolveItem(pendingPurchaseId) : null;

  const showToast = (type, message) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);

    setToast({ type, message });
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const handlePreviewBuy = (itemId) => {
    setPreviewItemId(null);
    setPendingPurchaseId(itemId);
  };

  const handlePurchaseConfirm = () => {
    if (!pendingItem) return;

    const itemPrice = Number(pendingItem.price ?? 0);

    if (userPoint < itemPrice) {
      setPendingPurchaseId(null);
      showToast("error", "포인트가 부족합니다.");
      return;
    }

    const result = purchaseItem(pendingPurchaseId, userPoint);

    setPendingPurchaseId(null);
    setPreviewItemId(null);

    if (result.success) {
      if (typeof addPoints === "function") {
        addPoints(-itemPrice);
      }

      showToast("success", result.message || "아이템을 구매했습니다.");
      return;
    }

    showToast("error", result.message || "구매에 실패했습니다.");
  };

  const visibleCategories = COSMETIC_CATEGORIES.filter(
    (category) => activeCategory === "all" || activeCategory === category.key
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <style>{`
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.hero-gradient {
  background: linear-gradient(90deg, #1d4ed8 0%, #1e3a8a 100%);
  position: relative;
  overflow: hidden;
}

.hero-pattern {
  position: absolute;
  right: 0;
  top: 0;
  width: 40%;
  height: 100%;
  opacity: 0.3;
  background-image: radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0);
  background-size: 20px 20px;
}

.hero-circuit {
  position: absolute;
  right: 0;
  top: 0;
  width: 50%;
  height: 100%;
  background: url('https://www.transparenttextures.com/patterns/carbon-fibre.png');
  opacity: 0.1;
}
      `}</style>

      <Header />

      {toast && (
        <div
          className={[
            "fixed right-6 top-24 z-[80] rounded-xl px-5 py-3 font-bold text-white shadow-lg",
            toast.type === "success" && "bg-emerald-500",
            toast.type === "error" && "bg-red-500",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {toast.message}
        </div>
      )}

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <section className="hero-gradient mb-10 rounded-[2rem] p-12 text-white shadow-2xl shadow-blue-200">
            <div className="hero-pattern"></div>
            <div className="hero-circuit"></div>

            <div className="relative z-10 max-w-lg">
              <h2 className="mb-4 text-5xl font-black">포인트 상점</h2>

              <p className="mb-8 text-lg font-medium text-blue-100">
                포인트로 코딩 환경을 예술적으로 진화시키세요.
              </p>

              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/30 bg-white/20 px-6 py-3 backdrop-blur-md">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-400 text-white shadow-lg">
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                  </svg>
                </div>

                <span className="text-lg font-bold text-white">
                  {userPoint.toLocaleString()}
                  <span className="ml-1 text-sm text-blue-100">P</span>
                </span>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="flex w-fit flex-wrap items-center gap-2 rounded-2xl bg-slate-100 p-1">
              {FILTER_TABS.map((category) => (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => setActiveCategory(category.key)}
                  className={`rounded-xl px-6 py-2.5 text-sm font-bold transition-colors ${
                    activeCategory === category.key
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </section>

          {visibleCategories.map((category) => {
            const items = getItemsByCategory(category.key).filter(
              (item) => item.price > 0
            );

            return (
              <section key={category.key} className="mb-16">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    {category.label}
                    <span className="ml-2 text-sm font-bold text-slate-400">
                      {items.length}
                    </span>
                  </h3>

                  {activeCategory === "all" && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory(category.key)}
                      className="text-sm font-bold text-blue-600"
                    >
                      모두 보기
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-8">
                  {items.map((item) => (
                    <ShopItemCard
                      key={item.id}
                      item={item}
                      userPoint={userPoint}
                      onPreview={setPreviewItemId}
                      onBuy={setPendingPurchaseId}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <PreviewModal
        item={previewItem}
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItemId(null)}
        onBuy={handlePreviewBuy}
        userPoint={userPoint}
      />

      <PurchaseConfirmModal
        item={pendingItem}
        isOpen={Boolean(pendingItem)}
        onConfirm={handlePurchaseConfirm}
        onCancel={() => setPendingPurchaseId(null)}
      />

      {import.meta.env.DEV && (
        <button
          type="button"
          onClick={() => addPoints(10000)}
          className="fixed bottom-4 right-4 z-[90] rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-lg"
        >
          +10,000 P (DEV)
        </button>
      )}
    </div>
  );
}