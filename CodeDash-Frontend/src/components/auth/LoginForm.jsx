import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../common/Button";
import Input from "../common/Input";
import { useAuth } from "../../contexts/AuthContext";

const LoginForm = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    password: "",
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
    setSubmitting(true);

    try {
      await login(form);
      navigate("/practice");
    } catch (error) {
      setErrorMessage("로그인에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <Input
        label="아이디"
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="아이디를 입력하세요"
      />
      <Input
        label="비밀번호"
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="비밀번호를 입력하세요"
      />

      {errorMessage && <p className="text-sm text-rose-500">{errorMessage}</p>}

      <Button type="submit" disabled={submitting}>
        {submitting ? "로그인 중..." : "로그인"}
      </Button>
    </form>
  );
};

export default LoginForm;