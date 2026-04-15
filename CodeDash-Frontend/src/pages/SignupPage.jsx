import AuthLayout from "../layouts/AuthLayout";
import SignupForm from "../components/auth/SignupForm";

const SignupPage = () => {
  return (
    <AuthLayout
      title="회원가입"
      description="CodeDash 계정을 만들고 나만의 코딩 타자 연습을 시작해보세요."
    >
      <SignupForm />
    </AuthLayout>
  );
};

export default SignupPage;