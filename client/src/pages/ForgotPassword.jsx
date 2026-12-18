import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Mail,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  CircleCheck,
} from "lucide-react";

import AuthLayout from "../components/AuthLayout.jsx";
import { forgotPassword } from "../services/authService.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const data = await forgotPassword(email.trim());

      setSuccess(data.message);
    } catch (error) {
      setError(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          "Unable to process your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="w-14 h-14 rounded-2xl bg-[#EEE5FC] text-[#8054D5] flex items-center justify-center mb-6">
        <Mail size={28} />
      </div>

      <h1 className="text-3xl font-bold text-[#25232C]">Forgot password?</h1>

      <p className="text-gray-500 mt-2 mb-8">
        Enter your registered email address and we'll help you get back to your
        workspace.
      </p>

      {success ? (
        <div
          role="status"
          className="bg-[#E3F4EB] text-[#39785D] rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <CircleCheck size={22} />

            <h2 className="font-semibold">Check your inbox</h2>
          </div>

          <p className="text-sm leading-relaxed">{success}</p>

          <p className="text-sm mt-3">
            Please also check your spam or junk folder.
          </p>

          <button
            type="button"
            onClick={() => {
              setSuccess("");
              setEmail("");
            }}
            className="text-sm font-semibold underline mt-4"
          >
            Try another email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="forgot-email"
              className="block text-sm font-medium mb-2"
            >
              Email address
            </label>

            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={submitting}
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8054D5]"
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
            className="w-full bg-[#8054D5] text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Sending reset link...
              </>
            ) : (
              <>
                Send reset link
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      )}

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 text-sm text-[#8054D5] font-semibold mt-8"
      >
        <ArrowLeft size={16} />
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
