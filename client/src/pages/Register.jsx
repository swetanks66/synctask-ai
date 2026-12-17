import { useState } from "react";

import { Link, Navigate, useNavigate } from "react-router-dom";

import { Eye, EyeOff, ArrowRight, LoaderCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

export default function Register() {
  const { register, isAuthenticated } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          "Unable to create account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const inputStyle =
    "w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8054D5]";

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold text-[#25232C]">Create your account</h1>

      <p className="text-gray-500 mt-2 mb-8">
        Start building better productivity habits.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="block text-sm font-medium mb-2"
          >
            Full name
          </label>

          <input
            id="register-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className={inputStyle}
            autoComplete="name"
            minLength={2}
            maxLength={60}
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium mb-2"
          >
            Email address
          </label>

          <input
            id="register-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={inputStyle}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-medium mb-2"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              className={`${inputStyle} pr-12`}
              autoComplete="new-password"
              minLength={8}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-sm font-medium mb-2"
          >
            Confirm password
          </label>

          <input
            id="confirm-password"
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Repeat your password"
            className={inputStyle}
            autoComplete="new-password"
            required
          />
        </div>

        {error && (
          <p
            role="alert"
            className="bg-red-50 text-red-600 rounded-xl p-3 text-sm"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            backgroundColor: "#8054D5",
            color: "#FFFFFF",
          }}
          className="w-full rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-[#8054D5] font-semibold">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
