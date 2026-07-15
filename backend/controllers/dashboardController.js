const Exam = require("../models/Exam");
const Attempt = require("../models/Attempt");
const User = require("../models/User");
const { asyncHandler } = require("../middleware/errorHandler");

// @desc    Student dashboard summary
// @route   GET /api/dashboard/student
// @access  Private (student)
const studentDashboard = asyncHandler(async (req, res) => {
  const totalExams = await Exam.countDocuments({ published: true });
  const attempts = await Attempt.find({ student: req.user._id, submittedAt: { $ne: null } })
    .populate("exam", "title subject")
    .sort("-submittedAt");

  const completedExams = attempts.length;
  const averageScore = completedExams
    ? Number((attempts.reduce((sum, a) => sum + a.percentage, 0) / completedExams).toFixed(2))
    : 0;

  res.json({
    success: true,
    totalExams,
    completedExams,
    upcomingExams: Math.max(0, totalExams - completedExams),
    averageScore,
    recentAttempts: attempts.slice(0, 5),
    performanceTrend: attempts.slice(0, 10).reverse().map((a) => ({
      exam: a.exam.title,
      percentage: a.percentage,
    })),
  });
});

// @desc    Teacher dashboard summary
// @route   GET /api/dashboard/teacher
// @access  Private (teacher)
const teacherDashboard = asyncHandler(async (req, res) => {
  const exams = await Exam.find({ teacher: req.user._id });
  const examIds = exams.map((e) => e._id);

  const attempts = await Attempt.find({ exam: { $in: examIds }, submittedAt: { $ne: null } })
    .populate("student", "name")
    .populate("exam", "title");

  const totalStudents = new Set(attempts.map((a) => a.student._id.toString())).size;
  const publishedExams = exams.filter((e) => e.published).length;
  const pendingExams = exams.length - publishedExams;
  const averageScore = attempts.length
    ? Number((attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length).toFixed(2))
    : 0;

  const topStudents = [...attempts]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5)
    .map((a) => ({ student: a.student.name, exam: a.exam.title, percentage: a.percentage }));

  res.json({
    success: true,
    totalStudents,
    totalExams: exams.length,
    publishedExams,
    pendingExams,
    averageScore,
    recentActivity: attempts
      .sort((a, b) => b.submittedAt - a.submittedAt)
      .slice(0, 5)
      .map((a) => ({ student: a.student.name, exam: a.exam.title, score: a.score, submittedAt: a.submittedAt })),
    topStudents,
  });
});

// @desc    Chart-ready analytics data for a teacher's exams
// @route   GET /api/dashboard/charts
// @access  Private (teacher)
const analyticsCharts = asyncHandler(async (req, res) => {
  const exams = await Exam.find({ teacher: req.user._id });
  const examIds = exams.map((e) => e._id);
  const attempts = await Attempt.find({ exam: { $in: examIds }, submittedAt: { $ne: null } }).populate(
    "exam",
    "title subject"
  );

  // Pass rate
  const passCount = attempts.filter((a) => a.result === "Pass").length;
  const passRate = attempts.length ? Number(((passCount / attempts.length) * 100).toFixed(2)) : 0;

  // Subject-wise average performance
  const subjectMap = {};
  attempts.forEach((a) => {
    const subject = a.exam.subject;
    if (!subjectMap[subject]) subjectMap[subject] = { total: 0, count: 0 };
    subjectMap[subject].total += a.percentage;
    subjectMap[subject].count += 1;
  });
  const subjectWisePerformance = Object.entries(subjectMap).map(([subject, v]) => ({
    subject,
    averagePercentage: Number((v.total / v.count).toFixed(2)),
  }));

  // Monthly attempts (last 6 months)
  const monthlyMap = {};
  attempts.forEach((a) => {
    const key = a.submittedAt.toISOString().slice(0, 7); // YYYY-MM
    monthlyMap[key] = (monthlyMap[key] || 0) + 1;
  });
  const monthlyAttempts = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month, count }));

  res.json({
    success: true,
    passRate,
    failRate: Number((100 - passRate).toFixed(2)),
    subjectWisePerformance,
    monthlyAttempts,
    examParticipation: exams.map((e) => ({
      exam: e.title,
      attempts: attempts.filter((a) => a.exam._id.toString() === e._id.toString()).length,
    })),
  });
});

module.exports = { studentDashboard, teacherDashboard, analyticsCharts };
