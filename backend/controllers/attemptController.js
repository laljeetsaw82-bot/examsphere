const Exam = require("../models/Exam");
const Question = require("../models/Question");
const Attempt = require("../models/Attempt");
const { asyncHandler } = require("../middleware/errorHandler");

// @desc    Start an exam attempt (creates an in-progress attempt record)
// @route   POST /api/attempts/start/:examId
// @access  Private (student)
const startAttempt = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.examId);
  if (!exam || !exam.published) {
    return res.status(404).json({ success: false, message: "Exam not available" });
  }

  const existing = await Attempt.findOne({ student: req.user._id, exam: exam._id, submittedAt: null });
  if (existing) {
    return res.json({ success: true, attempt: existing, message: "Resuming existing attempt" });
  }

  const attempt = await Attempt.create({
    student: req.user._id,
    exam: exam._id,
    startedAt: new Date(),
  });

  res.status(201).json({ success: true, attempt });
});

// @desc    Submit an exam attempt - auto evaluates objective answers
// @route   POST /api/attempts/:attemptId/submit
// @access  Private (student)
const submitAttempt = asyncHandler(async (req, res) => {
  const { answers } = req.body; // [{ question: id, selectedOption: "A" | null }]

  const attempt = await Attempt.findById(req.params.attemptId);
  if (!attempt) return res.status(404).json({ success: false, message: "Attempt not found" });
  if (attempt.student.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "Not your attempt" });
  }
  if (attempt.submittedAt) {
    return res.status(400).json({ success: false, message: "Attempt already submitted" });
  }

  const exam = await Exam.findById(attempt.exam);
  const questions = await Question.find({ exam: exam._id });
  const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;

  const evaluatedAnswers = (answers || []).map((a) => {
    const q = questionMap.get(a.question);
    if (!q) return null;

    let isCorrect = false;
    if (!a.selectedOption) {
      unattemptedCount++;
    } else if (a.selectedOption === q.correctAnswer) {
      isCorrect = true;
      correctCount++;
      score += q.marks;
    } else {
      wrongCount++;
      if (exam.negativeMarking) {
        score -= exam.negativeMarkPerQuestion || 0;
      }
    }

    return { question: q._id, selectedOption: a.selectedOption || null, isCorrect };
  }).filter(Boolean);

  // Any question not answered at all also counts as unattempted
  const answeredIds = new Set(evaluatedAnswers.map((a) => a.question.toString()));
  questions.forEach((q) => {
    if (!answeredIds.has(q._id.toString())) unattemptedCount++;
  });

  score = Math.max(0, score); // never go below zero
  const percentage = exam.totalMarks > 0 ? Number(((score / exam.totalMarks) * 100).toFixed(2)) : 0;
  const result = score >= exam.passingMarks ? "Pass" : "Fail";

  attempt.answers = evaluatedAnswers;
  attempt.correctCount = correctCount;
  attempt.wrongCount = wrongCount;
  attempt.unattemptedCount = unattemptedCount;
  attempt.score = score;
  attempt.percentage = percentage;
  attempt.result = result;
  attempt.submittedAt = new Date();
  attempt.timeTakenSeconds = Math.round((attempt.submittedAt - attempt.startedAt) / 1000);

  await attempt.save();

  res.json({ success: true, attempt });
});

// @desc    Get a single result (with rank among that exam's attempts)
// @route   GET /api/attempts/:attemptId
// @access  Private
const getAttemptResult = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findById(req.params.attemptId)
    .populate("exam", "title subject totalMarks passingMarks")
    .populate("student", "name email");

  if (!attempt) return res.status(404).json({ success: false, message: "Attempt not found" });

  const isOwner = attempt.student._id.toString() === req.user._id.toString();
  const isExamOwner = req.user.role === "teacher"; // simplified check; could verify exam.teacher too
  if (!isOwner && !isExamOwner) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  const higherScores = await Attempt.countDocuments({
    exam: attempt.exam._id,
    submittedAt: { $ne: null },
    score: { $gt: attempt.score },
  });

  res.json({ success: true, attempt, rank: higherScores + 1 });
});

// @desc    Get all past attempts for the logged in student
// @route   GET /api/attempts/history
// @access  Private (student)
const getMyAttempts = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ student: req.user._id, submittedAt: { $ne: null } })
    .populate("exam", "title subject totalMarks")
    .sort("-submittedAt");

  res.json({ success: true, count: attempts.length, attempts });
});

// @desc    Get leaderboard for a specific exam
// @route   GET /api/attempts/leaderboard/:examId
// @access  Private
const getLeaderboard = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ exam: req.params.examId, submittedAt: { $ne: null } })
    .populate("student", "name")
    .sort("-score submittedAt");

  const leaderboard = attempts.map((a, index) => ({
    rank: index + 1,
    student: a.student.name,
    score: a.score,
    percentage: a.percentage,
    submittedAt: a.submittedAt,
  }));

  res.json({ success: true, leaderboard });
});

module.exports = { startAttempt, submitAttempt, getAttemptResult, getMyAttempts, getLeaderboard };
