import AuthLayout from "../layouts/AuthLayout";
import SignupForm from "../components/auth/SignupForm";

const SignupPage = () => {
  return (
    <AuthLayout
      title="회원가입"
      description="새 계정을 만들고 실시간 분석과 코딩 타자 연습을 시작해보세요."
      footerText="이미 계정이 있으신가요?"
      footerLinkText="로그인"
      footerLinkTo="/login"
    >
      <SignupForm />
    </AuthLayout>
  );
};

export default SignupPage;