import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const Leaderboard = () => {
  const { examId } = useParams();
  const [leaderboard, setLeaderboard] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/attempts/leaderboard/${examId}`);
        setLeaderboard(data.leaderboard);
      } catch (err) {
        toast.error("Could not load leaderboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [examId]);

  const filtered = useMemo(
    () => leaderboard.filter((row) => row.student.toLowerCase().includes(search.toLowerCase())),
    [leaderboard, search]
  );
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leaderboard</h1>
        <input
          className="input-field w-56"
          placeholder="Search student..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <div className="skeleton mt-6 h-80" />
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No attempts yet.
                  </td>
                </tr>
              )}
              {paginated.map((row) => (
                <tr key={row.rank} className="border-t border-slate-200 dark:border-slate-700">
                  <td className="px-4 py-3 font-semibold">#{row.rank}</td>
                  <td className="px-4 py-3">{row.student}</td>
                  <td className="px-4 py-3">{row.score}</td>
                  <td className="px-4 py-3">{row.percentage}%</td>
                  <td className="px-4 py-3">{new Date(row.submittedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`h-8 w-8 rounded-lg text-sm ${page === i + 1 ? "bg-brand-600 text-white" : "bg-slate-100 dark:bg-slate-700"}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
