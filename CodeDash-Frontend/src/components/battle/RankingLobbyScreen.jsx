// CodeDash Battle - 랭킹 모드 로비 화면
// 원본: codedash_battle_demo_7.html (708~738줄)
// 게임 규칙 안내 + 언어 선택 후 도전 시작

import { useState } from "react";
import RankingsModal from "./RankingsModal";

const LANGUAGES = [
  { key: "C",      icon: "🔵", name: "C 언어", sub: "시스템 / 입문" },
  { key: "Python", icon: "🐍", name: "Python", sub: "추천" },
  { key: "Java",   icon: "☕", name: "Java",   sub: "객체지향" },
];

const RULES = [
  { icon: "⚔️", text: "봇을 쓰러뜨리면 더 강한 봇 등장 (WPM +3, 정확도 +1%)" },
  { icon: "💔", text: "HP는 봇 사이에 회복되지 않습니다 (이전 전투 상처 누적)" },
  { icon: "🏁", text: "당신이 죽거나 코드를 다 친 시점에 게임 종료" },
  { icon: "📊", text: "처치한 봇 수, 최고 콤보, 최고 WPM, 총 타자수 기록" },
];

const RankingLobbyScreen = ({ onBack, onStart }) => {
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [showRankings, setShowRankings] = useState(false);

  const canStart = selectedLanguage !== null;
  const canPreview = selectedLanguage !== null;

  return (
    <div className="min-h-screen bg-slate-50 px-6 pb-12 pt-28 text-slate-900">
      <div className="mx-auto max-w-[600px] text-center">
        {/* 뒤로가기는 사이트 헤더 메뉴로 일원화 — 페이지 내 별도 버튼 제거 */}

        {/* 제목 */}
        <h1 className="mb-2 text-4xl font-extrabold text-amber-500 md:text-5xl">
          🏆 랭킹 모드
        </h1>
        <p className="mb-8 text-sm text-slate-600">
          끝없이 강해지는 봇과의 무한 대결
        </p>

        {/* 규칙 박스 */}
        <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 text-left">
          {RULES.map(({ icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 py-1.5 text-[13px] leading-relaxed text-slate-700"
            >
              <span className="min-w-[28px] text-center text-xl">{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>

        {/* 언어 선택 */}
        <div className="mb-8 text-left">
          <h2 className="mb-3 text-sm font-semibold tracking-wider text-slate-600">
            💻 언어 선택
          </h2>
          <div className="space-y-2">
            {LANGUAGES.map(({ key, icon, name, sub }) => {
              const isSelected = selectedLanguage === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedLanguage(key)}
                  className={`flex w-full items-center justify-between rounded-2xl bg-white px-5 py-3.5 text-left transition-all ${
                    isSelected
                      ? "border-2 border-blue-600 shadow-md"
                      : "border-2 border-slate-200 hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={isSelected ? "text-blue-600" : "text-slate-400"}
                    >
                      ●
                    </span>
                    <span className="text-xl">{icon}</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {name}
                    </span>
                  </div>
                  <span
                    className={`text-xs ${
                      isSelected
                        ? "font-bold text-blue-600"
                        : "text-slate-500"
                    }`}
                  >
                    {sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 시작 버튼 (amber 메인 CTA) */}
        <button
          type="button"
          onClick={() => onStart(selectedLanguage)}
          disabled={!canStart}
          className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-lg"
        >
          ⚔️ 도전 시작 →
        </button>

        {/* 랭킹 확인 (outline blue 보조 액션) */}
        <button
          type="button"
          onClick={() => setShowRankings(true)}
          disabled={!canPreview}
          className="mt-3 w-full rounded-2xl border-2 border-blue-600 bg-white px-5 py-3 text-sm font-bold text-blue-600 transition-all hover:bg-blue-50 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white disabled:hover:shadow-none"
        >
          🏆 랭킹 확인
        </button>
      </div>

      {/* 등수표 미리보기 모달 — 같은 화면 오버레이 (페이지 이동 X) */}
      <RankingsModal
        isOpen={showRankings}
        onClose={() => setShowRankings(false)}
        language={selectedLanguage}
      />
    </div>
  );
};

export default RankingLobbyScreen;
