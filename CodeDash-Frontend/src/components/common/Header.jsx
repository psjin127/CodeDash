import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Button from "./Button";

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-2xl font-bold text-slate-900">
          CodeDash
        </Link>

        <nav className="flex items-center gap-3">
          <Link to="/practice" className="text-sm font-medium text-slate-700 hover:text-slate-900">
            연습하기
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/mypage" className="text-sm font-medium text-slate-700 hover:text-slate-900">
                {user?.nickname || "마이페이지"}
              </Link>
              <Button onClick={logout} className="bg-rose-500 hover:bg-rose-400">
                로그아웃
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button className="bg-slate-700 hover:bg-slate-600">로그인</Button>
              </Link>
              <Link to="/signup">
                <Button>회원가입</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;