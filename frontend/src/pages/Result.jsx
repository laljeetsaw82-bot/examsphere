import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const Result = () => {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await api.get(`/attempts/${attemptId}`);
        setData(res);
      } catch (err) {
        toast.error("Could not load result");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [attemptId]);

  if (loading) return <div className="mx-auto max-w-3xl px-6 py-10"><div className="skeleton h-80" /></div>;
  if (!data) return null;

  const { attempt, rank } = data;
  const isPass = attempt.result === "Pass";

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="glass-card p-8 text-center">
        <span
          className={`inline-block rounded-full px-4 py-1 text-sm font-semibold ${
            isPass ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
          }`}
        >
          {attempt.result}
        </span>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">{attempt.percentage}%</h1>
        <p className="mt-1 text-slate-500">
          {attempt.exam.title} · {attempt.student.name}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Score", `${attempt.score} / ${attempt.exam.totalMarks}`],
            ["Correct", attempt.correctCount],
            ["Wrong", attempt.wrongCount],
            ["Rank", `#${rank}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <Link to={`/exams/${attempt.exam._id}/leaderboard`} className="btn-secondary">
            View leaderboard
          </Link>
          <Link to="/student/dashboard" className="btn-primary">
            Back to dashboard
          </Link>
        </div>
        <p className="mt-4 text-xs text-slate-400">
          PDF scorecard download is available from your dashboard once report generation is wired up on the backend.
        </p>
      </div>
    </div>
  );
};

export default Result;
