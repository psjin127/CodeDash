function formatTime(seconds) {
if (seconds === null || seconds === undefined) return "-";
const safeSeconds = Math.max(0, Number(seconds) || 0);
const min = Math.floor(safeSeconds / 60);
const sec = safeSeconds % 60;
return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
function StatCard({ label, value, unit, valueClassName = "text-slate-900" }) {
return (
<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
<div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
{label}
</div>
<div className={`mt-2 text-3xl font-bold ${valueClassName}`}>
{value}
{unit && (
<span className="ml-2 text-sm font-medium text-slate-400">{unit}</span>
)}
</div>
</div>
);
}
export default function ResultModal({
isOpen,
onClose,
onRetry,
resultData,
savedRecordId,
aiExplanation,
isSavingRecord,
isLoadingAI,
error,
}) {
if (!isOpen || !resultData) return null;
return (
<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6 
backdrop-blur-sm">
<div
className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-slate-50 p-6 
shadow-2xl">
<div className="mb-6 flex items-start justify-between gap-4">
<div>
<p className="text-sm font-semibold text-blue-600">CodeDash Practice Result</p>
<h2 className="mt-1 text-3xl font-bold text-slate-900">연습 결과</h2>
<p className="mt-2 text-sm text-slate-500">
입력이 완료되었습니다. 결과와 AI 코드 해설을 확인하세요.
</p>
</div>
<button
type="button"
onClick={onClose}
className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold 
text-slate-500 shadow-sm hover:bg-slate-100"
>
닫기
</button>
</div>
{error && (
<div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium 
text-red-600">
{error}
</div>
)}
<div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
{isSavingRecord ? (
<p className="text-sm font-medium text-blue-600">기록을 저장하는 중입니다...</p>
) : savedRecordId ? (
<p className="text-sm font-medium text-green-600">기록이 정상적으로 저장되었습니다.</p>
) : (
<p className="text-sm font-medium text-slate-500">기록 저장을 준비 중입니다.</p>
)}
</div>
<div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
<StatCard
label="Speed"
value={resultData.typing_speed ?? 0}
unit="WPM"
valueClassName="text-slate-900"
/>
<StatCard
label="Accuracy"
value={`${Number(resultData.accuracy ?? 0).toFixed(2)}`}
unit="%"
valueClassName="text-green-600"
/>
<StatCard
label="Time"
value={formatTime(resultData.duration)}
valueClassName="text-slate-900"
/>
<StatCard
label="Total Chars"
value={resultData.total_chars ?? 0}
valueClassName="text-slate-900"
/>
<StatCard
label="Correct Chars"
value={resultData.correct_chars ?? 0}
valueClassName="text-blue-600"
/>
<StatCard
label="Mistakes"
value={resultData.mistake_count ?? 0}
valueClassName="text-red-500"
/>
</div>
<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="mb-5 flex items-center justify-between gap-3">
<div>
<p className="text-sm font-semibold text-blue-600">Gemini AI</p>
<h3 className="text-2xl font-bold text-slate-900">AI 코드 해설</h3>
</div>
</div>
{isLoadingAI ? (
<div className="rounded-2xl bg-slate-50 p-6 text-center">
<p className="text-sm font-semibold text-slate-600">
AI가 코드 해설을 생성하고 있습니다...
</p>
<p className="mt-2 text-xs text-slate-400">
코드 길이에 따라 시간이 조금 걸릴 수 있습니다.
</p>
</div>
) : aiExplanation ? (
<div className="space-y-6">
<section>
<h4 className="mb-2 text-lg font-bold text-slate-800">코드 요약</h4>
<p className="leading-7 text-slate-600">{aiExplanation.summary}</p>
</section>
<section>
<h4 className="mb-2 text-lg font-bold text-slate-800">주요 문법</h4>
{aiExplanation.key_concepts?.length > 0 ? (
<ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
{aiExplanation.key_concepts.map((concept, index) => (
<li
key={index}
className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700"
>
{concept}
</li>
))}
</ul>
) : (
<p className="text-sm text-slate-500">주요 문법 정보가 없습니다.</p>
)}
</section>
<section>
<h4 className="mb-2 text-lg font-bold text-slate-800">줄별 설명</h4>
{aiExplanation.line_by_line?.length > 0 ? (
<div className="space-y-2">
{aiExplanation.line_by_line.map((line, index) => (
<div
key={index}
className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600"
>
{line}
</div>
))}
</div>
) : (
<p className="text-sm text-slate-500">줄별 설명 정보가 없습니다.</p>
)}
</section>
<section>
<h4 className="mb-2 text-lg font-bold text-slate-800">예상 실행 결과</h4>
<pre className="max-h-64 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-slate-950 
p-4 text-sm leading-6 text-slate-100">
{aiExplanation.expected_output || "명확한 출력값이 없습니다."}
</pre>
</section>
<section>
<h4 className="mb-2 text-lg font-bold text-slate-800">AI 피드백</h4>
<div className="rounded-2xl bg-amber-50 p-4 text-sm leading-7 text-amber-800">
{aiExplanation.feedback}
</div>
</section>
</div>
) : (
<div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
아직 AI 코드 해설이 없습니다.
</div>
)}
</div>
<div className="mt-6 flex flex-col justify-end gap-3 sm:flex-row">
<button
type="button"
onClick={onRetry}
className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold textslate-700
shadow-sm hover:bg-slate-50"
>
다시 연습
</button>
<button
type="button"
onClick={onClose}
className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm 
hover:bg-blue-700"
>
확인
</button>
</div>
</div>
</div>
);
}