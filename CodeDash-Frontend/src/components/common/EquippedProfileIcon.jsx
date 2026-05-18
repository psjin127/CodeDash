// CodeDash 꾸미기 - 사용자 프로필 아이콘 표시 공용 래퍼
// 장착 아이콘이 있으면 그걸, 없으면 이니셜 fallback. 프로필 아이콘을
// 노출하는 모든 곳(마이페이지/헤더 등)에서 이 컴포넌트를 사용한다.

import { useEquippedProfileIcon } from "../../hooks/cosmetics";
import { useCosmetics } from "../../contexts/CosmeticsContext";
import { slugOf } from "../../utils/cosmeticsStorage";
import DefaultInitialIcon from "./DefaultInitialIcon";

// hover 시 콘텐츠가 아이콘 박스를 벗어나야 하는 아이콘.
// (flame_dragon: 큰 불꽃이 솟음 / space_voyager: 우주선이 밖으로 선회)
// 이런 아이콘은 래퍼에서 클립하지 않는다(아이콘 자체가 평상시 클립 담당).
const OVERFLOW_ON_HOVER = new Set(["flame_dragon", "space_voyager"]);

/**
 * @param {{ name: string, size?: number, className?: string }} props
 */
const EquippedProfileIcon = ({ name, size = 90, className = "" }) => {
  const ProfileIcon = useEquippedProfileIcon();
  const { equipped } = useCosmetics();

  if (ProfileIcon) {
    const allowOverflow = OVERFLOW_ON_HOVER.has(slugOf(equipped.profile_icon));

    return (
      <div
        className={[
          allowOverflow ? "overflow-visible" : "overflow-hidden",
          className,
        ].join(" ")}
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
