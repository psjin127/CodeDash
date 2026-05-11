import { Link } from "react-router-dom";
import Header from "../components/common/Header";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <Header />

      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-slate-50 px-6 py-20 md:px-10 md:py-32">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="z-10 lg:col-span-7">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-sm font-bold text-indigo-700">
                <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                The New Standard of Coding Practice
              </span>

              <h1 className="mb-8 text-5xl font-extrabold leading-[1.1] tracking-tight text-slate-900 md:text-7xl">
                코딩이 즐거워지는
                <br />
                <span className="text-blue-700">타자 연습의 미학</span>
              </h1>

              <p className="mb-10 max-w-xl text-xl leading-relaxed text-slate-600">
                단순한 입력을 넘어, 코드의 구조를 이해하고 감각을 익히는 디지털
                아틀리에. AI가 설명해주는 실시간 해설과 함께 프로그래밍 언어의
                리듬을 느껴보세요.
              </p>

              <div className="flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/signup"
                  className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 px-10 py-5 text-center text-lg font-bold text-white shadow-lg transition-transform hover:scale-105"
                >
                  지금 무료로 시작하기
                </Link>

                <Link
                  to="/practice"
                  className="rounded-2xl bg-slate-200 px-10 py-5 text-center text-lg font-bold text-blue-700 transition-colors hover:bg-slate-300"
                >
                  기능 둘러보기
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <div className="relative z-10 rotate-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl transition-transform duration-500 hover:rotate-0">
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-blue-500" />
                </div>

                <div className="font-mono text-sm leading-relaxed text-slate-700">
                  <div className="mb-1">
                    <span className="text-indigo-500">async function</span>{" "}
                    <span className="text-blue-600">masterCode</span>() {"{"}
                  </div>
                  <div className="mb-1 pl-4 text-slate-400">
                    // 코딩의 리듬을 손끝으로 익히세요
                  </div>
                  <div className="mb-1 pl-4">
                    <span className="text-indigo-500">const</span> skills = [
                    <span className="text-emerald-600">'Logic'</span>,{" "}
                    <span className="text-emerald-600">'Speed'</span>];
                  </div>
                  <div className="mb-1 -mx-2 border-l-4 border-indigo-500 bg-indigo-100 px-2 py-1 pl-4">
                    <span className="text-indigo-500">while</span> (practice) {"{"}
                  </div>
                  <div className="mb-1 pl-8">
                    <span className="text-blue-600">await</span> brain.
                    <span className="text-amber-600">evolve</span>(skills);
                  </div>
                  <div className="mb-1 pl-4">{"}"}</div>
                  <div className="mb-1">{"}"}</div>
                </div>
              </div>

              <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />
              <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl" />
            </div>
          </div>
        </section>

        {/* Bento Grid Features */}
        <section className="bg-slate-100 px-6 py-24 md:px-10">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-16 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h2 className="mb-4 text-4xl font-bold tracking-tight">
                  전문가를 위한 도구,
                  <br />
                  입문자를 위한 아틀리에
                </h2>
                <p className="text-lg text-slate-600">
                  단순한 타자 연습기 그 이상입니다. 코딩 실력을 실질적으로
                  향상시키기 위한 최고의 기능들을 담았습니다.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              {/* Feature 1 */}
              <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-10 md:col-span-8">
                <div className="max-w-md">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                    <span className="text-3xl">⌨</span>
                  </div>
                  <h3 className="mb-4 text-2xl font-bold">몰입형 타자 연습</h3>
                  <p className="mb-8 text-slate-600">
                    실제 실무에서 사용되는 핵심 코드 패턴을 연습합니다. 구문
                    강조와 리드미컬한 피드백으로 코딩의 재미를 더합니다.
                  </p>
                </div>

                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAr9VyjBGuowmP7xDrNugPTXo-VakRKUNSvul5dj3qc_EzKXhBjDSPYsW6ZbaUZaKVxROUIL8idkANl5C5E8uPS6_nmKh8OIZ3BmQtzNBeNZGv8OzJiIMgE3V3rnxDh3ZrD5SKSlHKG3LkSGmGwk45mBmkuZUovukCY0ff50ZfB1GoG0A2Nr9SlAmicfV2YQNLRQva1D1FDD4f02hPXSkxPfSusGfPmL__KXonvVko1jHqIvVmOhMkSip2Tu-AyHB52ZlN7a8bahtbg"
                  alt="coding editor preview"
                  className="absolute bottom-0 right-0 w-1/2 translate-x-10 translate-y-10 rounded-tl-2xl shadow-2xl transition-transform duration-700 group-hover:translate-x-0 group-hover:translate-y-0"
                />
              </div>

              {/* Feature 2 */}
              <div className="relative overflow-hidden rounded-3xl bg-blue-600 p-10 text-white md:col-span-4">
                <div className="relative z-10">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                    <span className="text-3xl">🧠</span>
                  </div>
                  <h3 className="mb-4 text-2xl font-bold">AI 실시간 해설</h3>
                  <p className="text-white/80">
                    방금 입력한 코드가 무슨 뜻인지 궁금하신가요? AI가 실시간으로
                    코드의 로직과 활용 사례를 설명해 드립니다.
                  </p>
                </div>
                <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
              </div>

              {/* Feature 3 */}
              <Link
                to="/battle"
                className="block rounded-3xl border border-slate-200 bg-white p-10 transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl md:col-span-5"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                  <span className="text-3xl">🎮</span>
                </div>
                <h3 className="mb-4 text-2xl font-bold">코딩 미니게임</h3>
                <p className="mb-6 text-slate-600">
                  로그 런너, 버그 슬레이어 등 코딩 개념이 접목된 미니게임으로
                  지루함 없이 연습량을 채워보세요.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex h-24 flex-col justify-end rounded-xl bg-slate-100 p-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-indigo-700">
                      Bug Slayer
                    </span>
                  </div>
                  <div className="flex h-24 flex-col justify-end rounded-xl bg-slate-100 p-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
                      Code Runner
                    </span>
                  </div>
                </div>
              </Link>

              {/* Feature 4 */}
              <div className="flex flex-col gap-10 rounded-3xl border border-slate-200 bg-white p-10 md:col-span-7 md:flex-row md:items-center">
                <div className="flex-1">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <span className="text-3xl">📈</span>
                  </div>
                  <h3 className="mb-4 text-2xl font-bold">정교한 분석 레포트</h3>
                  <p className="text-slate-600">
                    오타율, 분당 타수, 언어별 숙련도를 시각화된 대시보드로
                    확인하세요. 성장은 데이터로 증명됩니다.
                  </p>
                </div>

                <div className="w-full flex-1 space-y-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-[85%] bg-blue-700" />
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-[60%] bg-indigo-500" />
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-[92%] bg-amber-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 py-24 md:px-10">
          <div className="relative mx-auto overflow-hidden rounded-[2.5rem] bg-slate-900 p-12 text-center text-white md:max-w-[1440px] md:p-24">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuApbtiTezNJ3h8EjfajZrg189CKQmouCxBXRM1mHs4kl0fKy5bZpv0zr7BlXaKmsBdZn8WYH-FK6I1h6CYh-Se45ply2lYcuSGPkFoGyORn2scwTt_UofFkNreGWJIG8VkS3Ntx4FnjFh02DIXdEBWfMl96EPR2dQm64-L28VS9afru3Q5wayJrrj8DJ6E8jGSn8zEHpgV0nw6Px_tGu3xtDMZDfIj-ftIogMMuT7AK4txHWZI3NYmIsD0u32DScwbjQSpAq9MXQpkm')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />

            <div className="relative z-10">
              <h2 className="mb-8 text-4xl font-extrabold tracking-tight md:text-6xl">
                준비되셨나요?
                <br />
                당신의 첫 번째 코딩 리듬을 찾으세요.
              </h2>

              <p className="mx-auto mb-12 max-w-2xl text-xl text-slate-400">
                지금 바로 CodeDash의 일원이 되어 코딩 타자의 새로운 기준을
                경험해 보세요. 회원가입 없이도 체험 가능합니다.
              </p>

              <div className="flex flex-col justify-center gap-6 sm:flex-row">
                <Link
                  to="/signup"
                  className="rounded-2xl bg-white px-12 py-5 text-xl font-bold text-slate-900 transition-colors hover:bg-blue-50"
                >
                  무료로 시작하기
                </Link>
                <button className="rounded-2xl border border-slate-700 bg-slate-800 px-12 py-5 text-xl font-bold text-white transition-colors hover:bg-slate-700">
                  커뮤니티 구경하기
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-10 py-12 text-sm leading-relaxed md:flex-row">
          <div className="flex flex-col items-center gap-6 md:flex-row">
            <span className="font-bold text-slate-400">CodeDash</span>
            <p className="text-slate-500">© 2024 CodeDash. 모든 권리 보유.</p>
          </div>

          <div className="flex gap-8">
            <button className="text-slate-500 transition-all hover:text-blue-600 hover:underline">
              이용약관
            </button>
            <button className="text-slate-500 transition-all hover:text-blue-600 hover:underline">
              개인정보처리방침
            </button>
            <button className="text-slate-500 transition-all hover:text-blue-600 hover:underline">
              고객센터
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;