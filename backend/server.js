require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const xssClean = require("xss-clean");

const connectDB = require("./config/db");
const { errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const examRoutes = require("./routes/examRoutes");
const attemptRoutes = require("./routes/attemptRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// --- Security & core middleware ---
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(xssClean()); // sanitize req.body/query/params against XSS
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

// Rate limit: 100 requests / 15 min per IP, applied to all /api routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later" },
});
app.use("/api", apiLimiter);

// --- Routes ---
app.get("/api/health", (req, res) => res.json({ success: true, message: "ExamSphere API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 404 for unmatched API routes
app.use("/api", (req, res) => res.status(404).json({ success: false, message: "Route not found" }));

// Centralized error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`ExamSphere API running on port ${PORT}`));
};

start();

module.exports = app;
