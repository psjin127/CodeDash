// CodeDash 꾸미기 - 카테고리별 미리보기 렌더러 (카드/모달 공용)
// 꾸미기 시스템 단계 4/7(포인트 상점)에서 신설.
//
// variant: "card" (작은 카드 썸네일) | "modal" (큰 미리보기)
// 사운드 미리듣기는 console.log 만. 실제 .wav 재생 없음.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  getThemeComponent,
  getTypingEffectComponent,
  getProfileIconComponent,
  getFontClassName,
} from "../cosmetics/registry";
import { useAuth } from "../../contexts/AuthContext";
import DefaultInitialIcon from "../common/DefaultInitialIcon";
import { getSoundVariants, soundManager } from "../../utils/soundManager";

const DEMO_TEXT = 'printf("Hello, World!");';

const PlayIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      clipRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
      fillRule="evenodd"
    />
  </svg>
);

// ── 테마: 배경 컴포넌트 위에 컨텐츠 ──────────────────────────
const FakeEditor = () => (
  <div className="h-full w-full p-5 font-mono text-xs leading-6 text-slate-200">
    <div>
      <span className="mr-3 text-slate-500">1</span>
      <span className="text-pink-400">function</span>{" "}
      <span className="text-cyan-300">solve</span>() {"{"}
    </div>
    <div>
      <span className="mr-3 text-slate-500">2</span>
      <span className="pl-4 text-slate-300">
        <span className="text-pink-400">const</span> answer ={" "}
        <span className="text-yellow-200">42</span>;
      </span>
    </div>
    <div>
      <span className="mr-3 text-slate-500">3</span>
      <span className="pl-4 text-pink-400">return</span> answer;
    </div>
    <div>
      <span className="mr-3 text-slate-500">4</span>
      {"}"}
    </div>
  </div>
);

const ThemePreview = ({ item, variant }) => {
  const Theme = getThemeComponent(item.id);
  const isModal = variant === "modal";

  return (
    <div
      className={[
        "overflow-hidden rounded-2xl",
        isModal ? "h-72" : "aspect-[3/2]",
      ].join(" ")}
    >
      {Theme ? (
        // 단계 2 registry는 모듈 상단에 정의된 안정 컴포넌트를 id로 동적 디스패치
        // — 렌더 중 컴포넌트 생성이 아니므로 규칙 오탐.
        // eslint-disable-next-line react-hooks/static-components
        <Theme>{isModal ? <FakeEditor /> : <div className="h-full" />}</Theme>
      ) : (
        // "기본 배경"(테마 미적용) — 플레인 에디터 배경 표현
        <div className="h-full w-full bg-slate-900">
          {isModal && <FakeEditor />}
        </div>
      )}
    </div>
  );
};

// ── 타이핑 효과: 어두운 배경 + 자동 반복 발동 ────────────────
const TypingEffectPreview = ({ item, variant }) => {
  const Effect = getTypingEffectComponent(item.id);
  const isModal = variant === "modal";
  const [counter, setCounter] = useState(0);
  const [demoCursor, setDemoCursor] = useState(0);

  // 효과를 데모 커서(▌)가 가리키는 글자 위치로 따라가게 한다(모달).
  // 카드 변형은 타이핑 텍스트/커서가 없어 기존처럼 중앙 고정.
  const containerRef = useRef(null);
  const caretRef = useRef(null);
  const [fx, setFx] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const intervalMs = isModal ? 250 : 1000;
    const timer = setInterval(() => {
      setCounter((n) => n + 1);
      if (isModal) {
        setDemoCursor((c) => (c >= DEMO_TEXT.length ? 0 : c + 1));
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isModal]);

  // 트리거(틱 → demoCursor 변경)마다 1회만 측정. 매 프레임 호출 아님.
  // useLayoutEffect: 새 커서 렌더 직후·페인트 전 측정해 효과 위치 지연 없음.
  useLayoutEffect(() => {
    if (!isModal) return;
    const c = containerRef.current;
    const k = caretRef.current;
    if (!c || !k) return;
    const cc = c.getBoundingClientRect();
    const kr = k.getBoundingClientRect();
    setFx({
      x: kr.left - cc.left + kr.width / 2,
      y: kr.top - cc.top + kr.height / 2,
    });
  }, [demoCursor, isModal]);

  return (
    <div
      ref={containerRef}
      className={[
        "relative flex items-center justify-center overflow-hidden rounded-2xl bg-[#1F2937]",
        isModal ? "h-72" : "aspect-[3/2]",
      ].join(" ")}
    >
      {isModal ? (
        <span className="font-mono text-base text-emerald-300">
          {DEMO_TEXT.slice(0, demoCursor)}
          <span ref={caretRef} className="animate-pulse">
            ▌
          </span>
        </span>
      ) : (
        <span className="font-mono text-xs text-slate-500">auto preview…</span>
      )}

      {Effect &&
        (isModal ? (
          <div
            className="absolute"
            style={{
              left: fx.x,
              top: fx.y,
              transform: "translate(-50%, -50%)",
            }}
          >
            {/* registry 동적 디스패치(단계 2). key 변경 시 재마운트가 의도된 동작 */}
            {/* eslint-disable-next-line react-hooks/static-components */}
            <Effect
              key={counter}
              triggerId={counter}
              position={{ x: 0, y: 0 }}
              char={DEMO_TEXT[demoCursor - 1]}
            />
          </div>
        ) : (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            {/* registry 동적 디스패치(단계 2). key 변경 시 재마운트가 의도된 동작 */}
            {/* eslint-disable-next-line react-hooks/static-components */}
            <Effect key={counter} triggerId={counter} />
          </div>
        ))}
    </div>
  );
};

// ── 프로필 아이콘: 가운데 정렬 ───────────────────────────────
const ProfileIconPreview = ({ item, variant }) => {
  const Icon = getProfileIconComponent(item.id);
  const isModal = variant === "modal";
  const auth = useAuth();
  // "기본 이니셜"처럼 registry 에 없는 아이콘은 닉네임 이니셜로 폴백.
  const nickname =
    auth?.user?.nickname || auth?.user?.username || "사용자";
  const px = isModal ? 180 : 100;

  return (
    <div
      className={[
        "flex items-center justify-center overflow-hidden rounded-2xl bg-slate-50",
        isModal ? "h-72" : "aspect-[3/2]",
      ].join(" ")}
    >
      {/* registry 동적 디스패치(단계 2) — 모듈 상단 정의 안정 컴포넌트 */}
      {/* eslint-disable-next-line react-hooks/static-components */}
      {Icon && <Icon size={px} />}
      {/* "기본 이니셜"처럼 registry 에 없는 아이콘은 닉네임 이니셜로 폴백 */}
      {!Icon && (
        <DefaultInitialIcon
          name={nickname}
          size={px}
          className="rounded-2xl"
        />
      )}
    </div>
  );
};

// ── 폰트: 어두운 배경 + 코드 스니펫 ──────────────────────────
const FontPreview = ({ item, variant }) => {
  const fontClass = getFontClassName(item.id) || "";
  const isModal = variant === "modal";

  if (isModal) {
    return (
      <div
        className={[
          "h-72 overflow-auto rounded-2xl bg-[#1a1b26] p-6 text-sm leading-7",
          fontClass,
        ].join(" ")}
      >
        <div className="text-slate-500">#include &lt;stdio.h&gt;</div>
        <div>&nbsp;</div>
        <div>
          <span className="text-pink-400">int</span>{" "}
          <span className="text-cyan-300">main</span>(
          <span className="text-pink-400">void</span>) {"{"}
        </div>
        <div className="pl-4 text-slate-200">
          printf(<span className="text-yellow-200">
            &quot;Hello, CodeDash\n&quot;
          </span>);
        </div>
        <div className="pl-4">
          <span className="text-pink-400">return</span>{" "}
          <span className="text-orange-300">0</span>;
        </div>
        <div className="text-slate-200">{"}"}</div>
      </div>
    );
  }

  return (
    <div
      className={[
        "flex aspect-[3/2] flex-col justify-center rounded-2xl bg-[#1a1b26] p-4 text-sm",
        fontClass,
      ].join(" ")}
    >
      <div className="text-pink-400">
        int <span className="text-cyan-300">main</span>() {`{`}
      </div>
      <div className="pl-4 text-yellow-200">&quot;Hello&quot;</div>
      <div className="text-pink-400">{`}`}</div>
    </div>
  );
};

// ── 사운드: 변형별 실제 미리듣기 재생 ────────────────────────
const SoundPreview = ({ item, variant }) => {
  const isModal = variant === "modal";
  // 팩별 실제 변형(soundManager 단일 소스). duck/rain 은 3개라 var3 버튼 없음.
  const variants = getSoundVariants(item.id);

  // 클릭한 변형을 실제로 재생(soundManager). item.id = "sound_duck_steps".
  const play = (which) => {
    soundManager.play(item.id, which);
  };

  if (isModal) {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 p-6">
        <p className="text-sm font-bold text-white/80">변형 미리듣기</p>
        <div className="grid grid-cols-2 gap-3">
          {variants.map((which) => (
            <button
              key={which}
              type="button"
              onClick={() => play(which)}
              className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/20 px-5 py-3 font-bold text-white backdrop-blur-md transition hover:bg-white/30"
            >
              <PlayIcon className="h-5 w-5" />
              {which}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex aspect-[3/2] items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600">
      <button
        type="button"
        onClick={() => play("main")}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-md transition hover:bg-white/30"
        aria-label="미리듣기"
      >
        <PlayIcon className="h-7 w-7" />
      </button>
    </div>
  );
};

/**
 * 카테고리별 미리보기.
 * @param {{ item: import("../../data/cosmeticsCatalog.js").CosmeticItem, variant?: "card" | "modal" }} props
 */
const ItemPreview = ({ item, variant = "card" }) => {
  switch (item.category) {
    case "theme":
      return <ThemePreview item={item} variant={variant} />;
    case "typing_effect":
      return <TypingEffectPreview item={item} variant={variant} />;
    case "profile_icon":
      return <ProfileIconPreview item={item} variant={variant} />;
    case "font":
      return <FontPreview item={item} variant={variant} />;
    case "sound":
      return <SoundPreview item={item} variant={variant} />;
    default:
      return null;
  }
};

export default ItemPreview;
