// CodeDash 꾸미기 시스템 - 아이템 카탈로그 + 타입 정의
// 꾸미기 시스템 단계 1/7에서 신설. 정적 카탈로그 데이터와 조회 헬퍼만 포함.
// (보유/장착 상태의 저장·동기화 로직은 이후 단계에서 src/utils/ 에 추가 예정.)
//
// JS 프로젝트이므로 타입은 JSDoc @typedef 로 명시한다.
// 다른 파일에서는 import("../data/cosmeticsCatalog.js").CosmeticItem 형태로 참조 가능.

// ────────────────────────────────────────────────────────────
// 1. 타입 정의 (JSDoc)
// ────────────────────────────────────────────────────────────

/**
 * 꾸미기 아이템 카테고리 5종.
 * @typedef {"theme" | "typing_effect" | "profile_icon" | "font" | "sound"} CosmeticCategory
 */

/**
 * 아이템 등급 4종.
 * @typedef {"basic" | "normal" | "special" | "legendary"} CosmeticTier
 */

/**
 * 단일 꾸미기 아이템.
 * @typedef {Object} CosmeticItem
 * @property {string} id           - 고유 ID. `{category}_{slug}` 규칙 (예: "theme_aurora_dots")
 * @property {CosmeticCategory} category
 * @property {string} name         - 표시 이름 (예: "Aurora Dots")
 * @property {string} description  - 한 줄 설명
 * @property {CosmeticTier} tier
 * @property {number} price        - LP 가격. 0이면 기본 제공 아이템
 */

/**
 * 사용자별 꾸미기 보유/장착 상태.
 * @typedef {Object} UserCosmetics
 * @property {string[]} ownedItemIds                              - 보유한 아이템 ID 배열
 * @property {Partial<Record<CosmeticCategory, string>>} equipped - 카테고리별 장착 아이템 ID
 * @property {number} lp                                          - 보유 LP
 */

// ────────────────────────────────────────────────────────────
// 2. 카테고리 / 등급 메타
// ────────────────────────────────────────────────────────────

/** 전 카테고리 키 + 표시 라벨. UI 탭/필터에서 재사용. @type {{ key: CosmeticCategory, label: string }[]} */
export const COSMETIC_CATEGORIES = [
  { key: "theme", label: "에디터 테마" },
  { key: "typing_effect", label: "타이핑 효과" },
  { key: "profile_icon", label: "프로필 아이콘" },
  { key: "font", label: "코딩 폰트" },
  { key: "sound", label: "타이핑 사운드" },
];

/** 등급 키 + 표시 라벨. 낮은 등급 → 높은 등급 순. @type {{ key: CosmeticTier, label: string }[]} */
export const COSMETIC_TIERS = [
  { key: "basic", label: "기본" },
  { key: "normal", label: "노멀" },
  { key: "special", label: "스페셜" },
  { key: "legendary", label: "레전더리" },
];

// ────────────────────────────────────────────────────────────
// 3. 카탈로그 (28종)
// ────────────────────────────────────────────────────────────

/** 꾸미기 아이템 전체 카탈로그. @type {CosmeticItem[]} */
export const COSMETIC_CATALOG = [
  // ── 테마 7종 ──────────────────────────────────────────────
  {
    // 기본 테마 = 테마 미적용(그냥 에디터 배경). registry 에 없는 의도된
    // 식별자 → getThemeComponent 가 undefined → 플레인 배경. 기본 제공.
    id: "theme_default",
    category: "theme",
    name: "기본 배경",
    description: "테마 미적용 · 기본 에디터 배경",
    tier: "basic",
    price: 0, // 기본 제공
  },
  {
    id: "theme_aurora_dots",
    category: "theme",
    name: "Aurora Dots",
    description: "점멸하는 컬러 도트 노이즈 배경",
    tier: "special",
    price: 5000,
  },
  {
    id: "theme_cyber_grid",
    category: "theme",
    name: "Cyber Grid",
    description: "3D 네온 그리드 · 트론 감성",
    tier: "special",
    price: 5500,
  },
  {
    id: "theme_bubble_stream",
    category: "theme",
    name: "Bubble Stream",
    description: "시안 거품 부유 · 심해 감성",
    tier: "normal",
    price: 1200,
  },
  {
    id: "theme_meteor_shower",
    category: "theme",
    name: "Meteor Shower",
    description: "유성우 · 사선으로 흐르는 별빛",
    tier: "special",
    price: 6000,
  },
  {
    id: "theme_thunderstorm",
    category: "theme",
    name: "Thunderstorm",
    description: "사선 빗줄기 + 자동 번개 점멸",
    tier: "special",
    price: 6500,
  },
  {
    id: "theme_soda_pop",
    category: "theme",
    name: "Soda Pop",
    description: "탄산 거품 · 회전하며 부풀음",
    tier: "normal",
    price: 1500,
  },

  // ── 타이핑 효과 6종 ───────────────────────────────────────
  {
    id: "typing_effect_particle_spark",
    category: "typing_effect",
    name: "Particle Spark",
    description: "불꽃 파티클이 위로 솟음",
    tier: "normal",
    price: 1000,
  },
  {
    id: "typing_effect_confetti_pop",
    category: "typing_effect",
    name: "Confetti Pop",
    description: "커서에서 색종이 흩날림",
    tier: "normal",
    price: 1200,
  },
  {
    id: "typing_effect_glitch",
    category: "typing_effect",
    name: "Glitch",
    description: "RGB 분리 디지털 노이즈",
    tier: "special",
    price: 3500,
  },
  {
    id: "typing_effect_shockwave",
    category: "typing_effect",
    name: "Shockwave",
    description: "충격파 링이 사방으로 확산",
    tier: "special",
    price: 4000,
  },
  {
    id: "typing_effect_star_burst",
    category: "typing_effect",
    name: "Star Burst",
    description: "키 자리에서 8방향 폭발",
    tier: "special",
    price: 4500,
  },
  {
    id: "typing_effect_thunder_strike",
    category: "typing_effect",
    name: "Thunder Strike",
    description: "번개가 친 글자에 내리꽂힘",
    tier: "legendary",
    price: 12000,
  },

  // ── 프로필 아이콘 6종 ─────────────────────────────────────
  {
    id: "profile_icon_initial",
    category: "profile_icon",
    name: "기본 이니셜",
    description: "닉네임 첫 글자 · 블루-인디고 그라데이션",
    tier: "basic",
    price: 0, // 기본 제공
  },
  {
    id: "profile_icon_color_dot",
    category: "profile_icon",
    name: "Color Dot",
    description: "미니멀 단색 원 · 컬러 선택 가능",
    tier: "normal",
    price: 1000,
  },
  {
    id: "profile_icon_cyber_robot",
    category: "profile_icon",
    name: "Cyber Robot",
    description: "청록 네온 발광 · LED 인디케이터",
    tier: "special",
    price: 4500,
  },
  {
    id: "profile_icon_wizard_hood",
    category: "profile_icon",
    name: "Wizard Hood",
    description: "지팡이 든 마법사 일러스트",
    tier: "special",
    price: 5200,
  },
  {
    id: "profile_icon_flame_dragon",
    category: "profile_icon",
    name: "Flame Dragon",
    description: "큰 불꽃 + 좌우 작은 불꽃 · 호버 시 격렬히 타오름",
    tier: "legendary",
    price: 12000,
  },
  {
    id: "profile_icon_space_voyager",
    category: "profile_icon",
    name: "Space Voyager",
    description: "사선 비행 우주선 · 호버 시 아이콘 궤도 선회",
    tier: "legendary",
    price: 13500,
  },

  // ── 코딩 폰트 5종 ─────────────────────────────────────────
  {
    id: "font_d2coding",
    category: "font",
    name: "D2Coding",
    description: "네이버 · 한글/영문 균형 좋음",
    tier: "basic",
    price: 0, // 기본 제공
  },
  {
    id: "font_jetbrains_mono",
    category: "font",
    name: "JetBrains Mono",
    description: "넓은 글자폭 · 가독성 우수",
    tier: "normal",
    price: 800,
  },
  {
    id: "font_ink_brush",
    category: "font",
    name: "Ink Brush",
    description: "한지 + 먹빛 붓글씨 · 서예 감성",
    tier: "special",
    price: 4800,
  },
  {
    id: "font_monaspace_radon",
    category: "font",
    name: "Monaspace Radon",
    description: "손글씨 스타일 · 아날로그 감성",
    tier: "special",
    price: 6800,
  },
  {
    id: "font_hologram_glyph",
    category: "font",
    name: "Hologram Glyph",
    description: "키워드별 무지개 흐름 + 발광",
    tier: "legendary",
    price: 15000,
  },

  // ── 타이핑 사운드 4종 ─────────────────────────────────────
  {
    id: "sound_keyboard_basic",
    category: "sound",
    name: "Keyboard Basic",
    description: "청축 기계식 클릭감",
    tier: "normal",
    price: 1500,
  },
  {
    id: "sound_duck_steps",
    category: "sound",
    name: "Duck Steps",
    description: "오리 발걸음 · 물갈퀴 끈적이는 발자국",
    tier: "special",
    price: 4000,
  },
  {
    id: "sound_raindrops",
    category: "sound",
    name: "Raindrops",
    description: "한 방울씩 떨어지는 비",
    tier: "normal",
    price: 2500,
  },
  {
    id: "sound_spaceship_console",
    category: "sound",
    name: "Spaceship Console",
    description: "SF 전자음 · 우주 함선",
    tier: "special",
    price: 4000,
  },
];

// ────────────────────────────────────────────────────────────
// 4. 조회 헬퍼
// ────────────────────────────────────────────────────────────

/** ID → 아이템 O(1) 조회용 내부 인덱스. */
const _itemsById = new Map(COSMETIC_CATALOG.map((item) => [item.id, item]));

/**
 * ID로 아이템을 찾는다.
 * @param {string} id
 * @returns {CosmeticItem | undefined}
 */
export const getItemById = (id) => _itemsById.get(id);

/**
 * 특정 카테고리의 아이템 목록을 카탈로그 등록 순서대로 반환한다.
 * @param {CosmeticCategory} category
 * @returns {CosmeticItem[]}
 */
export const getItemsByCategory = (category) =>
  COSMETIC_CATALOG.filter((item) => item.category === category);

/**
 * 기본 제공(price 0) 아이템 ID 배열. 신규 사용자 기본 보유 목록 구성 등에 사용.
 * @returns {string[]}
 */
export const getDefaultOwnedItemIds = () =>
  COSMETIC_CATALOG.filter((item) => item.price === 0).map((item) => item.id);
