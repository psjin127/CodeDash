// CodeDash 꾸미기 - 보유/장착 상태 localStorage 영속 + id 정규화 헬퍼
// 꾸미기 시스템 단계 3/7에서 신설.
//
// 정본 id 정책: 상태에는 접두사 없는 slug("d2coding")를 저장한다.
//   - 단계 1 카탈로그 id 는 접두사 포함("font_d2coding")
//   - 단계 2 registry 키 는 slug
//   slugOf() / resolveItem() 가 두 형태를 모두 흡수한다.

import { COSMETIC_CATALOG, getItemById } from "../data/cosmeticsCatalog";

export const STORAGE_KEY = "codedash_cosmetics";

// 기본 제공 아이템 (slug, price 0). 신규/복원 실패 시 기본값.
// 모두 "기본" 아이템이라 상점에서는 빠지고 전 계정 인벤토리에 항상 보유.
//  - "initial"  profile_icon: 레지스트리에 없는 의도된 식별자 → 닉네임 이니셜 폴백
//  - "default"  theme:        레지스트리에 없는 의도된 식별자 → 플레인 배경
//  - "d2coding" font:         실제 기본 폰트
// 사운드/타이핑효과는 기본 제공 항목이 없다(미장착=무음/무효과, 그래도 작동).
export const DEFAULT_OWNED_ITEM_IDS = ["d2coding", "initial", "default"];
export const DEFAULT_EQUIPPED = {
  font: "d2coding",
  profile_icon: "initial",
  theme: "default",
};
export const DEFAULT_LP = 0;

// 해제 시 "기본"으로 되돌리는 카테고리 (slug) — theme/icon/font 는 빈칸 대신
// 항상 기본 장착. sound/typing_effect 는 목록에 없음 → 해제 시 완전 미장착.
export const DEFAULTABLE_CATEGORIES = {
  font: "d2coding",
  profile_icon: "initial",
  theme: "default",
};

// 카탈로그 id 접두사 (긴 것부터)
const CATEGORY_PREFIXES = [
  "typing_effect_",
  "profile_icon_",
  "theme_",
  "font_",
  "sound_",
];

/**
 * 카탈로그 id 또는 slug 를 정본 slug 로 정규화한다.
 * @param {string} idOrSlug
 * @returns {string}
 */
export const slugOf = (idOrSlug) => {
  if (typeof idOrSlug !== "string") return idOrSlug;
  for (const prefix of CATEGORY_PREFIXES) {
    if (idOrSlug.startsWith(prefix)) return idOrSlug.slice(prefix.length);
  }
  return idOrSlug;
};

// slug → 카탈로그 아이템 인덱스 (각 아이템 id 에서 접두사를 떼어 키 생성)
const _bySlug = new Map(
  COSMETIC_CATALOG.map((item) => [slugOf(item.id), item])
);

/**
 * 카탈로그 id 또는 slug 로 카탈로그 아이템을 찾는다.
 * @param {string} idOrSlug
 * @returns {import("../data/cosmeticsCatalog.js").CosmeticItem | undefined}
 */
export const resolveItem = (idOrSlug) =>
  getItemById(idOrSlug) ?? _bySlug.get(slugOf(idOrSlug));

const hasWindow = typeof window !== "undefined";

/**
 * 저장된 꾸미기 상태를 로드한다. 없거나 손상 시 기본값.
 * @returns {{ ownedItemIds: string[], equipped: Record<string,string>, lp: number }}
 */
export const loadCosmetics = () => {
  const fallback = {
    ownedItemIds: [...DEFAULT_OWNED_ITEM_IDS],
    equipped: { ...DEFAULT_EQUIPPED },
    lp: DEFAULT_LP,
  };

  if (!hasWindow) return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;

    const ownedItemIds = Array.isArray(parsed.ownedItemIds)
      ? parsed.ownedItemIds.filter((id) => typeof id === "string")
      : [...DEFAULT_OWNED_ITEM_IDS];

    // 기본 제공 아이템은 항상 보유 보장
    for (const id of DEFAULT_OWNED_ITEM_IDS) {
      if (!ownedItemIds.includes(id)) ownedItemIds.push(id);
    }

    const equipped =
      parsed.equipped && typeof parsed.equipped === "object"
        ? { ...parsed.equipped }
        : { ...DEFAULT_EQUIPPED };

    const lp = Number.isFinite(parsed.lp) ? parsed.lp : DEFAULT_LP;

    return { ownedItemIds, equipped, lp };
  } catch {
    return fallback;
  }
};

/**
 * 꾸미기 상태를 저장한다. SSR/비활성 환경에서는 무시.
 * @param {{ ownedItemIds: string[], equipped: Record<string,string>, lp: number }} state
 */
export const saveCosmetics = (state) => {
  if (!hasWindow) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 용량 초과/비활성 — 저장 실패해도 메모리 상태는 유지
  }
};
