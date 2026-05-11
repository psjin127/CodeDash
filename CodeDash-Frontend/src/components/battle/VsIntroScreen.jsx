// CodeDash Battle - VS 인트로 + 카운트다운 화면
// 원본: codedash_battle_demo_7.html (743~759줄 마크업, 280~327줄 CSS, 2151~2183줄 로직)
// 시퀀스: VS(1500ms) → "3"(700ms) → "2"(700ms) → "1"(700ms) → "GO!"(700ms) → onComplete
// 총 4300ms 소요. 컴포넌트 unmount 시 setTimeout 자동 정리.
// 원본은 VS 2000ms였으나 템포 개선을 위해 1500ms로 단축.

import { useEffect, useState } from "react";
import { COLORS } from "./battleColors";

const VS_DURATION_MS = 1500;
const COUNT_STEP_MS = 700;
const COUNT_STEPS = ["3", "2", "1", "GO!"];

// phase: 0='vs', 1='count(3)', 2='count(2)', 3='count(1)', 4='count(GO!)'
const TOTAL_PHASES = 1 + COUNT_STEPS.length;

const VsIntroScreen = ({ playerName, botName, onComplete }) => {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const isVs = phaseIndex === 0;
    const duration = isVs ? VS_DURATION_MS : COUNT_STEP_MS;
    const timer = setTimeout(() => {
      if (phaseIndex + 1 < TOTAL_PHASES) {
        setPhaseIndex(phaseIndex + 1);
      } else {
        onComplete();
      }
    }, duration);
    return () => clearTimeout(timer);
  }, [phaseIndex, onComplete]);

  const isVs = phaseIndex === 0;

  return (
    <>
      {/* 컴포넌트 전용 keyframes (Tailwind에 없는 애니메이션) */}
      <style>{`
        @keyframes vsPop {
          from { transform: scale(0); }
          to   { transform: scale(1); }
        }
        @keyframes countPulse {
          0%   { transform: scale(0.5); opacity: 0; }
          50%  { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1);   opacity: 0; }
        }
      `}</style>

      {isVs ? (
        // ===== VS 인트로 =====
        <div
          className="fixed inset-0 flex items-center justify-center"
          style={{
            background: "rgba(0, 0, 0, 0.92)",
            zIndex: 100,
          }}
        >
          <div className="text-center">
            <div
              style={{
                fontSize: "120px",
                fontWeight: 900,
                color: COLORS.accent,
                textShadow: "0 0 30px rgba(251, 191, 36, 0.5)",
                animation: "vsPop 0.5s ease-out",
              }}
            >
              VS
            </div>
            <div className="mt-4" style={{ fontSize: "24px", color: COLORS.text }}>
              <span style={{ color: COLORS.player }}>{playerName}</span>
              <span style={{ margin: "0 16px" }}>vs</span>
              <span style={{ color: COLORS.bot }}>{botName}</span>
            </div>
          </div>
        </div>
      ) : (
        // ===== 카운트다운 ("3" → "2" → "1" → "GO!") =====
        <div
          className="fixed inset-0 flex items-center justify-center pointer-events-none"
          style={{
            background: "rgba(10, 14, 26, 0.7)",
            zIndex: 90,
          }}
        >
          {/* key를 phaseIndex로 → 단계 변경 시 re-mount되어 애니메이션 재실행 */}
          <div
            key={phaseIndex}
            style={{
              fontSize: "200px",
              fontWeight: 900,
              color: COLORS.accent,
              animation: "countPulse 1s",
            }}
          >
            {COUNT_STEPS[phaseIndex - 1]}
          </div>
        </div>
      )}
    </>
  );
};

export default VsIntroScreen;
