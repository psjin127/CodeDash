// CodeDash 꾸미기 - 보유/장착/LP 전역 상태 (React Context)
// 꾸미기 시스템 단계 3/7에서 신설. AuthContext.jsx 패턴을 따른다.
//
// 정본 id = slug (접두사 없음). 액션은 카탈로그 id/slug 모두 받아 slugOf()로 정규화.
// LP: 우선 store 자체 관리(localStorage 영속). 백엔드 user.points 연동은 이후 단계.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  loadCosmetics,
  saveCosmetics,
  resolveItem,
  slugOf,
  DEFAULTABLE_CATEGORIES,
} from "../utils/cosmeticsStorage";

const CosmeticsContext = createContext(null);

export const CosmeticsProvider = ({ children }) => {
  const initial = loadCosmetics();
  const [ownedItemIds, setOwnedItemIds] = useState(initial.ownedItemIds);
  const [equipped, setEquipped] = useState(initial.equipped);
  const [lp, setLp] = useState(initial.lp);

  // 변경 시 localStorage 자동 저장 (SSR 가드는 saveCosmetics 내부)
  useEffect(() => {
    saveCosmetics({ ownedItemIds, equipped, lp });
  }, [ownedItemIds, equipped, lp]);

  const hasItem = useCallback(
    (itemId) => ownedItemIds.includes(slugOf(itemId)),
    [ownedItemIds]
  );

  const getEquippedId = useCallback(
    (category) => equipped[category],
    [equipped]
  );

  const isEquipped = useCallback(
    (itemId) => {
      const slug = slugOf(itemId);
      const item = resolveItem(itemId);
      if (item) return equipped[item.category] === slug;
      return Object.values(equipped).includes(slug);
    },
    [equipped]
  );

  // 구매: 존재 → 미보유 → LP 충분 검사 후 차감 + 보유 추가. 토스트용 결과 반환.
  const purchaseItem = useCallback(
    (itemId) => {
      const item = resolveItem(itemId);
      if (!item) {
        return { success: false, message: "존재하지 않는 아이템입니다." };
      }

      const slug = slugOf(item.id);
      if (ownedItemIds.includes(slug)) {
        return { success: false, message: "이미 보유한 아이템입니다.", item };
      }
      if (lp < item.price) {
        return {
          success: false,
          message: `LP가 부족합니다. (필요 ${item.price} / 보유 ${lp})`,
          item,
        };
      }

      const nextLp = lp - item.price;
      setLp(nextLp);
      setOwnedItemIds((prev) => [...prev, slug]);

      return {
        success: true,
        message: `${item.name} 구매 완료 (-${item.price} LP)`,
        item,
        lp: nextLp,
      };
    },
    [ownedItemIds, lp]
  );

  // 장착: 보유 확인 후 해당 카테고리 교체 장착.
  const equipItem = useCallback(
    (itemId) => {
      const item = resolveItem(itemId);
      if (!item) {
        return { success: false, message: "존재하지 않는 아이템입니다." };
      }

      const slug = slugOf(item.id);
      if (!ownedItemIds.includes(slug)) {
        return { success: false, message: "보유하지 않은 아이템입니다.", item };
      }

      setEquipped((prev) => ({ ...prev, [item.category]: slug }));
      return { success: true, message: `${item.name} 장착 완료`, item };
    },
    [ownedItemIds]
  );

  // 해제: font/sound/profile_icon 은 기본 아이템으로 복귀, theme/typing_effect 는 완전 해제.
  const unequipItem = useCallback((category) => {
    setEquipped((prev) => {
      const next = { ...prev };
      if (category in DEFAULTABLE_CATEGORIES) {
        next[category] = DEFAULTABLE_CATEGORIES[category];
      } else {
        delete next[category];
      }
      return next;
    });
  }, []);

  const addLp = useCallback((amount) => {
    const delta = Number(amount) || 0;
    setLp((prev) => {
      const next = Math.max(0, prev + delta);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      ownedItemIds,
      equipped,
      lp,
      purchaseItem,
      equipItem,
      unequipItem,
      hasItem,
      isEquipped,
      getEquippedId,
      addLp,
    }),
    [
      ownedItemIds,
      equipped,
      lp,
      purchaseItem,
      equipItem,
      unequipItem,
      hasItem,
      isEquipped,
      getEquippedId,
      addLp,
    ]
  );

  return (
    <CosmeticsContext.Provider value={value}>
      {children}
    </CosmeticsContext.Provider>
  );
};

/**
 * 전체 상태 + 모든 액션.
 * 파생 편의 훅(useEquippedTheme 등)은 src/hooks/cosmetics.js 참고.
 */
export const useCosmetics = () => {
  const ctx = useContext(CosmeticsContext);
  if (!ctx) {
    throw new Error("useCosmetics must be used within <CosmeticsProvider>");
  }
  return ctx;
};
