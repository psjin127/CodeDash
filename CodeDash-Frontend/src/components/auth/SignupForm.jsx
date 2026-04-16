import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../common/Button";
import Input from "../common/Input";
import { signup } from "../../api/authApi";

const SignupForm = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    nickname: "",
    school_name: "",
    password: "",
    passwordConfirm: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (form.password !== form.passwordConfirm) {
      setErrorMessage("비밀번호가 일치하지 않습니다.");
      return;
    }

    setSubmitting(true);

    try {
      await signup({
        username: form.username,
        email: form.email,
        nickname: form.nickname,
        school_name: form.school_name,
        password: form.password,
      });

      navigate("/login");
    } catch (error) {
      setErrorMessage("회원가입에 실패했습니다. 입력 정보를 다시 확인해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      <Input
        label="아이디"
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="아이디를 입력하세요"
      />

      <Input
        label="이메일"
        name="email"
        value={form.email}
        onChange={handleChange}
        placeholder="이메일을 입력하세요"
      />

      <Input
        label="닉네임"
        name="nickname"
        value={form.nickname}
        onChange={handleChange}
        placeholder="닉네임을 입력하세요"
      />

      <Input
        label="학교명"
        name="school_name"
        value={form.school_name}
        onChange={handleChange}
        placeholder="학교명을 입력하세요"
      />

      <Input
        label="비밀번호"
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="비밀번호를 입력하세요"
      />

      <Input
        label="비밀번호 확인"
        name="passwordConfirm"
        type="password"
        value={form.passwordConfirm}
        onChange={handleChange}
        placeholder="비밀번호를 다시 입력하세요"
      />

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {errorMessage}
        </div>
      )}

      <Button type="submit" disabled={submitting} className="mt-2">
        {submitting ? "가입 중..." : "회원가입"}
      </Button>
    </form>
  );
};

export default SignupForm;