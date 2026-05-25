import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import EquippedProfileIcon from "./EquippedProfileIcon";
import Wordmark from "./Wordmark";

const NAV_ITEMS = [
  {
    label: "메인화면",
    path: "/",
    match: (pathname) => pathname === "/",
  },
  {
    label: "연습 모드",
    path: "/practice",
    match: (pathname) =>
      pathname === "/practice" ||
      pathname.startsWith("/practice/") ||
      pathname.startsWith("/result/"),
  },
  {
    label: "미니게임",
    path: "/battle",
    match: (pathname) => pathname.startsWith("/battle"),
  },
  {
    label: "포인트 상점",
    path: "/shop",
    match: (pathname) => pathname.startsWith("/shop"),
  },
];

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  const userPoint =
    user?.points ??
    user?.point ??
    user?.p ??
    0;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="text-xl font-black tracking-tight"
          >
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(location.pathname);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={[
                    "relative pb-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "text-blue-600"
                      : "text-slate-500 hover:text-slate-900",
                  ].join(" ")}
                >
                  {item.label}

                  {isActive && (
                    <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-blue-600" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <div className="hidden items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-700 sm:flex">
              {Number(userPoint).toLocaleString()}
              <span className="ml-1 text-blue-600">P</span>
            </div>
          )}

          {isAuthenticated ? (
            <>
              <Link
                to="/mypage"
                className="flex items-center gap-2 rounded-full bg-blue-600 py-1 pl-1 pr-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <EquippedProfileIcon
                  name={user?.nickname || user?.username || "?"}
                  size={32}
                  className="rounded-full"
                />
                <span>{user?.nickname || user?.username || "프로필"}</span>
              </Link>

              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                로그인
              </Link>

              <Link
                to="/signup"
                className="rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;