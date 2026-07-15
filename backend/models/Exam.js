const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    subject: { type: String, required: true },
    duration: { type: Number, required: true }, // minutes
    totalMarks: { type: Number, required: true, default: 0 },
    passingMarks: { type: Number, required: true, default: 0 },
    negativeMarking: { type: Boolean, default: false },
    negativeMarkPerQuestion: { type: Number, default: 0 },
    randomizeQuestions: { type: Boolean, default: false },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    published: { type: Boolean, default: false },
    scheduledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Exam", examSchema);
