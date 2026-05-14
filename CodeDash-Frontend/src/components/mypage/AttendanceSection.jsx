const AttendanceSection = ({ summary, loading }) => {
  return (
    <section className="rounded-[2rem] border border-blue-100 bg-blue-50 p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.25em] text-blue-600">
            Attendance
          </p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">
            출석 현황
          </h3>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            오늘 첫 로그인 시 자동으로 출석이 인정되고 포인트가 지급됩니다.
            7일, 14일, 30일 연속 출석 시 추가 보상을 받을 수 있습니다.
          </p>
        </div>

        <div className="rounded-2xl bg-white px-5 py-4 text-sm font-black text-blue-600 shadow-sm">
          로그인 시 자동 출석
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <InfoCard
          label="현재 연속 출석"
          value={loading ? "-" : `${summary?.current_streak || 0}일`}
        />
        <InfoCard
          label="총 출석일"
          value={loading ? "-" : `${summary?.total_attendance_days || 0}일`}
        />
        <InfoCard
          label="다음 보너스"
          value={
            loading
              ? "-"
              : summary?.next_bonus_day
              ? `${summary.next_bonus_day}일 / +${summary.next_bonus_reward}P`
              : "완료"
          }
        />
      </div>
    </section>
  );
};

const InfoCard = ({ label, value }) => (
  <div className="rounded-3xl bg-white p-5 shadow-sm">
    <p className="text-xs font-black uppercase tracking-widest text-slate-400">
      {label}
    </p>
    <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
  </div>
);

export default AttendanceSection;