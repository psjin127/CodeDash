import { useState } from "react";
import Header from "../components/common/Header";

export default function PointShopPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <style>{`
::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #f1f5f9;
    }
    ::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;
    }

.hero-gradient {
      background: linear-gradient(90deg, #1d4ed8 0%, #1e3a8a 100%);
      position: relative;
      overflow: hidden;
    }
    .hero-pattern {
      position: absolute;
      right: 0;
      top: 0;
      width: 40%;
      height: 100%;
      opacity: 0.3;
      background-image: radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0);
      background-size: 20px 20px;
    }
    /* Simple circuit-like overlay effect */
    .hero-circuit {
      position: absolute;
      right: 0;
      top: 0;
      width: 50%;
      height: 100%;
      background: url('https://www.transparenttextures.com/patterns/carbon-fibre.png');
      opacity: 0.1;
    }
      `}</style>
      <Header />

<main className="min-h-screen bg-slate-50">

<div className="mx-auto max-w-7xl px-6 py-8">

<section className="hero-gradient rounded-[2rem] p-12 text-white mb-10 shadow-2xl shadow-blue-200">
<div className="hero-pattern"></div>
<div className="hero-circuit"></div>
<div className="relative z-10 max-w-lg">
<h2 className="text-5xl font-black mb-4">포인트 상점</h2>
<p className="text-blue-100 text-lg font-medium mb-8">포인트로 코딩 환경을 예술적으로 진화시키세요.</p>
<button className="flex items-center space-x-3 bg-white/20 hover:bg-white/30 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/30 transition-all group">
<div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-white shadow-lg">
<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
</div>

</button>
</div>
</section>

<section className="mb-12">
<div className="flex flex-wrap items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
{[
  { key: "all", label: "전체" },
  { key: "editor", label: "에디터 테마" },
  { key: "effect", label: "타이핑 효과" },
  { key: "profile", label: "프로필 아이콘" },
  { key: "font", label: "코딩 폰트" },
  { key: "sound", label: "타이핑 소리" },
].map((category) => (
  <button
    key={category.key}
    type="button"
    onClick={() => setActiveCategory(category.key)}
    className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-colors ${
      activeCategory === category.key
        ? "bg-blue-600 text-white shadow-sm"
        : "text-slate-500 hover:text-slate-800"
    }`}
  >
    {category.label}
  </button>
))}
</div>
</section>

{(activeCategory === "all" || activeCategory === "editor") && (
<section className="mb-16">
<div className="flex items-center justify-between mb-6">
<h3 className="text-xl font-bold text-slate-900 flex items-center">
<svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            에디터 테마
          </h3>
<button type="button" onClick={() => setActiveCategory("all")} className="text-sm font-bold text-blue-600">모두 보기</button>
</div>
<div className="grid grid-cols-3 gap-8">

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm hover:shadow-xl transition-all duration-300">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-slate-50">
<img alt="Solarized Light" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB7_n8XMVYZeSiRMHaisjg8BprOLn3Hj69UQFh0ZhfH8UAox2kolCSEbiNlaNnTlABTwsp5JbcOH99FpDW5T3PQhmmKi9YlOLnrrwzwuX7TEroOl9-3-lMRYX7000kHdhgx93hzWmo_RxYGmw_SUr3GC9hr0k-OSpuDDfTqXw99t02tWodP29xByosaMcV6nXx9uExBLU0Y2HC05fcZf8Qqg7r5cgyfotGHq90bxZIsngTTSCnRJkCYKusz5-JcqVDcDCqZWixYd3aV"/>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Solarized Light</h4>
<p className="text-xs text-slate-400 mb-6">눈의 피로를 최소화하는 정밀한 컬러 팔레트</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1">
<svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017.007 3H4.42l-.447-1.789A1 1 0 003 1z"></path></svg>
<span>4,500 LP</span>
</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm hover:shadow-xl transition-all duration-300">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-slate-50">
<img alt="Monokai Vivid" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDAI71VrMlOeSPeSVm5f8C2Js9Nce4ezlGZKO5gSMVmil1wEEN1zG0erIJ9PVna_wphsuTvIAefI8lB0LabDTk4x7yY4gVyUtgzy7nFm_pnqPIv5CvKXT7BAl5d1MQU3Q9O01ZZXtU5gmBWSRR8jGp4uvpTBUkaXX-J04I21_PVTaFQP2QAhIkM1KxmJ_KyYvpLbTYif2GSpf0TjtTO5EtkrlJqu2bYUiPbsuj4M48SWYdB-7ItzhK3IHRVXTAQsqhr2Ai79owVXeSl"/>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Monokai Vivid</h4>
<p className="text-xs text-slate-400 mb-6">전통의 모노카이에 선명함을 더한 프리미엄 테마</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1">
<svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" fillRule="evenodd"></path></svg>
<span>소유함</span>
</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm hover:shadow-xl transition-all duration-300">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-slate-50">
<img alt="Matrix Dark" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuANnf9SU_dD1urqTS11FmADRGIX9YJ6N5eFVeTb8Z3wr2wsdcBNKkb7t6jbe2qlVMCRY6SDsyb7XcZV36m1R2ZioVIs7fTssj0n0D2becxyzCZS65QLRqOLQxPVHgLiJO6ZeoJoZPVG8E5fEFj4PbmV3T19Tm6I--9FH5fawesR1Ms0a8umQYfNnB0Cs6f8EJRcSElw_3wJP9uEcPK_WllXvMemIPqR0watg_IR5MAENBNV_rmzkLcHsXeV9LfuqCO2CniMb3fMbF54"/>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Matrix Dark</h4>
<p className="text-xs text-slate-400 mb-6">검정 배경에 형광 초록빛이 감도는 해커 감성 테마</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1">
<svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017.007 3H4.42l-.447-1.789A1 1 0 003 1z"></path></svg>
<span>5,800 LP</span>
</button>
</div>
</div>
</div>
</section>
)}

{(activeCategory === "all" || activeCategory === "effect") && (
<section className="mb-16">
<div className="mb-6">
<h3 className="text-xl font-bold text-slate-900 flex items-center">
<svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path><path d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            타이핑 효과
          </h3>
</div>
<div className="grid grid-cols-3 gap-8">

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-black flex items-center justify-center relative">
<img alt="Matrix Rain" className="w-full h-full object-cover opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAbFp0JYeId_kjtmzRM9SOV0lqE5Il8YhAKarEuUi9Qff2T9Oaz_3z1Qn2S9M4taWJRjMTdi5B0Tp32eOJtilKPXgM__u_v-eY3jE--Jy2qI6BSxSyHnFbiYzSZ6OkAAwW504NcQReEYf11THy8jesKHUgYRzuKFoaI8DKd52Tyn1mnlCyeT3vBjYUEz61urlCDH4UeaoaMk1Gc8SpquygjyRXq3po97eDubbKJSRLu9ReUbak1yYVcE2B2JnKPKPKiERZxlrkFANvs"/>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Matrix Rain</h4>
<p className="text-xs text-slate-400 mb-6">코딩하는 동안 매트릭스 디지털 비가 쏟아집니다.</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">12,000 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-slate-900 flex items-center justify-center">
<span className="text-white font-black text-xl italic tracking-tighter">Combo! Particle</span>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Particle Explosion</h4>
<p className="text-xs text-slate-400 mb-6">타건할 때마다 화려한 입자 파티클이 폭발합니다.</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">15,500 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-slate-900 flex items-center justify-center">
<span className="text-blue-400 font-mono text-sm">ghost_typing...</span>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Neon Ghost</h4>
<p className="text-xs text-slate-400 mb-6">입력한 코드가 푸른 잔상을 남기며 서서히 사라집니다.</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">9,800 LP</button>
</div>
</div>
</div>
</section>
)}

{(activeCategory === "all" || activeCategory === "profile") && (
<section className="mb-16">
<div className="mb-6">
<h3 className="text-xl font-bold text-slate-900 flex items-center">
<svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            프로필 아이콘
          </h3>
</div>
<div className="grid grid-cols-3 gap-8">

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[1/1] bg-slate-100 flex items-center justify-center">
<div className="relative w-32 h-32 rounded-3xl border-4 border-blue-400 flex items-center justify-center shadow-[0_0_20px_rgba(96,165,250,0.5)]">
<img alt="Neon Pulse Icon" className="w-24 h-24 rounded-2xl" src="https://lh3.googleusercontent.com/aida-public/AB6AXuATP_AvWIwmo41kY6EdVTqarN0YChkbBZwv3XbRjvOYQUCcY0mN_GzavsxFZhBIm8lr5qe4AU8iTS5d3u9QfdXF1dky11aV7HdEtZiinLkijJzTL1nkAX0Gbbcal9c_hGJigZczSakfNW2xp2Bt6brKO6bIyMXnBJeJJv_fThF6J7aVG1vLzarNY96bUJr39vzDWo_hCBbOyVythshbEpiSLH2oECjgilwCpMmzqQxn0S_vTq3JL_KGfeWd1KiLqg_t2PDHHVIsto7g"/>
</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Neon Pulse</h4>
<p className="text-xs text-slate-400 mb-6">심장박동처럼 맥동하는 네온 블루 테두리</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">8,000 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[1/1] bg-[#0A0F1E] flex items-center justify-center">
<div className="w-32 h-32 border border-blue-900/50 rounded-full flex items-center justify-center relative">
<div className="w-24 h-24 border border-blue-500/30 rounded-lg transform rotate-45 flex items-center justify-center">
<svg className="w-8 h-8 text-blue-500 transform -rotate-45" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" fillRule="evenodd"></path></svg>
</div>
</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Cyber Frame</h4>
<p className="text-xs text-slate-400 mb-6">회전하는 다각형 구조의 사이버네틱 프레임</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">7,500 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[1/1] bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center relative">
<span className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-[8px] font-bold text-white px-2 py-0.5 rounded-full border border-white/20">PREMIUM</span>
<div className="w-20 h-24 bg-white/20 rounded-lg flex items-center justify-center border-2 border-white/40">
<svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Artisan Badge</h4>
<p className="text-xs text-slate-400 mb-6">최상위 개발자를 위한 명예로운 아티잔 휘장</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">10,000 LP</button>
</div>
</div>
</div>
</section>
)}

{(activeCategory === "all" || activeCategory === "font") && (
<section className="mb-16">
<div className="mb-6">
<h3 className="text-xl font-bold text-slate-900 flex items-center">
<svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            코딩 폰트
          </h3>
</div>
<div className="grid grid-cols-3 gap-8">

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-[#1a1b26] p-4 font-mono text-xs flex flex-col justify-center">
<div className="text-indigo-400">{"const "}<span className="text-pink-400">fn</span>{" = () => {"}</div>
<div className="pl-4 text-white">return <span className="text-yellow-200">"Fira Code"</span>;</div>
<div className="text-indigo-400">{"}"}</div>
<div className="mt-4 text-[8px] text-slate-500 text-center">Supports &lt;= &gt;= !== !=</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Fira Code</h4>
<p className="text-xs text-slate-400 mb-6">가독성이 뛰어난 리게이처 지원 폰트</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">3,500 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-white border border-slate-100 p-4 font-mono text-xs flex flex-col items-center justify-center">
<div className="text-blue-600 text-lg mb-1">{"class Artisan {"}</div>
<div className="text-slate-800 text-lg mb-1">JetBrains();</div>
<div className="text-blue-600 text-lg">{"}"}</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">JetBrains Mono</h4>
<p className="text-xs text-slate-400 mb-6">개발자를 위해 설계된 더 큰 소문자 높이</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">4,000 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[3/2] bg-slate-900 p-4 font-mono text-sm flex flex-col justify-center">
<div className="text-emerald-400">// Cascadia Code</div>
<div className="text-white italic">await app.start();</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Cascadia Code</h4>
<p className="text-xs text-slate-400 mb-6">마이크로소프트가 제공하는 현대적인 코딩 폰트</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">미리보기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">3,200 LP</button>
</div>
</div>
</div>
</section>
)}

{(activeCategory === "all" || activeCategory === "sound") && (
<section className="mb-16 pb-12">
<div className="mb-6">
<h3 className="text-xl font-bold text-slate-900 flex items-center">
<svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            타이핑 소리
          </h3>
</div>
<div className="grid grid-cols-3 gap-8">

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[2/1] bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center relative">
<button className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" fillRule="evenodd"></path></svg>
</button>
<div className="absolute bottom-3 left-3 text-[8px] font-bold text-white/60 uppercase">WAV / HIGH DEF</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Mechanical Blue</h4>
<p className="text-xs text-slate-400 mb-6">청축 기계식 키보드의 경쾌하고 묵직한 타건음</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">청취하기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">2,500 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[2/1] bg-gradient-to-br from-orange-600 to-amber-700 flex items-center justify-center relative">
<button className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" fillRule="evenodd"></path></svg>
</button>
<div className="absolute bottom-3 left-3 text-[8px] font-bold text-white/60 uppercase">RETRO / ANALOG</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Retro Typewriter</h4>
<p className="text-xs text-slate-400 mb-6">고전 타자기의 아날로그 감성이 가득한 소리</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">청취하기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">2,800 LP</button>
</div>
</div>

<div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm">
<div className="rounded-2xl overflow-hidden mb-5 aspect-[2/1] bg-slate-800 flex items-center justify-center relative">
<button className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" fillRule="evenodd"></path></svg>
</button>
<div className="absolute bottom-3 left-3 text-[8px] font-bold text-white/40 uppercase">LOW NOISE / SMOOTH</div>
</div>
<h4 className="text-lg font-bold text-slate-900 mb-1">Silent Membrane</h4>
<p className="text-xs text-slate-400 mb-6">밤샘 코딩에도 부담 없는 부드러운 저소음 백</p>
<div className="flex space-x-2">
<button className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl">청취하기</button>
<button className="flex-[1.5] py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl">2,200 LP</button>
</div>
</div>
</div>
</section>
)}
</div>

</main>
    </div>
  );
}