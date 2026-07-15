# ExamSphere – Smart Online Examination Platform

A full-stack MERN application where teachers create MCQ exams and students take
them online, with automatic evaluation, scorecards, leaderboards, and an
analytics dashboard. Built as a B.Tech final internship project.

This README documents what is implemented in this codebase, how to run it,
and how to extend it toward the full feature list in the original brief.

---

## 1. What's implemented in this codebase (working core)

**Backend (Node.js + Express + MongoDB/Mongoose)**
- JWT authentication (access + refresh tokens), bcrypt password hashing
- Role-based middleware (`student` / `teacher`)
- Full exam CRUD (create, edit, delete, publish/unpublish) — teacher only
- Question management per exam (add/edit/delete, image field, per-question marks)
- Exam-taking flow: start attempt → submit answers → **automatic evaluation**
  (correct/wrong/unattempted count, score, percentage, pass/fail, optional
  negative marking)
- Result endpoint with **rank calculation**
- Leaderboard per exam (computed live from attempts — no duplicate/ stale data)
- Student dashboard analytics (totals, average score, performance trend)
- Teacher dashboard analytics (students, exams, pass rate, subject-wise
  performance, monthly attempts, top students) — Chart.js-ready JSON
- Security: Helmet, CORS, rate limiting, XSS sanitization, input validation,
  centralized error handling, environment variables for secrets

**Frontend (React + Vite + Tailwind CSS)**
- Landing page, Login, Register (role picker), Profile/settings
  (update name, change password)
- Student dashboard: stats, performance chart (Chart.js line), recent
  attempts, list of available exams
- Teacher dashboard: stats, subject-wise bar chart, top students, exam table
  with publish/unpublish toggle
- Create Exam flow: exam details → dynamic question builder
  (React Hook Form + `useFieldArray`)
- Take Exam interface: live countdown timer with **auto-submit**, question
  palette, next/previous, review-before-submit confirmation modal,
  "leaving will lose progress" browser warning
- Result page: score, percentage, correct/wrong counts, rank, pass/fail badge
- Leaderboard: search + pagination
- Auth context + protected/role-based routes, Axios instance with automatic
  token refresh, toast notifications, loading skeletons
- Glassmorphism cards, custom blue/white brand theme, dark-mode-ready Tailwind
  config, responsive layout

## 2. What's intentionally left as extension work

The original brief lists ~90 features (Cloudinary uploads, PDF scorecards
with QR codes, Nodemailer emails, CSV export, audit logs, certificate
generation, bookmarks/resume-exam, fullscreen lockdown, dark-mode toggle UI,
etc.). Implementing all of them is a multi-week team effort, not a single
generation pass — that's real scope for 5 people to split. The architecture
above (MVC backend, service-layer frontend, clear models) is built so each of
these slots in without restructuring anything:

- **PDFKit/jsPDF scorecards** — add a `utils/generatePdf.js` in the backend
  that reads an `Attempt` + `Exam` + `User` and streams a PDF; add a
  `GET /api/attempts/:id/pdf` route.
- **Cloudinary uploads** — add a `multer` + `cloudinary` config in
  `config/`, a small upload route, and use the returned URL in
  `User.profileImage` / `Question.image`.
- **Nodemailer emails** — add `utils/sendEmail.js` and call it from
  `register`, `forgotPassword`, and `togglePublish`.
- **Forgot password** — add `resetPasswordToken`/`Expire` flow (fields
  already exist on the `User` model) with two routes:
  `POST /api/auth/forgot-password` and `POST /api/auth/reset-password/:token`.
- **CSV export, audit logs, certificates** — additive controllers/routes;
  no changes needed to existing models.

## 3. Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18, React Router, Axios, Tailwind CSS, Chart.js, React Hook Form |
| Backend | Node.js, Express.js, JWT, bcrypt |
| Database | MongoDB with Mongoose ODM |
| Deployment | Frontend → Vercel, Backend → Render, DB → MongoDB Atlas |

## 4. Folder structure

```
examsphere/
├── client/                 # React app (Vite)
│   └── src/
│       ├── components/     # Navbar, ProtectedRoute, ...
│       ├── context/        # AuthContext
│       ├── pages/          # Landing, Login, Dashboards, TakeExam, ...
│       └── services/       # api.js (Axios instance)
└── server/                 # Express API
    ├── config/             # db.js
    ├── controllers/        # authController, examController, ...
    ├── middleware/         # auth.js, errorHandler.js
    ├── models/             # User, Exam, Question, Attempt
    ├── routes/             # authRoutes, examRoutes, ...
    └── server.js
```

## 5. Database schema (MongoDB collections)

**User** — name, email (unique), password (hashed), role
(`student`/`teacher`), profileImage, resetPasswordToken/Expire, timestamps

**Exam** — title, description, subject, duration, totalMarks, passingMarks,
negativeMarking, negativeMarkPerQuestion, randomizeQuestions, teacher (ref
User), published, scheduledAt, timestamps

**Question** — exam (ref Exam), question, optionA–D, correctAnswer
(A/B/C/D), marks, image

**Attempt** — student (ref User), exam (ref Exam), answers[] (question,
selectedOption, isCorrect), correctCount, wrongCount, unattemptedCount,
score, percentage, result (Pass/Fail), timeTakenSeconds, startedAt,
submittedAt

> Design note: a separate `Leaderboard` collection was in the original spec,
> but it's derived data — always computable from `Attempt` — so keeping it
> live-aggregated avoids sync bugs where the leaderboard and the underlying
> attempts disagree. It's exposed as `GET /api/attempts/leaderboard/:examId`.

### ER diagram (text form — draw in draw.io / dbdiagram.io for submission)

```
User (1) ───< creates >─── (M) Exam
Exam (1) ───< contains >─── (M) Question
User (1) ───< attempts >─── (M) Attempt
Exam (1) ───< has >───────── (M) Attempt
Attempt (1) ─< references >─ (M) Question   (via answers[].question)
```

## 6. API reference

All routes are prefixed with `/api`. Protected routes require
`Authorization: Bearer <accessToken>`.

**Auth** — `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`,
`POST /auth/logout`, `GET /auth/profile`, `PUT /auth/profile`,
`PUT /auth/change-password`

**Exams** — `POST /exams` (teacher), `GET /exams/teacher` (teacher),
`PUT /exams/:id` (teacher), `DELETE /exams/:id` (teacher),
`PUT /exams/:id/publish` (teacher), `GET /exams` (published, filterable by
`?subject=&search=`), `GET /exams/:id`

**Questions** — `GET /exams/:examId/questions`,
`POST /exams/:examId/questions` (teacher), `PUT /exams/:examId/questions/:id`
(teacher), `DELETE /exams/:examId/questions/:id` (teacher)

**Attempts** — `POST /attempts/start/:examId` (student),
`POST /attempts/:attemptId/submit` (student), `GET /attempts/history`
(student), `GET /attempts/leaderboard/:examId`, `GET /attempts/:attemptId`

**Dashboard** — `GET /dashboard/student`, `GET /dashboard/teacher`,
`GET /dashboard/charts` (teacher)

## 7. Setup & installation

### Prerequisites
Node.js 18+, a MongoDB Atlas connection string (or local MongoDB), npm.

### Backend
```bash
cd server
npm install
cp .env.example .env       # fill in MONGO_URI and JWT secrets
npm run dev                # starts on http://localhost:5000
```

### Frontend
```bash
cd client
npm install
cp .env.example .env       # set VITE_API_URL if different from default
npm run dev                # starts on http://localhost:5173
```

Register once as a teacher and once as a student (two browser
tabs/profiles) to exercise both roles.

## 8. Deployment guide

1. **Database**: create a free MongoDB Atlas cluster, add your IP (or
   `0.0.0.0/0` for evaluation), copy the connection string into
   `MONGO_URI`.
2. **Backend → Render**: new Web Service, root directory `server`, build
   command `npm install`, start command `npm start`. Add all `.env`
   variables in Render's dashboard, and set `CLIENT_URL` to your Vercel
   domain once deployed.
3. **Frontend → Vercel**: new project, root directory `client`, framework
   preset Vite. Set `VITE_API_URL` to your Render backend URL + `/api`.
4. Redeploy the backend after the frontend URL is known so CORS is correct.

## 9. Suggested role distribution for the team

- **Ram Kumar Saha (Team Lead)** — architecture decisions, backend
  auth/security module, code reviews, deployment
- **Laljeet Saw** — backend: exam & question modules, database schema
- **Sneha Bharti** — backend: attempt/evaluation logic, analytics endpoints
- **Kumari Kumkum** — frontend: dashboards, charts, leaderboard, profile
- **Rehman Sek** — frontend: exam-taking interface, auth pages, exam
  creation form, UI polish

Adjust freely — this is a starting split, not a fixed assignment.

## 10. Common viva questions & answers

**Q: Why JWT instead of sessions?**
A: JWT is stateless — the server doesn't need to store session data, which
suits a REST API consumed by a separate React frontend and makes horizontal
scaling simpler. The tradeoff is token revocation is harder, which is why a
short-lived access token + longer-lived refresh token pair is used here.

**Q: How is a password never exposed?**
A: `password` has `select: false` in the Mongoose schema, so it's excluded
from every query by default unless explicitly requested with
`.select("+password")` (used only inside login/change-password).

**Q: How does auto-evaluation work?**
A: On submit, the backend re-fetches the questions from the database (never
trusts the client for correct answers), compares each submitted option to
`question.correctAnswer`, and computes score, percentage, and pass/fail
server-side. This also prevents students from tampering with results by
editing frontend state.

**Q: How is role-based access enforced?**
A: An `authorize(...roles)` Express middleware checks `req.user.role`
(attached by the `protect` middleware after verifying the JWT) before the
request reaches the controller — e.g. only `teacher` can hit
`POST /api/exams`.

**Q: Why aggregate the leaderboard instead of storing it?**
A: Storing a separate `Leaderboard` collection risks it going stale or
out of sync with the underlying `Attempt` records. Computing it on read
with a sort + rank calculation keeps a single source of truth.

**Q: What happens if the exam timer runs out?**
A: The frontend's `setInterval` countdown calls the same submit function
used for manual submission once it reaches zero, so an auto-submit uses the
identical, server-validated evaluation path as a manual one.

## 11. Future scope

PDF scorecards with QR verification, email notifications, Cloudinary media
uploads, negative-marking presets per subject, question banks with reuse
across exams, proctoring (webcam/tab-switch detection), mobile app, offline
exam mode with sync, AI-assisted question generation from a syllabus.

## 12. Conclusion

ExamSphere demonstrates a complete, secure, role-based MERN application:
authentication, CRUD, business logic (auto-evaluation), and analytics, built
on a clean MVC backend and a componentized React frontend. The remaining
brief items are additive features that extend this same architecture rather
than requiring a rewrite.
