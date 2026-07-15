import { Link } from "react-router-dom";

const features = [
  { title: "Create exams in minutes", desc: "Build MCQ exams with timers, negative marking, and image-based questions." },
  { title: "Instant auto-evaluation", desc: "Every submission is scored the moment it lands — no manual grading." },
  { title: "Live leaderboards", desc: "Students see where they stand; teachers see who needs support." },
  { title: "Real analytics", desc: "Pass rates, subject-wise performance, and trends — not just raw scores." },
];

const Landing = () => {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white dark:from-slate-900 dark:to-slate-900">
        <div className="mx-auto max-w-5xl px-6 py-24 text-center">
          <span className="inline-block rounded-full bg-brand-100 px-4 py-1 text-sm font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            Built for classrooms, not call centers
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            Exams that grade <span className="text-brand-600">themselves</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            ExamSphere is a full online examination platform — teachers create and publish exams, students take them
            with a live timer, and results, ranks, and analytics appear the second the exam is submitted.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link to="/register" className="btn-primary text-base">
              Create your first exam
            </Link>
            <Link to="/login" className="btn-secondary text-base">
              I already have an account
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="bg-slate-900 py-20 text-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-6 sm:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">For teachers</h2>
            <p className="mt-3 text-slate-300">
              Draft exams, set passing marks and timers, publish when ready, and download PDF reports of every
              cohort's performance.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">For students</h2>
            <p className="mt-3 text-slate-300">
              Browse available exams, take them in a distraction-free interface with a question palette and
              autosave, then see your score and rank instantly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
