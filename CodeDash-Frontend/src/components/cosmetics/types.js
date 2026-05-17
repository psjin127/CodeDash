// CodeDash 꾸미기 - 공통 컴포넌트 props 타입 (JSDoc)
// 꾸미기 시스템 단계 2/7에서 신설.
// JS 프로젝트이므로 타입은 JSDoc @typedef 로 명시한다.
// 다른 파일에서는 import("../types.js").ThemeProps 형태로 참조한다.

/**
 * 테마(에디터 배경) 컴포넌트 props.
 * @typedef {Object} ThemeProps
 * @property {import("react").ReactNode} children - 배경 위에 z-index로 올라갈 컨텐츠(코드 에디터 등)
 */

/**
 * 타이핑 효과 컴포넌트 props.
 * @typedef {Object} TypingEffectProps
 * @property {string | number} triggerId          - 키 입력마다 고유한 값. 부모가 key로 주어 효과를 재실행한다.
 * @property {{ x: number, y: number }} [position] - 효과 발동 위치(옵션). 없으면 좌상단 기준.
 */

/**
 * 프로필 아이콘 컴포넌트 props.
 * @typedef {Object} ProfileIconProps
 * @property {number} [size] - 한 변 px. 기본 90, 작은 곳은 32~44.
 */
