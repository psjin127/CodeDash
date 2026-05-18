// CodeDash 꾸미기 - 마이페이지 인벤토리 탭
// 꾸미기 시스템 단계 5/7에서 신설.
//
// 보유 아이템 장착/해제 + 현재 세팅 요약. PointShopPage 와 시각 일관성 유지
// (ItemPreview/TierBadge 재사용, 토스트/모달 동일 스타일).

import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  COSMETIC_CATALOG,
  COSMETIC_CATEGORIES,
} from "../../data/cosmeticsCatalog";
import { useCosmetics } from "../../contexts/CosmeticsContext";
import {
  slugOf,
  resolveItem,
  DEFAULTABLE_CATEGORIES,
} from "../../utils/cosmeticsStorage";
import {
  getThemeComponent,
  getProfileIconComponent,
  getFontClassName,
} from "../cosmetics/registry";
import ItemPreview from "../shop/ItemPreview";
import TierBadge from "../shop/TierBadge";
import EquipConfirmModal from "../shop/EquipConfirmModal";
import { useAuth } from "../../contexts/AuthContext";
import DefaultInitialIcon from "../common/DefaultInitialIcon";

const FILTER_TABS = [{ key: "all", label: "전체" }, ...COSMETIC_CATEGORIES];

// 닉네임 이니셜 폴백(요약 영역용 56px).
const InitialMini = () => {
  const auth = useAuth();
  const nickname =
    auth?.user?.nickname || auth?.user?.username || "사용자";
  return (
    <DefaultInitialIcon name={nickname} size={56} className="rounded-lg" />
  );
};

// ── 요약 영역 작은 미리보기 ──────────────────────────────────
const MiniPreview = ({ item }) => {
  const { category } = item;

  if (category === "theme") {
    const Theme = getThemeComponent(item.id);
    return (
      <div className="h-16 w-16 overflow-hidden rounded-lg bg-slate-900">
        {Theme && (
          // registry 동적 디스패치(단계 2) — 모듈 상단 정의 안정 컴포넌트
          // eslint-disable-next-line react-hooks/static-components
          <Theme>
            <div className="h-full" />
          </Theme>
        )}
      </div>
    );
  }

  if (category === "profile_icon") {
    const Icon = getProfileIconComponent(item.id);
    if (Icon) {
      // registry 동적 디스패치(단계 2) — 모듈 상단 정의 안정 컴포넌트
      // eslint-disable-next-line react-hooks/static-components
      return <Icon size={56} />;
    }
    // "기본 이니셜"처럼 registry 에 없는 아이콘은 닉네임 이니셜로 폴백.
    return <InitialMini />;
  }

  if (category === "font") {
    const fontClass = getFontClassName(item.id) || "";
    return (
      <span
        className={["text-2xl font-bold text-slate-700", fontClass].join(" ")}
      >
        Aa
      </span>
    );
  }

  if (category === "typing_effect") {
    return (
      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-800">
        <span className="font-mono text-xs text-yellow-300">FX</span>
      </div>
    );
  }

  if (category === "sound") {
    return (
      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600">
        <svg
          className="h-6 w-6 text-white"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" />
        </svg>
      </div>
    );
  }

  return null;
};

// ── 보유 아이템 카드 ─────────────────────────────────────────
const InventoryItemCard = ({ item, equipped, onEquip, onUnequip }) => {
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

      {equipped ? (
        <div className="flex items-center gap-2">
          <span className="flex-1 rounded-xl bg-emerald-100 py-2.5 text-center text-xs font-bold text-emerald-700">
            ✓ 장착 중
          </span>
          <button
            type="button"
            onClick={() => onUnequip(item)}
            className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-200"
          >
            해제
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onEquip(item)}
          className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-700"
        >
          장착하기
        </button>
      )}
    </div>
  );
};

const InventorySection = () => {
  const { ownedItemIds, getEquippedId, isEquipped, equipItem, unequipItem } =
    useCosmetics();

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [equipConfirm, setEquipConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (type, message) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ type, message });
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const handleEquip = (item) => {
    const currentEquippedId = getEquippedId(item.category);

    if (
      currentEquippedId &&
      slugOf(currentEquippedId) !== slugOf(item.id)
    ) {
      setEquipConfirm({
        newItem: item,
        currentItem: resolveItem(currentEquippedId) ?? null,
      });
      return;
    }

    const result = equipItem(item.id);
    showToast(result.success ? "success" : "error", result.message);
  };

  const handleEquipConfirm = () => {
    const result = equipItem(equipConfirm.newItem.id);
    setEquipConfirm(null);
    showToast(result.success ? "success" : "error", result.message);
  };

  const handleUnequip = (item) => {
    unequipItem(item.category);
    const label = COSMETIC_CATEGORIES.find(
      (c) => c.key === item.category
    )?.label;

    if (DEFAULTABLE_CATEGORIES[item.category]) {
      showToast("info", `기본 ${label}로 변경되었습니다`);
    } else {
      showToast("info", "장착 해제되었습니다");
    }
  };

  const visibleItems = COSMETIC_CATALOG.filter((item) => {
    const slug = slugOf(item.id);
    if (!ownedItemIds.includes(slug)) return false;
    if (categoryFilter === "all") return true;
    return item.category === categoryFilter;
  });

  return (
    <div>
      {toast && (
        <div
          className={[
            "fixed right-6 top-24 z-[80] rounded-xl px-5 py-3 font-bold text-white shadow-lg",
            toast.type === "success" && "bg-emerald-500",
            toast.type === "error" && "bg-red-500",
            toast.type === "info" && "bg-blue-500",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {toast.message}
        </div>
      )}

      {/* 현재 꾸미기 세팅 요약 */}
      <section className="mb-8 rounded-3xl bg-white p-8 shadow-sm">
        <h3 className="mb-6 text-2xl font-extrabold">현재 꾸미기 세팅</h3>

        <div className="grid grid-cols-5 gap-4">
          {COSMETIC_CATEGORIES.map((cat) => {
            const equippedId = getEquippedId(cat.key);
            const item = equippedId ? resolveItem(equippedId) : null;

            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(cat.key)}
                className="rounded-2xl bg-slate-50 p-4 text-center transition-colors hover:bg-slate-100"
              >
                <p className="mb-2 text-xs font-bold text-slate-400">
                  {cat.label}
                </p>

                <div className="mb-2 flex h-20 items-center justify-center">
                  {item ? (
                    <MiniPreview item={item} />
                  ) : (
                    <span className="text-xs text-slate-300">미장착</span>
                  )}
                </div>

                <p className="truncate text-sm font-bold">
                  {item?.name || "—"}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 카테고리 필터 (PointShopPage 와 동일 디자인) */}
      <section className="mb-8">
        <div className="flex w-fit flex-wrap items-center gap-2 rounded-2xl bg-slate-100 p-1">
          {FILTER_TABS.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategoryFilter(cat.key)}
              className={`rounded-xl px-6 py-2.5 text-sm font-bold transition-colors ${
                categoryFilter === cat.key
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* 보유 아이템 그리드 */}
      <section className="mb-8">
        <div className="grid grid-cols-3 gap-8">
          {visibleItems.length === 0 ? (
            <div className="col-span-3 py-16 text-center">
              <p className="mb-4 text-slate-400">
                아직 보유한 아이템이 없습니다
              </p>
              <Link
                to={`/shop${
                  categoryFilter !== "all"
                    ? `?category=${categoryFilter}`
                    : ""
                }`}
                className="inline-block rounded-xl bg-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-blue-700"
              >
                상점 보러 가기
              </Link>
            </div>
          ) : (
            visibleItems.map((item) => (
              <InventoryItemCard
                key={item.id}
                item={item}
                equipped={isEquipped(item.id)}
                onEquip={handleEquip}
                onUnequip={handleUnequip}
              />
            ))
          )}
        </div>
      </section>

      <EquipConfirmModal
        data={equipConfirm}
        isOpen={Boolean(equipConfirm)}
        onConfirm={handleEquipConfirm}
        onCancel={() => setEquipConfirm(null)}
      />
    </div>
  );
};

export default InventorySection;
