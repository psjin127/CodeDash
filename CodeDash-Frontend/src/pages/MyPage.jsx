import React, { useEffect, useState } from "react";
import { getMyProfile } from "../api/userApi";

export default function MyPage() {
      const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getMyProfile();
        setUser(data);
      } catch (error) {
        console.error("내 정보 불러오기 실패:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) {
    return <div className="p-10">내 정보를 불러오는 중...</div>;
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] flex font-sans">
      
      {/* 사이드바 */}
      <aside className="hidden md:flex w-[260px] bg-[#f8fafc] flex-col px-6 py-8 fixed h-screen border-r border-slate-200">
        
        <div className="flex items-center gap-3 mb-14">
          <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
            C
          </div>

          <h1 className="text-xl font-extrabold">
            Coding Atelier
          </h1>
        </div>

        <div className="text-xs text-slate-400 font-bold mb-4 uppercase tracking-widest">
          메인 메뉴
        </div>

        <nav className="space-y-3">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:bg-white hover:shadow">
            📄 퀘스트 허브
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:bg-white hover:shadow">
            🛍 포인트 상점
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:bg-white hover:shadow">
            📦 인벤토리
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white text-blue-600 font-bold shadow">
            👤 프로필
          </button>
        </nav>

        <div className="mt-auto">
          <div className="bg-blue-100 rounded-3xl p-5">
            <div className="text-blue-700 font-bold text-sm mb-3">
              {user?.nickname || user?.username || "사용자"}
            </div>

            <div className="h-2 bg-blue-200 rounded-full overflow-hidden">
              <div className="h-full w-[85%] bg-blue-600"></div>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              {user?.points ? `${user.points} 포인트 보유` : "0 포인트 보유"}
            </p>
          </div>
        </div>
      </aside>

      {/* 메인 */}
      <main className="flex-1 md:ml-[260px] p-6 md:p-10">

        {/* 상단 */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-extrabold">
            내 통계
          </h2>

          <div className="w-11 h-11 rounded-full bg-blue-500"></div>
        </div>

        {/* 프로필 */}
        <section className="grid lg:grid-cols-12 gap-6 mb-8">

          <div className="lg:col-span-8 bg-white rounded-3xl p-8 shadow-sm">
            
            <div className="flex flex-col md:flex-row gap-8">
              
              <div className="relative">
                <div className="w-40 h-40 rounded-[2rem] bg-gradient-to-br from-blue-400 to-indigo-600"></div>

                <div className="absolute -bottom-3 -right-3 bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-bold">
                  {user?.points ? `${user.points} P` : "0 P"}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  <h1 className="text-5xl font-black">
                    {user?.nickname || user?.username || "사용자"}
                  </h1>

                  <span className="bg-blue-600 text-white text-xs px-3 py-1 rounded-lg font-bold">
                    {user?.tier || "기본 티어"}
                  </span>
                </div>

                <p className="text-slate-600 leading-7 max-w-xl">
                  ? `${user.school_name} 소속으로 CodeDash에서 코딩 타자 연습을 진행하고 있습니다.`
                  : "CodeDash에서 코딩 타자 연습을 진행하고 있습니다."
                </p>

                <div className="flex gap-8 mt-6 flex-wrap">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">
                      가입일
                    </p>

                    <p className="font-bold text-lg">
                      {user?.created_at?.slice(0, 10) || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">
                      업적
                    </p>

                    <p className="font-bold text-lg">
                      {user?.tier || "기본"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">
                      포인트
                    </p>

                    <p className="font-bold text-lg">
                      {user?.points ?? 0}
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* 우측 카드 */}
          <div className="lg:col-span-4 bg-slate-100 rounded-3xl p-8 shadow-sm">
            
            <p className="text-sm font-bold text-blue-600 tracking-widest mb-4">
              누적 연습 시간
            </p>

            <div className="flex items-end gap-2 mb-6">
              <h2 className="text-6xl font-black">
                3.2%
              </h2>

              <span className="text-xl text-slate-500 font-bold mb-2">
                상위
              </span>
            </div>

            <div className="flex gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-xs font-bold">
                JS
              </div>

              <div className="w-8 h-8 rounded-full bg-yellow-200 flex items-center justify-center text-xs font-bold">
                PY
              </div>

              <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center text-xs font-bold">
                TS
              </div>
            </div>

            <p className="text-sm text-slate-500">
              지난달 대비 +12%
            </p>
          </div>

        </section>

        {/* 카드 */}
        <section className="grid lg:grid-cols-4 gap-6 mb-8">

          {/* 그래프 */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm">

            <div className="flex justify-between mb-8">
              <div>
                <h3 className="text-2xl font-extrabold">
                  퍼포먼스 트렌드
                </h3>

                <p className="text-sm text-slate-400">
                  정확도 vs 타이핑 속도
                </p>
              </div>
            </div>

            <div className="h-52 flex items-end gap-2">
              
              {[40,55,50,65,70,80,90].map((v, i) => (
                <div
                  key={i}
                  className="flex-1 bg-slate-100 rounded-t-xl overflow-hidden flex flex-col justify-end"
                >
                  <div
                    className="bg-blue-200"
                    style={{ height: `${v}%` }}
                  ></div>

                  <div
                    className="bg-blue-600"
                    style={{ height: `${v/3}%` }}
                  ></div>
                </div>
              ))}

            </div>

          </div>

          {/* 도넛 */}
          <div className="bg-white rounded-3xl p-8 shadow-sm">

            <h3 className="text-2xl font-extrabold mb-8">
              사용 언어
            </h3>

            <div className="w-40 h-40 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 mx-auto mb-6 flex items-center justify-center">
              
              <div className="w-28 h-28 bg-white rounded-full flex flex-col items-center justify-center">
                <span className="text-3xl font-black">
                  3
                </span>

                <span className="text-xs text-slate-400 font-bold">
                  집중 분야
                </span>
              </div>

            </div>

            <div className="space-y-3 text-sm font-bold">
              
              <div className="flex justify-between">
                <span>타입스크립트</span>
                <span className="text-slate-400">45%</span>
              </div>

              <div className="flex justify-between">
                <span>자바스크립트</span>
                <span className="text-slate-400">30%</span>
              </div>

              <div className="flex justify-between">
                <span>러스트</span>
                <span className="text-slate-400">25%</span>
              </div>

            </div>

          </div>

          {/* 속도 카드 */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl p-8 text-white flex flex-col justify-between shadow-xl">

            <div className="text-4xl">
              ⚡
            </div>

            <div>
              <p className="text-sm uppercase tracking-widest text-blue-100 mb-2">
                최고 타이핑 속도
              </p>

              <h2 className="text-6xl font-black">
                112
                <span className="text-2xl ml-2">
                  WPM
                </span>
              </h2>
            </div>

            <button className="bg-white/20 hover:bg-white/30 rounded-2xl py-3 font-bold mt-8 transition">
              마일스톤 보기
            </button>

          </div>

        </section>

        {/* 최근 세션 */}
        <section>

          <div className="flex justify-between items-center mb-5">
            <h3 className="text-3xl font-black">
              최근 세션
            </h3>

            <button className="text-blue-600 font-bold">
              전체 기록 보기
            </button>
          </div>

          <div className="bg-white rounded-3xl overflow-hidden shadow-sm">

            <table className="w-full">

              <thead className="bg-slate-50 text-slate-400 text-sm">
                <tr>
                  <th className="text-left px-6 py-4">날짜</th>
                  <th className="text-left px-6 py-4">언어</th>
                  <th className="text-left px-6 py-4">속도</th>
                  <th className="text-left px-6 py-4">정확도</th>
                  <th className="text-right px-6 py-4">XP</th>
                </tr>
              </thead>

              <tbody>

                {[
                  ["TS","타입스크립트 코어","88","+450 XP"],
                  ["PY","파이썬 알고리즘","72","+320 XP"],
                  ["RS","러스트 메모리 안전성","64","+280 XP"],
                ].map((item, i) => (
                  <tr
                    key={i}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="px-6 py-5">
                      Oct 24, 2023
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        
                        <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-xs font-black">
                          {item[0]}
                        </div>

                        <span className="font-bold">
                          {item[1]}
                        </span>

                      </div>
                    </td>

                    <td className="px-6 py-5 font-black">
                      {item[2]} WPM
                    </td>

                    <td className="px-6 py-5">
                      98.2%
                    </td>

                    <td className="px-6 py-5 text-right text-blue-600 font-black">
                      {item[3]}
                    </td>
                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        </section>

      </main>
    </div>
  );
}