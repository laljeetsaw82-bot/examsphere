import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const TakeExam = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: "A" }
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const submittedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: examData } = await api.get(`/exams/${examId}`);
        const { data: qData } = await api.get(`/exams/${examId}/questions`);
        const { data: attemptData } = await api.post(`/attempts/start/${examId}`);

        setExam(examData.exam);
        setQuestions(qData.questions);
        setAttemptId(attemptData.attempt._id);
        setSecondsLeft(examData.exam.duration * 60);
      } catch (err) {
        toast.error(err.response?.data?.message || "Could not start exam");
        navigate("/student/dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [examId]);

  // Countdown timer
  useEffect(() => {
    if (!secondsLeft || submittedRef.current) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft === exam?.duration * 60]); // start once

  // Warn before refresh/close
  useEffect(() => {
    const handler = (e) => {
      if (submittedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const selectAnswer = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const answeredCount = Object.keys(answers).length;

  const handleSubmit = async (auto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    try {
      const payload = {
        answers: questions.map((q) => ({ question: q._id, selectedOption: answers[q._id] || null })),
      };
      const { data } = await api.post(`/attempts/${attemptId}/submit`, payload);
      toast.success(auto ? "Time's up — exam submitted automatically" : "Exam submitted");
      navigate(`/results/${data.attempt._id}`);
    } catch (err) {
      submittedRef.current = false;
      toast.error(err.response?.data?.message || "Submission failed");
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-4xl px-6 py-10"><div className="skeleton h-96" /></div>;
  }

  const q = questions[current];

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="glass-card sticky top-[73px] z-30 mb-6 flex items-center justify-between p-4">
        <div>
          <h1 className="font-semibold text-slate-900 dark:text-white">{exam.title}</h1>
          <p className="text-xs text-slate-500">{answeredCount} of {questions.length} answered</p>
        </div>
        <div className={`rounded-xl px-4 py-2 font-mono text-lg font-bold ${secondsLeft < 60 ? "bg-red-100 text-red-600" : "bg-brand-50 text-brand-700"}`}>
          {formatTime(secondsLeft)}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Question palette */}
        <div className="glass-card order-2 h-fit p-4 lg:order-1">
          <h3 className="mb-3 text-sm font-semibold">Questions</h3>
          <div className="grid grid-cols-5 gap-2 lg:grid-cols-4">
            {questions.map((qq, idx) => (
              <button
                key={qq._id}
                onClick={() => setCurrent(idx)}
                className={`h-9 w-9 rounded-lg text-sm font-medium ${
                  idx === current
                    ? "bg-brand-600 text-white"
                    : answers[qq._id]
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-700"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Question view */}
        <div className="glass-card order-1 p-6 lg:col-span-3 lg:order-2">
          {q ? (
            <>
              <p className="text-xs font-medium uppercase text-brand-600">
                Question {current + 1} of {questions.length} · {q.marks} mark{q.marks > 1 ? "s" : ""}
              </p>
              <h2 className="mt-2 text-lg font-medium text-slate-900 dark:text-white">{q.question}</h2>
              {q.image && <img src={q.image} alt="question" className="mt-3 max-h-64 rounded-lg" />}

              <div className="mt-5 space-y-3">
                {["A", "B", "C", "D"].map((opt) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                      answers[q._id] === opt
                        ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30"
                        : "border-slate-300 dark:border-slate-600"
                    }`}
                  >
                    <input
                      type="radio"
                      className="hidden"
                      checked={answers[q._id] === opt}
                      onChange={() => selectAnswer(q._id, opt)}
                    />
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold">
                      {opt}
                    </span>
                    <span>{q[`option${opt}`]}</span>
                  </label>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                  disabled={current === 0}
                  className="btn-secondary disabled:opacity-40"
                >
                  Previous
                </button>
                {current < questions.length - 1 ? (
                  <button onClick={() => setCurrent((c) => c + 1)} className="btn-primary">
                    Next
                  </button>
                ) : (
                  <button onClick={() => setConfirmOpen(true)} className="btn-primary">
                    Review & submit
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="text-slate-500">This exam has no questions yet.</p>
          )}
        </div>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6">
          <div className="glass-card w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold">Submit exam?</h3>
            <p className="mt-2 text-sm text-slate-500">
              You've answered {answeredCount} of {questions.length} questions. This cannot be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setConfirmOpen(false)} className="btn-secondary flex-1">
                Keep reviewing
              </button>
              <button onClick={() => handleSubmit(false)} className="btn-primary flex-1">
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeExam;
