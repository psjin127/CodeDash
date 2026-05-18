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
 * @property {{ x: number, y: number }} [position] - 효과 발동 위치(px, 옵션).
 *   효과 컴포넌트가 left/top 에 그대로 쓴다. 부모는 커서 글자에 맞춘
 *   래퍼(translate(-50%,-50%))로 감싸고 position={{x:0,y:0}} 을 넘기는 식으로
 *   "타이핑 위치 추적"을 구현한다(BattleScreen / ItemPreview 참고).
 *   없으면 좌상단(0,0) 기준.
 * @property {string} [char]                       - 방금 친 글자(옵션). Glitch 처럼
 *   "친 글자 자체"를 시각화하는 효과가 사용한다. 공백/미지정이면 효과가
 *   자체 폴백 글리프를 쓴다. 대부분 효과는 무시한다.
 */

/**
 * 프로필 아이콘 컴포넌트 props.
 * @typedef {Object} ProfileIconProps
 * @property {number} [size] - 한 변 px. 기본 90, 작은 곳은 32~44.
 */
