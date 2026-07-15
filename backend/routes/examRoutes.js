const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  createExam,
  updateExam,
  deleteExam,
  togglePublish,
  getTeacherExams,
  getPublishedExams,
  getExamById,
} = require("../controllers/examController");
const { addQuestion, updateQuestion, deleteQuestion, getQuestions } = require("../controllers/questionController");

router.use(protect);

// Teacher-only exam management
router.post("/", authorize("teacher"), createExam);
router.get("/teacher", authorize("teacher"), getTeacherExams);
router.put("/:id", authorize("teacher"), updateExam);
router.delete("/:id", authorize("teacher"), deleteExam);
router.put("/:id/publish", authorize("teacher"), togglePublish);

// Shared / student-facing
router.get("/", getPublishedExams);
router.get("/:id", getExamById);

// Question sub-resource
router.get("/:examId/questions", getQuestions);
router.post("/:examId/questions", authorize("teacher"), addQuestion);
router.put("/:examId/questions/:id", authorize("teacher"), updateQuestion);
router.delete("/:examId/questions/:id", authorize("teacher"), deleteQuestion);

module.exports = router;
