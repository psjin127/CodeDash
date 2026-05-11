// CodeDash Battle - 랭킹 결과 화면 (단계 5-2)
// 원본: codedash_battle_demo_7.html (#ranking-result 마크업 894~1006, registerRanking 2829~2910)
// 사람 HP 0 도달 시 표시. 누적 통계 + 닉네임 등록 + localStorage 등수표 TOP 10.
// 단계 5-3에서 백엔드 연동 시 saveRanking → POST 호출로 교체 예정.

import { useEffect, useState } from "react";
import { COLORS } from "./battleColors";
import {
  calculateAccuracy,
  formatBattleDuration,
} from "./battleHelpers";
// 단계 5-3: 등수표 데이터는 백엔드 API로. localStorage는 닉네임 hint 용도만 유지.
import { createRanking, getRankings } from "../../api/battleApi";
import {
  getLastNickname,
  setLastNickname,
} from "../../utils/rankingStorage";

// 닉네임: 한글(가~힣) + 영문 + 숫자, 1~6자 (BATTLE_GAME.md 명시)
const NICKNAME_REGEX = /^[가-힣a-zA-Z0-9]{1,6}$/;

// 5종 stat 카드 — grid 한 셀
const StatCell = ({ label, value, span }) => (
  <div
    className="rounded-lg p-4 text-center"
    style={{
      background: "rgba(255,255,255,0.03)",
      border: `1px solid ${COLORS.border}`,
      gridColumn: span ? `span ${span}` : undefined,
    }}
  >
    <div
      style={{
        color: COLORS.textDim,
        fontSize: 11,
        letterSpacing: "0.08em",
        marginBottom: 6,
      }}
    >
      {label}
    </div>
    <div className="font-bold" style={{ color: COLORS.text, fontSize: 24 }}>
      {value}
    </div>
  </div>
);

const RankingResultScreen = ({
  rankingSession,
  language,
  onRetry,
  onBackToModeSelect,
}) => {
  // 세션 종료 시점에 한 번 계산하고 고정 (re-render마다 흐르지 않게)
  const [totalSec] = useState(() =>
    Math.floor((Date.now() - rankingSession.sessionStart) / 1000),
  );
  const accuracy = calculateAccuracy(
    rankingSession.totalCorrect,
    rankingSession.totalKeystrokes,
  );

  // ===== 닉네임 + 등수표 state =====
  const [nickname, setNickname] = useState(() => getLastNickname());
  const [registered, setRegistered] = useState(false);
  const [rankings, setRankings] = useState([]); // 단계 5-3: 백엔드에서 fetch
  const [submitting, setSubmitting] = useState(false);
  const [registeredId, setRegisteredId] = useState(null); // 본인 행 노란 강조용
  const [error, setError] = useState("");

  const isValid = NICKNAME_REGEX.test(nickname);

  // mount 시 통합 등수표 TOP 10 로드 (language 미지정 → 전체 통합, 5-2 동작과 동일)
  useEffect(() => {
    getRankings()
      .then(setRankings)
      .catch((err) => console.error("등수표 로드 실패:", err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (registered || submitting) return;
    if (!isValid) {
      setError("닉네임은 한글/영문/숫자 1~6자입니다");
      return;
    }
    setSubmitting(true);
    try {
      const entry = {
        nickname,
        language,
        botsKilled: rankingSession.botsKilled,
        peakCombo: rankingSession.peakCombo,
        peakWpm: rankingSession.peakWpm,
        totalKeystrokes: rankingSession.totalKeystrokes,
        accuracy,
        duration: totalSec,
      };
      const created = await createRanking(entry);
      setLastNickname(nickname); // 다음 세션 자동 입력 hint 갱신
      // 등록 후 TOP 10 재조회 → 본인 항목 포함 여부 + 정확한 정렬 반영
      const updated = await getRankings();
      setRankings(updated);
      setRegistered(true);
      setRegisteredId(created.id);
      setError("");
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || "랭킹 등록에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center px-6 py-12"
      style={{ background: COLORS.bg, color: COLORS.text }}
    >
      <div className="w-full" style={{ maxWidth: 720 }}>
        {/* 제목 */}
        <div className="text-center mb-2">
          <h1
            className="font-extrabold"
            style={{
              color: COLORS.accent,
              fontSize: 32,
              textShadow: `0 0 24px ${COLORS.accent}55`,
            }}
          >
            🏆 도전 종료
          </h1>
        </div>

        {/* hero — 처치한 봇 수 */}
        <div className="text-center mb-2">
          <div
            style={{
              color: COLORS.textMuted,
              fontSize: 13,
              letterSpacing: "0.1em",
              marginBottom: 4,
            }}
          >
            처치한 봇
          </div>
          <div
            className="font-extrabold"
            style={{
              color: COLORS.accent,
              fontSize: 80,
              lineHeight: 1,
              textShadow: `0 0 40px ${COLORS.accent}aa`,
            }}
          >
            {rankingSession.botsKilled}
          </div>
        </div>

        {/* 서브타이틀 */}
        <div
          className="text-center mb-6"
          style={{ color: COLORS.textMuted, fontSize: 14 }}
        >
          ⏱ {formatBattleDuration(totalSec)} · 💻 {language}
        </div>

        {/* 5종 stat — 2x3 grid + 시간 span 2 */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCell label="최고 콤보" value={`×${rankingSession.peakCombo}`} />
          <StatCell label="최고 WPM" value={rankingSession.peakWpm} />
          <StatCell label="총 타자수" value={rankingSession.totalKeystrokes} />
          <StatCell label="정확도" value={`${accuracy}%`} />
          <StatCell
            label="플레이 시간"
            value={formatBattleDuration(totalSec)}
            span={2}
          />
        </div>

        {/* 닉네임 등록 */}
        <form
          onSubmit={handleSubmit}
          className="mb-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="mb-3 text-sm font-semibold text-amber-500">
            🏅 등수표에 등록
          </div>
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              value={nickname}
              maxLength={6}
              disabled={registered}
              onChange={(e) => {
                setNickname(e.target.value);
                if (error) setError("");
              }}
              placeholder="닉네임 (1~6자)"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={registered || !isValid || submitting}
              className="rounded-xl bg-amber-500 px-5 text-sm font-bold text-white transition-all hover:bg-amber-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-amber-500"
            >
              {registered ? "등록 완료 ✓" : submitting ? "등록 중..." : "등록"}
            </button>
          </div>
          {error && (
            <div className="mt-2 text-xs text-red-500">{error}</div>
          )}
          {!registered && !error && (
            <div className="mt-2 text-[11px] text-slate-500">
              한글 / 영문 / 숫자 1~6자
            </div>
          )}
        </form>

        {/* 등수표 TOP 10 */}
        <div
          className="rounded-xl p-5 mb-6"
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
          }}
        >
          <div
            className="font-semibold mb-3 flex items-center justify-between flex-wrap gap-2"
            style={{ color: COLORS.accent, fontSize: 14 }}
          >
            <span>📊 통합 등수표 TOP 10</span>
            <span
              style={{
                color: COLORS.textDim,
                fontSize: 11,
                fontWeight: 400,
              }}
            >
              로컬 저장 · 단계 5-3에서 백엔드 마이그레이션 예정
            </span>
          </div>
          {rankings.length === 0 ? (
            <div
              className="text-center py-8"
              style={{ color: COLORS.textDim, fontSize: 13 }}
            >
              아직 등록된 기록이 없습니다.
              <br />
              첫 등록자가 되어보세요!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table
                className="w-full text-sm"
                style={{ color: COLORS.text, borderCollapse: "collapse" }}
              >
                <thead>
                  <tr style={{ color: COLORS.textDim, fontSize: 11 }}>
                    <th className="text-left py-2 pr-2">순위</th>
                    <th className="text-left py-2 px-2">닉네임</th>
                    <th className="text-left py-2 px-2">언어</th>
                    <th className="text-right py-2 px-2">처치</th>
                    <th className="text-right py-2 px-2">콤보</th>
                    <th className="text-right py-2 pl-2">WPM</th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((r, idx) => {
                    const isMe = r.id === registeredId;
                    return (
                      <tr
                        key={r.id}
                        style={{
                          background: isMe
                            ? `${COLORS.accent}22`
                            : "transparent",
                          borderTop: `1px dashed ${COLORS.border}`,
                        }}
                      >
                        <td
                          className="py-2 pr-2"
                          style={{ color: COLORS.accent, fontWeight: 700 }}
                        >
                          {idx + 1}
                        </td>
                        <td
                          className="py-2 px-2"
                          style={{
                            color: isMe ? COLORS.accent : COLORS.text,
                            fontWeight: isMe ? 700 : 500,
                          }}
                        >
                          {r.nickname}
                        </td>
                        <td
                          className="py-2 px-2"
                          style={{ color: COLORS.textMuted, fontSize: 12 }}
                        >
                          {r.language}
                        </td>
                        <td
                          className="py-2 px-2 text-right"
                          style={{ fontWeight: 700 }}
                        >
                          {r.botsKilled}
                        </td>
                        <td
                          className="py-2 px-2 text-right"
                          style={{ color: COLORS.textMuted }}
                        >
                          ×{r.peakCombo}
                        </td>
                        <td
                          className="py-2 pl-2 text-right"
                          style={{ color: COLORS.textMuted }}
                        >
                          {r.peakWpm}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 액션 버튼 */}
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl active:scale-95"
          >
            ⚔️ 다시 도전
          </button>
          <button
            type="button"
            onClick={onBackToModeSelect}
            className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 hover:shadow-md"
          >
            ← 모드 선택으로
          </button>
        </div>
      </div>
    </div>
  );
};

export default RankingResultScreen;
