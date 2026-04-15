import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getTexts } from "../api/practiceApi";
import PracticeTextCard from "../components/practice/PracticeTextCard";

const PracticeListPage = () => {
  const [language, setLanguage] = useState("python");
  const [difficulty, setDifficulty] = useState("");
  const [texts, setTexts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTexts = async () => {
    setLoading(true);
    try {
      const data = await getTexts({ language, difficulty: difficulty || undefined });
      setTexts(data);
    } catch (error) {
      setTexts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTexts();
  }, [language, difficulty]);

  return (
    <MainLayout>
      <div className="mb-6 flex flex-wrap gap-4">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-xl border border-slate-300 px-4 py-2"
        >
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-xl border border-slate-300 px-4 py-2"
        >
          <option value="">전체 난이도</option>
          <option value="Easy">Easy</option>
          <option value="Normal">Normal</option>
          <option value="Hard">Hard</option>
        </select>
      </div>

      {loading ? (
        <div>문제를 불러오는 중...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {texts.map((text) => (
            <PracticeTextCard key={text.id} text={text} />
          ))}
        </div>
      )}
    </MainLayout>
  );
};

export default PracticeListPage;