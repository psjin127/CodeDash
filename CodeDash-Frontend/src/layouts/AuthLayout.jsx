import { Link } from "react-router-dom";

const AuthLayout = ({
  title,
  description,
  children,
  footerText,
  footerLinkText,
  footerLinkTo,
}) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 px-6 py-10">
      <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl lg:grid-cols-2">
          <div className="hidden bg-gradient-to-br from-blue-700 to-indigo-600 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div>
              <Link to="/" className="text-2xl font-bold">
                CodeDash
              </Link>

              <p className="mt-6 text-sm uppercase tracking-[0.2em] text-blue-100">
                Coding Typing Studio
              </p>

              <h2 className="mt-6 text-4xl font-extrabold leading-tight">
                코딩이 즐거워지는
                <br />
                타자 연습의 시작
              </h2>

              <p className="mt-6 max-w-md text-base leading-relaxed text-blue-100">
                실시간 타자 분석, AI 해설, 게임형 학습 경험까지.
                프로그래머를 위한 새로운 타자 연습 플랫폼을 경험해보세요.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
              <p className="font-mono text-sm leading-7 text-blue-50">
                {`function startCoding() {\n  const skill = "focus";\n  return practice(skill);\n}`}
              </p>
            </div>
          </div>

          <div className="p-8 md:p-10">
            <div className="mx-auto max-w-md">
              <Link
                to="/"
                className="inline-block bg-gradient-to-br from-blue-700 to-indigo-600 bg-clip-text text-xl font-bold text-transparent lg:hidden"
              >
                CodeDash
              </Link>

              <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                {description}
              </p>

              <div className="mt-8">{children}</div>

              <div className="mt-8 text-sm text-slate-500">
                {footerText}{" "}
                <Link
                  to={footerLinkTo}
                  className="font-semibold text-blue-700 hover:text-indigo-600"
                >
                  {footerLinkText}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;