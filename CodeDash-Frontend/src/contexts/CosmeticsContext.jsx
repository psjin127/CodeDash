// CodeDash 꾸미기 - 보유/장착/P 전역 상태 (React Context)
// 꾸미기 시스템 단계 3/7에서 신설. AuthContext.jsx 패턴을 따른다.
//
// 정본 id = slug (접두사 없음). 액션은 카탈로그 id/slug 모두 받아 slugOf()로 정규화.
// P 기준으로 구매 가능 여부 판단.
// 기존 lp 이름은 다른 파일 호환을 위해 남겨두되, 표시/메시지는 P로 통일.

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

  // 기존 코드 호환을 위해 state 이름은 lp로 유지
  // 하지만 실제 의미는 P
  const [lp, setLp] = useState(initial.lp);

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

      if (item) {
        return equipped[item.category] === slug;
      }

      return Object.values(equipped).includes(slug);
    },
    [equipped]
  );

  // 구매:
  // 1. 아이템 존재 확인
  // 2. 이미 보유 여부 확인
  // 3. 실제 사용자 P(currentPoint)를 기준으로 구매 가능 여부 판단
  // 4. 보유 목록에 추가
  //
  // currentPoint를 받으면 AuthContext의 user.points 기준으로 판단.
  // currentPoint가 없으면 기존 내부 P(lp)를 기준으로 판단.
  const purchaseItem = useCallback(
    (itemId, currentPoint = null) => {
      const item = resolveItem(itemId);

      if (!item) {
        return {
          success: false,
          message: "존재하지 않는 아이템입니다.",
        };
      }

      const slug = slugOf(item.id);

      if (ownedItemIds.includes(slug)) {
        return {
          success: false,
          message: "이미 보유한 아이템입니다.",
          item,
        };
      }

      const itemPrice = Number(item.price ?? 0);
      const userPoint =
        currentPoint !== null && currentPoint !== undefined
          ? Number(currentPoint)
          : Number(lp);

      if (userPoint < itemPrice) {
        return {
          success: false,
          message: `P가 부족합니다. (필요 ${itemPrice.toLocaleString()} P / 보유 ${userPoint.toLocaleString()} P)`,
          item,
        };
      }

      setOwnedItemIds((prev) => [...prev, slug]);

      // currentPoint가 외부 AuthContext에서 넘어온 경우:
      // 실제 포인트 차감은 PointShopPage.jsx의 addPoints(-가격)가 담당.
      //
      // currentPoint가 안 넘어온 경우:
      // 기존 내부 P(lp)를 직접 차감.
      if (currentPoint === null || currentPoint === undefined) {
        setLp((prev) => Math.max(0, Number(prev) - itemPrice));
      }

      return {
        success: true,
        message: `${item.name} 구매 완료 (-${itemPrice.toLocaleString()} P)`,
        item,
        point: Math.max(0, userPoint - itemPrice),
      };
    },
    [ownedItemIds, lp]
  );

  // 장착: 보유 확인 후 해당 카테고리 교체 장착.
  const equipItem = useCallback(
    (itemId) => {
      const item = resolveItem(itemId);

      if (!item) {
        return {
          success: false,
          message: "존재하지 않는 아이템입니다.",
        };
      }

      const slug = slugOf(item.id);

      if (!ownedItemIds.includes(slug)) {
        return {
          success: false,
          message: "보유하지 않은 아이템입니다.",
          item,
        };
      }

      setEquipped((prev) => ({
        ...prev,
        [item.category]: slug,
      }));

      return {
        success: true,
        message: `${item.name} 장착 완료`,
        item,
      };
    },
    [ownedItemIds]
  );

  // 해제:
  // font/sound/profile_icon 은 기본 아이템으로 복귀
  // theme/typing_effect 는 완전 해제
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

  // 기존 addLp 이름은 호환용으로 유지
  // 실제 의미는 P 추가/차감
  const addLp = useCallback((amount) => {
    const delta = Number(amount) || 0;

    setLp((prev) => {
      const next = Math.max(0, Number(prev) + delta);
      return next;
    });
  }, []);

  // 새 이름도 같이 제공
  const addPoint = addLp;

  const value = useMemo(
    () => ({
      ownedItemIds,
      equipped,

      // 기존 호환용
      lp,

      // P 의미로 사용할 수 있는 값
      point: lp,
      points: lp,

      purchaseItem,
      equipItem,
      unequipItem,
      hasItem,
      isEquipped,
      getEquippedId,

      // 기존 호환용
      addLp,

      // 새 이름
      addPoint,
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
      addPoint,
    ]
  );

  return (
    <CosmeticsContext.Provider value={value}>
      {children}
    </CosmeticsContext.Provider>
  );
};

export const useCosmetics = () => {
  const ctx = useContext(CosmeticsContext);

  if (!ctx) {
    throw new Error("useCosmetics must be used within <CosmeticsProvider>");
  }

  return ctx;
};