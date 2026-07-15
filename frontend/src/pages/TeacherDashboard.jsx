import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from "chart.js";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const StatCard = ({ label, value }) => (
  <div className="glass-card p-5">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
  </div>
);

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: dash }, { data: chartData }, { data: examData }] = await Promise.all([
          api.get("/dashboard/teacher"),
          api.get("/dashboard/charts"),
          api.get("/exams/teacher"),
        ]);
        setSummary(dash);
        setCharts(chartData);
        setExams(examData.exams);
      } catch (err) {
        toast.error("Could not load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const togglePublish = async (examId) => {
    try {
      const { data } = await api.put(`/exams/${examId}/publish`);
      setExams((prev) => prev.map((e) => (e._id === examId ? data.exam : e)));
      toast.success(data.exam.published ? "Exam published" : "Exam unpublished");
    } catch (err) {
      toast.error("Could not update exam");
    }
  };

  const subjectChart = charts && {
    labels: charts.subjectWisePerformance.map((s) => s.subject),
    datasets: [
      {
        label: "Average %",
        data: charts.subjectWisePerformance.map((s) => s.averagePercentage),
        backgroundColor: "#245bff",
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Hello, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-slate-500">Manage your exams and track student performance.</p>
        </div>
        <Link to="/teacher/exams/create" className="btn-primary">
          + Create exam
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <StatCard label="Students" value={summary.totalStudents} />
            <StatCard label="Total exams" value={summary.totalExams} />
            <StatCard label="Published" value={summary.publishedExams} />
            <StatCard label="Pending" value={summary.pendingExams} />
            <StatCard label="Average score" value={`${summary.averageScore}%`} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="glass-card p-6 lg:col-span-2">
              <h2 className="font-semibold text-slate-900 dark:text-white">Subject-wise performance</h2>
              {charts.subjectWisePerformance.length > 0 ? (
                <Bar data={subjectChart} options={{ scales: { y: { min: 0, max: 100 } } }} />
              ) : (
                <p className="mt-4 text-sm text-slate-500">No attempts yet to chart.</p>
              )}
            </div>
            <div className="glass-card p-6">
              <h2 className="font-semibold text-slate-900 dark:text-white">Top students</h2>
              <ul className="mt-3 space-y-3">
                {summary.topStudents.length === 0 && <p className="text-sm text-slate-500">No data yet.</p>}
                {summary.topStudents.map((s, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span>{s.student} <span className="text-slate-400">· {s.exam}</span></span>
                    <span className="font-medium text-brand-600">{s.percentage}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Your exams</h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 dark:bg-slate-800">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Marks</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                        You haven't created any exams yet.
                      </td>
                    </tr>
                  )}
                  {exams.map((exam) => (
                    <tr key={exam._id} className="border-t border-slate-200 dark:border-slate-700">
                      <td className="px-4 py-3 font-medium">{exam.title}</td>
                      <td className="px-4 py-3">{exam.subject}</td>
                      <td className="px-4 py-3">{exam.totalMarks}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            exam.published
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                          }`}
                        >
                          {exam.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 space-x-3">
                        <button onClick={() => togglePublish(exam._id)} className="text-brand-600 hover:underline">
                          {exam.published ? "Unpublish" : "Publish"}
                        </button>
                        <Link to={`/exams/${exam._id}/leaderboard`} className="text-brand-600 hover:underline">
                          Leaderboard
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TeacherDashboard;
