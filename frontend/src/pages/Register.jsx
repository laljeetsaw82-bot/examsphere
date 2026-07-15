import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: "student" } });
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const role = watch("role");

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const user = await registerUser(formData);
      toast.success(`Account created — welcome, ${user.name.split(" ")[0]}!`);
      navigate(user.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-6 py-16">
      <div className="glass-card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">Join as a student or a teacher.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {["student", "teacher"].map((r) => (
              <label
                key={r}
                className={`cursor-pointer rounded-xl border px-4 py-2.5 text-center text-sm font-medium capitalize transition ${
                  role === r
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/30"
                    : "border-slate-300 dark:border-slate-600"
                }`}
              >
                <input type="radio" value={r} className="hidden" {...register("role")} />
                {r}
              </label>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Full name</label>
            <input className="input-field" placeholder="Enter Your Name" {...register("name", { required: "Name is required" })} />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input
              type="email"
              className="input-field"
              placeholder="you@college.edu"
              {...register("email", { required: "Email is required" })}
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="At least 6 characters"
              {...register("password", { required: "Password is required", minLength: { value: 6, message: "Minimum 6 characters" } })}
            />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
