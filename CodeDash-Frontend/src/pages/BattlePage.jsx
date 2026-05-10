// CodeDash Battle - 메인 페이지 (빈 껍데기)
// 라우트 진입 확인용 최소 구현. 다음 단계에서 화면 상태 관리 추가 예정.
// Header는 의도적으로 사용하지 않음 (게임 풀몰입을 위해)

const BattlePage = () => {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center text-center px-6"
      style={{ background: "#0a0e1a", color: "#e2e8f0" }}
    >
      <h1
        className="text-6xl md:text-7xl font-extrabold mb-4"
        style={{ color: "#fbbf24" }}
      >
        ⚔️ CodeDash Battle
      </h1>
      <p className="text-lg" style={{ color: "#94a3b8" }}>
        곧 만나요! (개발 중)
      </p>
    </div>
  );
};

export default BattlePage;
