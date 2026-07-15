import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from "chart.js";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

const StatCard = ({ label, value }) => (
  <div className="glass-card p-5">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
  </div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: dash }, { data: examsData }] = await Promise.all([
          api.get("/dashboard/student"),
          api.get("/exams"),
        ]);
        setSummary(dash);
        setExams(examsData.exams);
      } catch (err) {
        toast.error("Could not load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const chartData = summary && {
    labels: summary.performanceTrend.map((p) => p.exam),
    datasets: [
      {
        label: "Score %",
        data: summary.performanceTrend.map((p) => p.percentage),
        borderColor: "#245bff",
        backgroundColor: "#245bff33",
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        Welcome back, {user?.name?.split(" ")[0]} 👋
      </h1>
      <p className="text-slate-500">Here's how your exams are going.</p>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Total exams" value={summary.totalExams} />
            <StatCard label="Completed" value={summary.completedExams} />
            <StatCard label="Upcoming" value={summary.upcomingExams} />
            <StatCard label="Average score" value={`${summary.averageScore}%`} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="glass-card p-6 lg:col-span-2">
              <h2 className="font-semibold text-slate-900 dark:text-white">Performance trend</h2>
              {summary.performanceTrend.length > 0 ? (
                <Line data={chartData} options={{ scales: { y: { min: 0, max: 100 } } }} />
              ) : (
                <p className="mt-4 text-sm text-slate-500">Take a few exams to see your trend here.</p>
              )}
            </div>

            <div className="glass-card p-6">
              <h2 className="font-semibold text-slate-900 dark:text-white">Recent attempts</h2>
              <ul className="mt-3 space-y-3">
                {summary.recentAttempts.length === 0 && (
                  <p className="text-sm text-slate-500">No attempts yet.</p>
                )}
                {summary.recentAttempts.map((a) => (
                  <li key={a._id} className="flex items-center justify-between text-sm">
                    <span>{a.exam?.title}</span>
                    <Link to={`/results/${a._id}`} className="font-medium text-brand-600 hover:underline">
                      {a.percentage}%
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Available exams</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {exams.length === 0 && <p className="text-sm text-slate-500">No published exams right now.</p>}
              {exams.map((exam) => (
                <div key={exam._id} className="glass-card p-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{exam.subject}</p>
                  <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">{exam.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{exam.duration} min · {exam.totalMarks} marks</p>
                  <Link to={`/exams/${exam._id}/take`} className="btn-primary mt-4 w-full !py-2 text-sm">
                    Start exam
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
