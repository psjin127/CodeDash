# CodeDash Frontend 디자인 시스템

> 새 페이지·컴포넌트를 만들거나 기존 코드를 수정하기 전에 반드시 이 문서를 확인하세요. 모든 시각 디자인은 이 가이드를 따릅니다.

## 1. 기술 스택

- **React 19** + **Vite 8** + **React Router 7**
- **Tailwind CSS 3.4** (`theme.extend` 비어있음 — Tailwind 기본 팔레트만 사용)
- **폰트**: Pretendard (한글 위주), 코드는 `font-mono`
- 글로벌 CSS: [src/index.css](src/index.css) — `body` 에 배경 없음, 페이지별로 `bg-slate-50` 직접 지정
- 다크 스크롤바 유틸: `.codedash-scroll` (Pretendard 시스템 외 가독성용)
- 타이핑 잠금 클래스: `body.typing-lock`, `html.typing-lock` (배틀/연습 화면 스크롤 잠금)

## 2. 색상 팔레트

| 용도 | 클래스 | 값 |
|------|--------|----|
| 페이지 배경 | `bg-slate-50` | `#f8fafc` |
| 카드 배경 | `bg-white` | `#ffffff` |
| 보조 배경 | `bg-slate-100` / `bg-slate-200` | `#f1f5f9` / `#e2e8f0` |
| 본문 텍스트 | `text-slate-900` (제목) | `#0f172a` |
| 본문 보조 | `text-slate-600` / `text-slate-500` | `#475569` / `#64748b` |
| 라벨/캡션 | `text-slate-400` | `#94a3b8` |
| 브랜드 메인 | `text-blue-600` / `bg-blue-600` | `#2563eb` |
| 브랜드 짙은 | `text-blue-700` / `bg-blue-700` | `#1d4ed8` |
| 브랜드 옅은 | `bg-blue-50` / `bg-blue-100` | `#eff6ff` / `#dbeafe` |
| CTA 그라데이션 (큰 버튼) | `from-blue-700 to-blue-500` | — |
| CTA 그라데이션 (강조 텍스트) | `from-blue-700 to-indigo-600` | — |
| 보조 액센트 | `indigo-100/600/700`, `amber-100/500/700`, `emerald-600`, `rose-500` | — |
| 보더 | `border-slate-200` | `#e2e8f0` |
| 다크 강조 (CTA 박스) | `bg-slate-900` + `text-white` | `#0f172a` |

> **신규 코드는 위 팔레트만 사용**. 기존 코드에 `bg-[#f6f7fb]` 같은 임의 색이 있어도(예: MyPage), 신규 페이지에는 `bg-slate-50` 로 통일.

## 3. 타이포그래피

| 용도 | 클래스 |
|------|--------|
| 히어로 제목 | `text-5xl md:text-7xl font-extrabold leading-[1.1] tracking-tight` |
| 히어로 강조 단어 | `text-blue-700` 또는 `text-blue-600` |
| 섹션 제목 | `text-3xl ~ text-4xl font-black` 또는 `font-bold tracking-tight` |
| 카드 제목 | `text-2xl font-bold` / `font-black` |
| Step / Section 라벨 | `text-xs font-bold uppercase tracking-[0.2em] text-blue-700` |
| 본문 | `text-base ~ text-lg leading-relaxed text-slate-600` |
| 미세 라벨 (테이블 헤더 등) | `text-xs font-bold uppercase tracking-widest text-slate-400` |

## 4. 라운드 표준

| 요소 | 클래스 |
|------|--------|
| 큰 카드 / 섹션 박스 | `rounded-3xl` |
| CTA 버튼 / 입력 / 작은 카드 | `rounded-2xl` |
| 헤더 버튼 / 칩 / 배지 / 아바타 | `rounded-full` |
| 다크 CTA 박스 (홈 하단) | `rounded-[2.5rem]` |
| 아이콘 박스 (작은) | `rounded-xl` 또는 `rounded-2xl` |

## 5. 레이아웃

- 메인 컨테이너: `mx-auto max-w-7xl px-6` 또는 `max-w-[1440px] px-6 md:px-10` (신규는 `max-w-[1440px]` 권장)
- 헤더 높이: `h-20` sticky + `bg-white/90 backdrop-blur-md` + `border-b border-slate-200`
- 헤더와 본문 간격: 히어로 페이지 `pt-20`, 일반 페이지 `pt-32`, 인라인 콘텐츠 `py-8`
- 마이페이지 사이드바: `w-[260px] fixed` 좌측 + 본문 `md:ml-[260px]`
- 그리드: `grid grid-cols-1 lg:grid-cols-12` 12-col 시스템 (`lg:col-span-8` / `lg:col-span-4` 등)

## 6. 컴포넌트 패턴

### 6.1 카드 (기본)

```jsx
<div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
  …
</div>
```

선택 가능한 카드는 `ring-2 ring-blue-600` 추가.

### 6.2 버튼

| 종류 | 클래스 | 용도 |
|------|--------|------|
| 메인 CTA (라운드 풀) | `rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700` | 헤더 로그인/회원가입 |
| 보조 (라운드 풀) | `rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50` | 헤더 로그아웃 |
| 큰 액션 (그라데이션) | `rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 px-10 py-5 text-lg font-bold text-white shadow-lg hover:scale-105` | 히어로 CTA, 페이지 메인 액션 |
| 다크 강조 | `rounded-2xl bg-white px-12 py-5 text-xl font-bold text-slate-900 hover:bg-blue-50` | 다크 배경 위 |
| 공통 `Button` | [src/components/common/Button.jsx](src/components/common/Button.jsx) | 폼 제출 (그라데이션 + hover scale) |

### 6.3 입력

공통 `Input` 컴포넌트: [src/components/common/Input.jsx](src/components/common/Input.jsx)
- `rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3`
- 포커스 시 `focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100`
- 라벨 위·에러 아래 패턴

### 6.4 배지·칩

| 종류 | 클래스 |
|------|--------|
| 컬러 칩 (Mini Game Mode 등) | `inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700` |
| 카드 우측 상단 라벨 (PRACTICE BATTLE) | `rounded-full bg-slate-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-500` |
| 태그 (실시간 대결 등) | `rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600` |
| 티어 배지 | `rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold text-white` |
| 포인트 배지 | `rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white` |

### 6.5 아이콘 박스 (특징 카드 상단)

`flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700`

색상 변형: `bg-indigo-100/text-indigo-700`, `bg-amber-100/text-amber-700`, `bg-white/20` (다크 배경 위).

## 7. 시그니처 시각 요소 (반복 사용)

### 7.1 회전 코드카드 (히어로 우측)

```jsx
<div className="rotate-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
  <div className="mb-4 flex items-center gap-2">
    <span className="h-3 w-3 rounded-full bg-red-400" />
    <span className="h-3 w-3 rounded-full bg-amber-400" />
    <span className="h-3 w-3 rounded-full bg-emerald-400" />
  </div>
  <pre className="font-mono text-sm leading-7 text-slate-700">{`…`}</pre>
</div>
```

회전 각도: `rotate-2` (배틀) / `rotate-3` (홈) — hover 시 `hover:rotate-0` 옵션.

### 7.2 블러 글로우 원 (히어로 배경)

```jsx
<div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />
<div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl" />
```

### 7.3 활성 네비 하단 막대

```jsx
{isActive && (
  <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-blue-600" />
)}
```

### 7.4 그라데이션 텍스트

```jsx
<span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
  선택
</span>
```

## 8. 다크 강조 섹션

홈페이지 CTA처럼 시선 집중이 필요할 때만 사용:

```jsx
<section className="rounded-[2.5rem] bg-slate-900 p-12 text-center text-white md:p-24">
  <h2 className="text-4xl font-extrabold md:text-6xl">…</h2>
  <p className="text-xl text-slate-400">…</p>
  <button className="rounded-2xl bg-white px-12 py-5 text-xl font-bold text-slate-900 hover:bg-blue-50">…</button>
</section>
```

## 9. 인터랙션 규칙

- 카드 호버: `hover:-translate-y-1 hover:shadow-xl transition-all duration-300`
- CTA 호버: `hover:scale-105` (큰 버튼) / `hover:scale-[0.98]` (공통 Button — 눌리는 느낌)
- 활성 상태: `ring-2 ring-blue-600` (선택된 카드/입력)
- 비활성: `disabled:cursor-not-allowed disabled:opacity-60`
- 펄스: `animate-pulse` (실시간 인디케이터 dot 등)

## 10. 새 페이지 골격 템플릿

```jsx
import Header from "../components/common/Header";

const NewPage = () => (
  <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
    <Header />
    <main className="mx-auto max-w-[1440px] px-6 pb-20 pt-32 md:px-10">
      {/* 페이지 히어로 */}
      <header className="mb-16">
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
          Section Label
        </span>
        <h1 className="mb-4 text-5xl font-extrabold tracking-tight">
          제목 <span className="text-blue-700">강조</span>
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-slate-600">설명</p>
      </header>

      {/* 콘텐츠 그리드 */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 카드들 */}
      </section>
    </main>
  </div>
);

export default NewPage;
```

## 11. 라우팅 구조

- 공개: `/`, `/login`, `/signup`, `/practice`, `/mypage`
- 보호 (ProtectedRoute): `/battle`, `/practice/:textId`, `/result/:recordId`
- 헤더 네비 메뉴 4개: 메인화면 / 연습 모드 / 미니게임 / 포인트 상점

## 12. 참고 페이지 (패턴 라이브러리)

| 패턴 | 참고 파일 |
|------|-----------|
| 히어로 + 회전 코드카드 | [src/pages/HomePage.jsx](src/pages/HomePage.jsx), [src/components/battle/ModeSelectScreen.jsx](src/components/battle/ModeSelectScreen.jsx) |
| 다단 그리드 (Step 01/02/03) | [src/pages/PracticeListPage.jsx](src/pages/PracticeListPage.jsx) |
| 사이드바 대시보드 | [src/pages/MyPage.jsx](src/pages/MyPage.jsx) |
| 카드 선택 UI | [src/pages/PracticeListPage.jsx](src/pages/PracticeListPage.jsx) (언어 카드) |
| 모드 선택 카드 | [src/components/battle/ModeSelectScreen.jsx](src/components/battle/ModeSelectScreen.jsx) |
| 헤더/네비 | [src/components/common/Header.jsx](src/components/common/Header.jsx) |
| Footer | [src/pages/HomePage.jsx](src/pages/HomePage.jsx) 하단 |
| 입력 폼 | [src/components/common/Input.jsx](src/components/common/Input.jsx) + LoginPage / SignupPage |

## 13. 기존 코드의 알려진 불일치

신규 코드에 답습하지 말고 가이드를 따를 것:

- `MyPage.jsx` 배경: `bg-[#f6f7fb]` 사용 → 신규는 `bg-slate-50`
- 컨테이너 폭: `max-w-7xl` vs `max-w-[1440px]` 혼재 → 신규는 `max-w-[1440px]` 권장
- Footer 코드 중복: HomePage / PracticeListPage 에 동일 마크업이 두 군데 → 향후 `Footer.jsx` 공통화 권장
- `tailwind.config.js` 의 `theme.extend` 비어있음 → 향후 디자인 토큰 추출 시점에 정리

향후 리팩토링 작업 시 위 항목들 정리 권장 (지금은 신규 코드에만 가이드 적용).
