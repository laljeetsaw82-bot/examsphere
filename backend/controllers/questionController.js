const Question = require("../models/Question");
const Exam = require("../models/Exam");
const { asyncHandler } = require("../middleware/errorHandler");

// Helper to confirm the requesting teacher owns the parent exam
const assertExamOwnership = async (examId, teacherId) => {
  const exam = await Exam.findById(examId);
  if (!exam) return { error: "Exam not found", status: 404 };
  if (exam.teacher.toString() !== teacherId.toString()) {
    return { error: "You do not own this exam", status: 403 };
  }
  return { exam };
};

// @desc    Add a question to an exam
// @route   POST /api/exams/:examId/questions
// @access  Private (teacher)
const addQuestion = asyncHandler(async (req, res) => {
  const { exam, error, status } = await assertExamOwnership(req.params.examId, req.user._id);
  if (error) return res.status(status).json({ success: false, message: error });

  const question = await Question.create({ ...req.body, exam: exam._id });

  // Keep exam.totalMarks in sync
  exam.totalMarks = await Question.aggregate([
    { $match: { exam: exam._id } },
    { $group: { _id: null, total: { $sum: "$marks" } } },
  ]).then((r) => (r[0] ? r[0].total : 0));
  await exam.save();

  res.status(201).json({ success: true, question });
});

// @desc    Update a question
// @route   PUT /api/exams/:examId/questions/:id
// @access  Private (teacher)
const updateQuestion = asyncHandler(async (req, res) => {
  const { error, status } = await assertExamOwnership(req.params.examId, req.user._id);
  if (error) return res.status(status).json({ success: false, message: error });

  const question = await Question.findOneAndUpdate({ _id: req.params.id, exam: req.params.examId }, req.body, {
    new: true,
    runValidators: true,
  });
  if (!question) return res.status(404).json({ success: false, message: "Question not found" });

  res.json({ success: true, question });
});

// @desc    Delete a question
// @route   DELETE /api/exams/:examId/questions/:id
// @access  Private (teacher)
const deleteQuestion = asyncHandler(async (req, res) => {
  const { error, status } = await assertExamOwnership(req.params.examId, req.user._id);
  if (error) return res.status(status).json({ success: false, message: error });

  await Question.findOneAndDelete({ _id: req.params.id, exam: req.params.examId });
  res.json({ success: true, message: "Question deleted" });
});

// @desc    Get all questions for an exam.
//          Teachers get correctAnswer included; students (during an attempt) do not.
// @route   GET /api/exams/:examId/questions
// @access  Private
const getQuestions = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.examId);
  if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });

  const isOwner = req.user.role === "teacher" && exam.teacher.toString() === req.user._id.toString();
  let query = Question.find({ exam: exam._id });
  if (!isOwner) query = query.select("-correctAnswer");

  let questions = await query;

  if (!isOwner && exam.randomizeQuestions) {
    questions = questions.sort(() => Math.random() - 0.5);
  }

  res.json({ success: true, count: questions.length, questions });
});

module.exports = { addQuestion, updateQuestion, deleteQuestion, getQuestions };
