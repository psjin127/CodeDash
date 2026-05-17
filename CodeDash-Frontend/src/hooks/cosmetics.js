// CodeDash 꾸미기 - 장착 상태 → registry 조회 파생 편의 훅
// 꾸미기 시스템 단계 3/7에서 신설.
//
// useCosmetics() (CosmeticsContext) + registry 를 잇는 얇은 래퍼.
// 컴포넌트 export 가 없어 react-refresh 규칙에 안 걸리도록 별도 파일로 분리.

import { useCosmetics } from "../contexts/CosmeticsContext";
import {
  getThemeComponent,
  getTypingEffectComponent,
  getProfileIconComponent,
  getFontClassName,
} from "../components/cosmetics/registry";

/**
 * 장착된 테마 컴포넌트.
 * @returns {import("react").ComponentType<import("../components/cosmetics/types.js").ThemeProps> | null}
 */
export const useEquippedTheme = () => {
  const { equipped } = useCosmetics();
  return getThemeComponent(equipped.theme) ?? null;
};

/**
 * 장착된 타이핑 효과 컴포넌트.
 * @returns {import("react").ComponentType<import("../components/cosmetics/types.js").TypingEffectProps> | null}
 */
export const useEquippedTypingEffect = () => {
  const { equipped } = useCosmetics();
  return getTypingEffectComponent(equipped.typing_effect) ?? null;
};

/**
 * 장착된 프로필 아이콘 컴포넌트.
 * @returns {import("react").ComponentType<import("../components/cosmetics/types.js").ProfileIconProps> | null}
 */
export const useEquippedProfileIcon = () => {
  const { equipped } = useCosmetics();
  return getProfileIconComponent(equipped.profile_icon) ?? null;
};

/**
 * 장착된 폰트의 CSS 클래스명.
 * @returns {string | undefined}
 */
export const useEquippedFontClass = () => {
  const { equipped } = useCosmetics();
  return getFontClassName(equipped.font);
};

/**
 * 장착된 사운드 팩 id/slug.
 * @returns {string | undefined}
 */
export const useEquippedSoundId = () => {
  const { equipped } = useCosmetics();
  return equipped.sound;
};
