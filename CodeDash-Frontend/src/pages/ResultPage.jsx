import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getRecordDetail } from "../api/recordApi";
import ResultSummaryCard from "../components/result/ResultSummaryCard";
import Button from "../components/common/Button";

const ResultPage = () => {
  const { recordId } = useParams();
  const [record, setRecord] = useState(null);

  useEffect(() => {
    const fetchRecord = async () => {
      const data = await getRecordDetail(recordId);
      setRecord(data);
    };

    fetchRecord();
  }, [recordId]);

  if (!record) {
    return (
      <MainLayout>
        <div>결과를 불러오는 중...</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h1 className="mb-6 text-3xl font-bold">연습 결과</h1>
      <ResultSummaryCard record={record} />

      <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">연습 문제</h2>
        <p className="mt-3 text-slate-700">{record.text?.title}</p>
      </div>

      <div className="mt-8 flex gap-4">
        <Link to={`/practice/${record.text?.id}`}>
          <Button>다시 연습하기</Button>
        </Link>
        <Link to="/practice">
          <Button className="bg-slate-600 hover:bg-slate-500">다른 문제 보기</Button>
        </Link>
      </div>
    </MainLayout>
  );
};

export default ResultPage;