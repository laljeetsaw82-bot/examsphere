import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const emptyQuestion = {
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctAnswer: "A",
  marks: 1,
};

const CreateExam = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = exam details, 2 = questions
  const [examId, setExamId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const examForm = useForm({
    defaultValues: {
      title: "",
      description: "",
      subject: "",
      duration: 30,
      passingMarks: 0,
      negativeMarking: false,
      negativeMarkPerQuestion: 0,
      randomizeQuestions: false,
    },
  });

  const questionForm = useForm({ defaultValues: { questions: [emptyQuestion] } });
  const { fields, append, remove } = useFieldArray({ control: questionForm.control, name: "questions" });

  const onCreateExam = async (data) => {
    setSubmitting(true);
    try {
      const { data: res } = await api.post("/exams", { ...data, totalMarks: 0 });
      setExamId(res.exam._id);
      setStep(2);
      toast.success("Exam draft created — now add your questions");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create exam");
    } finally {
      setSubmitting(false);
    }
  };

  const onSaveQuestions = async (data) => {
    setSubmitting(true);
    try {
      for (const q of data.questions) {
        await api.post(`/exams/${examId}/questions`, q);
      }
      toast.success("Questions saved. Publish the exam from your dashboard when ready.");
      navigate("/teacher/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save questions");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create a new exam</h1>
      <p className="text-slate-500">Step {step} of 2 — {step === 1 ? "exam details" : "add questions"}</p>

      {step === 1 && (
        <form onSubmit={examForm.handleSubmit(onCreateExam)} className="glass-card mt-6 space-y-4 p-6">
          <div>
            <label className="mb-1 block text-sm font-medium">Exam title</label>
            <input className="input-field" placeholder="Data Structures Mid-Term" {...examForm.register("title", { required: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea className="input-field" rows={3} {...examForm.register("description")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Subject</label>
              <input className="input-field" placeholder="Data Structures" {...examForm.register("subject", { required: true })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Duration (minutes)</label>
              <input type="number" min={1} className="input-field" {...examForm.register("duration", { required: true, valueAsNumber: true })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Passing marks</label>
              <input type="number" min={0} className="input-field" {...examForm.register("passingMarks", { valueAsNumber: true })} />
            </div>
            <div className="flex items-end gap-2 pb-2.5">
              <input type="checkbox" id="randomize" {...examForm.register("randomizeQuestions")} />
              <label htmlFor="randomize" className="text-sm">Randomize question order</label>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="negMarking" {...examForm.register("negativeMarking")} />
            <label htmlFor="negMarking" className="text-sm">Enable negative marking</label>
            <input
              type="number"
              step="0.25"
              min={0}
              placeholder="marks per wrong answer"
              className="input-field ml-2 w-40"
              {...examForm.register("negativeMarkPerQuestion", { valueAsNumber: true })}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Creating..." : "Continue to questions"}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={questionForm.handleSubmit(onSaveQuestions)} className="mt-6 space-y-6">
          {fields.map((field, index) => (
            <div key={field.id} className="glass-card space-y-3 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Question {index + 1}</h3>
                {fields.length > 1 && (
                  <button type="button" onClick={() => remove(index)} className="text-sm text-red-500 hover:underline">
                    Remove
                  </button>
                )}
              </div>
              <textarea
                className="input-field"
                placeholder="Question text"
                {...questionForm.register(`questions.${index}.question`, { required: true })}
              />
              <div className="grid grid-cols-2 gap-3">
                {["A", "B", "C", "D"].map((opt) => (
                  <input
                    key={opt}
                    className="input-field"
                    placeholder={`Option ${opt}`}
                    {...questionForm.register(`questions.${index}.option${opt}`, { required: true })}
                  />
                ))}
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">Correct answer</label>
                  <select className="input-field" {...questionForm.register(`questions.${index}.correctAnswer`)}>
                    {["A", "B", "C", "D"].map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">Marks</label>
                  <input
                    type="number"
                    min={1}
                    className="input-field w-24"
                    {...questionForm.register(`questions.${index}.marks`, { valueAsNumber: true })}
                  />
                </div>
              </div>
            </div>
          ))}

          <button type="button" onClick={() => append(emptyQuestion)} className="btn-secondary w-full">
            + Add another question
          </button>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Saving..." : "Save questions"}
          </button>
        </form>
      )}
    </div>
  );
};

export default CreateExam;
