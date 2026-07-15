const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { studentDashboard, teacherDashboard, analyticsCharts } = require("../controllers/dashboardController");

router.use(protect);

router.get("/student", authorize("student"), studentDashboard);
router.get("/teacher", authorize("teacher"), teacherDashboard);
router.get("/charts", authorize("teacher"), analyticsCharts);

module.exports = router;
