// CodeDash 꾸미기 - id → 컴포넌트/클래스 매핑 레지스트리 (단일 진입점)
// 꾸미기 시스템 단계 2/7에서 신설.
//
// 레지스트리 키는 카테고리 접두사를 뗀 slug 이다.
// (단계 1 카탈로그 id는 "theme_aurora_dots" 처럼 접두사를 포함한다.)
// 카탈로그 id / slug 어느 쪽으로도 조회할 수 있도록 get*() 헬퍼가 접두사를 정규화한다.

import "./fonts/fonts.css";

import AuroraDots from "./themes/AuroraDots";
import CyberGrid from "./themes/CyberGrid";
import BubbleStream from "./themes/BubbleStream";
import MeteorShower from "./themes/MeteorShower";
import Thunderstorm from "./themes/Thunderstorm";
import SodaPop from "./themes/SodaPop";

import ParticleSpark from "./typing-effects/ParticleSpark";
import ConfettiPop from "./typing-effects/ConfettiPop";
import Glitch from "./typing-effects/Glitch";
import Shockwave from "./typing-effects/Shockwave";
import StarBurst from "./typing-effects/StarBurst";
import ThunderStrike from "./typing-effects/ThunderStrike";

import ColorDot from "./profile-icons/ColorDot";
import CyberRobot from "./profile-icons/CyberRobot";
import WizardHood from "./profile-icons/WizardHood";
import FlameDragon from "./profile-icons/FlameDragon";
import SpaceVoyager from "./profile-icons/SpaceVoyager";

/**
 * 테마(에디터 배경) 컴포넌트.
 * @type {Record<string, import("react").ComponentType<import("./types.js").ThemeProps>>}
 */
export const themeComponents = {
  aurora_dots: AuroraDots,
  cyber_grid: CyberGrid,
  bubble_stream: BubbleStream,
  meteor_shower: MeteorShower,
  thunderstorm: Thunderstorm,
  soda_pop: SodaPop,
};

/**
 * 타이핑 효과 컴포넌트.
 * @type {Record<string, import("react").ComponentType<import("./types.js").TypingEffectProps>>}
 */
export const typingEffectComponents = {
  particle_spark: ParticleSpark,
  confetti_pop: ConfettiPop,
  glitch: Glitch,
  shockwave: Shockwave,
  star_burst: StarBurst,
  thunder_strike: ThunderStrike,
};

/**
 * 프로필 아이콘 컴포넌트.
 * @type {Record<string, import("react").ComponentType<import("./types.js").ProfileIconProps>>}
 */
export const profileIconComponents = {
  color_dot: ColorDot,
  cyber_robot: CyberRobot,
  wizard_hood: WizardHood,
  flame_dragon: FlameDragon,
  space_voyager: SpaceVoyager,
};

/**
 * 코딩 폰트 → CSS 클래스명 (fonts.css 정의).
 * @type {Record<string, string>}
 */
export const fontClassNames = {
  d2coding: "font-d2coding",
  jetbrains_mono: "font-jetbrains-mono",
  ink_brush: "font-ink-brush",
  monaspace_radon: "font-monaspace-radon",
  hologram_glyph: "font-hologram-glyph",
};

/**
 * 타이핑 사운드 → 사운드 팩 키. 단계 2 범위 외(컴포넌트/오디오 에셋 없음)지만,
 * 28종 매핑 완전성을 위해 placeholder 식별자를 둔다. 실제 재생 로직은 이후 단계.
 * @type {Record<string, string>}
 */
export const soundPackKeys = {
  keyboard_basic: "sound:keyboard_basic",
  duck_steps: "sound:duck_steps",
  raindrops: "sound:raindrops",
  spaceship_console: "sound:spaceship_console",
};

// 카탈로그 id("theme_aurora_dots") → slug("aurora_dots") 정규화.
// 긴 접두사부터 검사(접두사 간 충돌은 없으나 안전하게).
const CATEGORY_PREFIXES = [
  "typing_effect_",
  "profile_icon_",
  "theme_",
  "font_",
  "sound_",
];

/**
 * 카탈로그 id 또는 slug 를 받아 레지스트리 키(slug)로 정규화한다.
 * @param {string} idOrSlug
 * @returns {string}
 */
const toSlug = (idOrSlug) => {
  // 미장착/없음(undefined 등) 안전 처리 → 효과·사운드·테마 미장착 시
  // get*Component 가 조용히 undefined 반환(크래시 X). "없어도 작동" 보장.
  if (typeof idOrSlug !== "string") return idOrSlug;
  for (const prefix of CATEGORY_PREFIXES) {
    if (idOrSlug.startsWith(prefix)) return idOrSlug.slice(prefix.length);
  }
  return idOrSlug;
};

/** @param {string} idOrSlug @returns {import("react").ComponentType<import("./types.js").ThemeProps> | undefined} */
export const getThemeComponent = (idOrSlug) => themeComponents[toSlug(idOrSlug)];

/** @param {string} idOrSlug @returns {import("react").ComponentType<import("./types.js").TypingEffectProps> | undefined} */
export const getTypingEffectComponent = (idOrSlug) =>
  typingEffectComponents[toSlug(idOrSlug)];

/** @param {string} idOrSlug @returns {import("react").ComponentType<import("./types.js").ProfileIconProps> | undefined} */
export const getProfileIconComponent = (idOrSlug) =>
  profileIconComponents[toSlug(idOrSlug)];

/** @param {string} idOrSlug @returns {string | undefined} */
export const getFontClassName = (idOrSlug) => fontClassNames[toSlug(idOrSlug)];

/** @param {string} idOrSlug @returns {string | undefined} */
export const getSoundPackKey = (idOrSlug) => soundPackKeys[toSlug(idOrSlug)];
