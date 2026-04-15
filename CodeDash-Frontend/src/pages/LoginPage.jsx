import AuthLayout from "../layouts/AuthLayout";
import LoginForm from "../components/auth/LoginForm";

const LoginPage = () => {
  return (
    <AuthLayout
      title="로그인"
      description="CodeDash에 로그인하고 타자 연습을 시작해보세요."
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default LoginPage;