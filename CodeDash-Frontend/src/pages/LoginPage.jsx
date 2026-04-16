import AuthLayout from "../layouts/AuthLayout";
import LoginForm from "../components/auth/LoginForm";

const LoginPage = () => {
  return (
    <AuthLayout
      title="로그인"
      description="CodeDash에 로그인하고 나만의 코딩 타자 루틴을 시작해보세요."
      footerText="아직 계정이 없으신가요?"
      footerLinkText="회원가입"
      footerLinkTo="/signup"
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default LoginPage;