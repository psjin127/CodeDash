function App() {
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-slate-50">
      <div className="rounded-xl bg-white p-8 shadow-2xl">
        <h1 className="mb-4 text-3xl font-extrabold text-indigo-600">
          CodeDash 프론트엔드 세팅 완료! 🚀
        </h1>
        <p className="text-gray-600">
          테일윈드 CSS가 성공적으로 적용되었습니다.
        </p>
        <button className="mt-6 rounded-lg bg-indigo-500 px-6 py-2 text-white transition-colors hover:bg-indigo-700">
          공유하기
        </button>
      </div>
    </div>
  )
}

export default App