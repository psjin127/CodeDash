// CodeDash 꾸미기 - 사용자 프로필 아이콘 표시 공용 래퍼
// 장착 아이콘이 있으면 그걸, 없으면 이니셜 fallback. 프로필 아이콘을
// 노출하는 모든 곳(마이페이지/헤더 등)에서 이 컴포넌트를 사용한다.

import { useEquippedProfileIcon } from "../../hooks/cosmetics";
import DefaultInitialIcon from "./DefaultInitialIcon";

/**
 * @param {{ name: string, size?: number, className?: string }} props
 */
const EquippedProfileIcon = ({ name, size = 90, className = "" }) => {
  const ProfileIcon = useEquippedProfileIcon();

  if (ProfileIcon) {
    return (
      <div
        className={["overflow-hidden", className].join(" ")}
        style={{ width: size, height: size }}
      >
        {/* registry 동적 디스패치(꾸미기) — 모듈 상단 정의 안정 컴포넌트 */}
        {/* eslint-disable-next-line react-hooks/static-components */}
        <ProfileIcon size={size} />
      </div>
    );
  }

  return (
    <DefaultInitialIcon name={name} size={size} className={className} />
  );
};

export default EquippedProfileIcon;
