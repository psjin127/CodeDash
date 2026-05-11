import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="fixed top-0 z-50 w-full bg-white/80 backdrop-blur-xl shadow-sm">
      <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 md:px-10">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="bg-gradient-to-br from-blue-700 to-indigo-600 bg-clip-text text-xl font-bold text-transparent"
          >
            CodeDash
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <Link
              to="/"
              className="border-b-2 border-blue-600 pb-1 font-bold text-blue-700"
            >
              메인화면
            </Link>
            <Link
              to="/practice"
              className="text-slate-600 transition-colors hover:text-blue-500"
            >
              연습 모드
            </Link>
            <Link
              to="/battle"
              className="text-slate-600 transition-colors hover:text-blue-500"
            >
              미니게임
            </Link>
            <button className="text-slate-600 transition-colors hover:text-blue-500">
              포인트 상점
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100">
            <span className="text-lg">⌕</span>
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/mypage"
                className="rounded-full bg-blue-700 px-5 py-2 font-bold text-white transition-all duration-200 hover:scale-95"
              >
                {user?.nickname || "프로필"}
              </Link>
              <button
                onClick={logout}
                className="rounded-full border border-slate-300 px-5 py-2 font-bold text-slate-700 transition-colors hover:bg-slate-100"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-300 px-5 py-2 font-bold text-slate-700 transition-colors hover:bg-slate-100"
              >
                로그인
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-blue-700 px-5 py-2 font-bold text-white transition-all duration-200 hover:scale-95"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;