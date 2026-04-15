import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Button from "../components/common/Button";

const HomePage = () => {
  return (
    <MainLayout>
      <section className="rounded-3xl bg-white p-10 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
          Code typing practice platform
        </p>
        <h1 className="mt-4 text-5xl font-extrabold leading-tight text-slate-900">
          놀면서 익히는
          <br />
          프로그래머 맞춤형 타자 연습
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-600">
          CodeDash는 코드 타이핑 연습, 결과 분석, AI 피드백, 게임 요소를 결합한 개발자 맞춤형 학습 플랫폼입니다.
        </p>

        <div className="mt-8 flex gap-4">
          <Link to="/practice">
            <Button className="px-6 py-3 text-base">연습 시작하기</Button>
          </Link>
          <Link to="/signup">
            <Button className="bg-slate-600 px-6 py-3 text-base hover:bg-slate-500">
              회원가입
            </Button>
          </Link>
        </div>
      </section>
    </MainLayout>
  );
};

export default HomePage;