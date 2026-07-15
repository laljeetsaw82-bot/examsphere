const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  startAttempt,
  submitAttempt,
  getAttemptResult,
  getMyAttempts,
  getLeaderboard,
} = require("../controllers/attemptController");

router.use(protect);

router.post("/start/:examId", authorize("student"), startAttempt);
router.post("/:attemptId/submit", authorize("student"), submitAttempt);
router.get("/history", authorize("student"), getMyAttempts);
router.get("/leaderboard/:examId", getLeaderboard);
router.get("/:attemptId", getAttemptResult);

module.exports = router;
