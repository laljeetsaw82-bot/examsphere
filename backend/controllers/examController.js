const Exam = require("../models/Exam");
const Question = require("../models/Question");
const { asyncHandler } = require("../middleware/errorHandler");

// @desc    Create a new exam
// @route   POST /api/exams
// @access  Private (teacher)
const createExam = asyncHandler(async (req, res) => {
  const { title, description, subject, duration, totalMarks, passingMarks, negativeMarking, negativeMarkPerQuestion, randomizeQuestions } = req.body;

  const exam = await Exam.create({
    title,
    description,
    subject,
    duration,
    totalMarks,
    passingMarks,
    negativeMarking,
    negativeMarkPerQuestion,
    randomizeQuestions,
    teacher: req.user._id,
  });

  res.status(201).json({ success: true, exam });
});

// @desc    Update an exam (only its own teacher)
// @route   PUT /api/exams/:id
// @access  Private (teacher)
const updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);
  if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });
  if (exam.teacher.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "You can only edit your own exams" });
  }

  Object.assign(exam, req.body);
  await exam.save();
  res.json({ success: true, exam });
});

// @desc    Delete an exam and its questions
// @route   DELETE /api/exams/:id
// @access  Private (teacher)
const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);
  if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });
  if (exam.teacher.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "You can only delete your own exams" });
  }

  await Question.deleteMany({ exam: exam._id });
  await exam.deleteOne();
  res.json({ success: true, message: "Exam deleted" });
});

// @desc    Publish / unpublish an exam
// @route   PUT /api/exams/:id/publish
// @access  Private (teacher)
const togglePublish = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);
  if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });
  if (exam.teacher.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  exam.published = !exam.published;
  await exam.save();
  res.json({ success: true, exam });
});

// @desc    Get all exams created by the logged in teacher
// @route   GET /api/exams/teacher
// @access  Private (teacher)
const getTeacherExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find({ teacher: req.user._id }).sort("-createdAt");
  res.json({ success: true, count: exams.length, exams });
});

// @desc    Get all published exams (for students to browse)
// @route   GET /api/exams
// @access  Private (student)
const getPublishedExams = asyncHandler(async (req, res) => {
  const { subject, search } = req.query;
  const filter = { published: true };
  if (subject) filter.subject = subject;
  if (search) filter.title = { $regex: search, $options: "i" };

  const exams = await Exam.find(filter).populate("teacher", "name").sort("-createdAt");
  res.json({ success: true, count: exams.length, exams });
});

// @desc    Get single exam details (questions excluded for students until they start)
// @route   GET /api/exams/:id
// @access  Private
const getExamById = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id).populate("teacher", "name");
  if (!exam) return res.status(404).json({ success: false, message: "Exam not found" });
  res.json({ success: true, exam });
});

module.exports = {
  createExam,
  updateExam,
  deleteExam,
  togglePublish,
  getTeacherExams,
  getPublishedExams,
  getExamById,
};
