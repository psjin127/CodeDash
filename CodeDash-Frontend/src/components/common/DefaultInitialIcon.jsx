// CodeDash 꾸미기 - 프로필 아이콘 미장착 fallback
// 닉네임 첫 글자 + 파랑-인디고 그라데이션 (기존 MyPage 디자인 유지).

/**
 * 프로필 아이콘 미장착 시 보여줄 기본 아이콘.
 * @param {{ name: string, size?: number, className?: string }} props
 */
const DefaultInitialIcon = ({ name, size = 90, className = "" }) => {
  const letter = (name?.slice(0, 1) || "?").toUpperCase();

  return (
    <div
      className={[
        "flex items-center justify-center font-black text-white",
        "bg-gradient-to-br from-blue-400 to-indigo-600",
        className,
      ].join(" ")}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
      }}
    >
      {letter}
    </div>
  );
};

export default DefaultInitialIcon;
