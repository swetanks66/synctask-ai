import { useState, useEffect } from "react";

import { Link, useSearchParams, useNavigate } from "react-router-dom";

import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  CircleCheck,
  CircleAlert,
} from "lucide-react";

import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { resetPassword } from "../services/authService.js";

export default function ResetPassword() {
  const [searchParams, setSearchParams] = useSearchParams();

  const navigate = useNavigate();
  const { logout } = useAuth();

  // Capture the token before removing it from the URL

  const [token, setToken] = useState(() => searchParams.get("token") || "");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const validToken = /^[a-f0-9]{64}$/.test(token);

  // Remove sensitive token from browser address bar

  useEffect(() => {
    if (searchParams.has("token")) {
      const updatedParams = new URLSearchParams(searchParams);

      updatedParams.delete("token");

      setSearchParams(updatedParams, {
        replace: true,
      });
    }
  }, [searchParams, setSearchParams]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting || !validToken) return;

    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await resetPassword(token, password);

      logout();

      setPassword("");
      setConfirmPassword("");
      setToken("");

      setSuccess(true);
    } catch (error) {
      setError(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          "Unable to reset your password. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle =
    "w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 outline-none focus:border-[#8054D5]";

  return (
    <AuthLayout>
      <div className="w-14 h-14 rounded-2xl bg-[#EEE5FC] text-[#8054D5] flex items-center justify-center mb-6">
        <LockKeyhole size={28} />
      </div>

      <h1 className="text-3xl font-bold text-[#25232C]">Reset password</h1>

      <p className="text-gray-500 mt-2 mb-8">
        Create a new password and get back to making progress.
      </p>

      {success ? (
        <div>
          <div
            role="status"
            className="bg-[#E3F4EB] text-[#39785D] rounded-2xl p-5 mb-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <CircleCheck size={24} />

              <h2 className="font-semibold">Password reset successful</h2>
            </div>

            <p className="text-sm leading-relaxed">
              Your password has been updated. Please sign in using your new
              password.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/login", { replace: true })}
            className="w-full bg-[#8054D5] text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2"
          >
            Continue to sign in
            <ArrowRight size={18} />
          </button>
        </div>
      ) : !validToken ? (
        <div>
          <div
            role="alert"
            className="bg-red-50 text-red-600 rounded-2xl p-5 mb-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <CircleAlert size={22} />

              <h2 className="font-semibold">Invalid or missing reset link</h2>
            </div>

            <p className="text-sm">
              Reopen your password reset email or request a new reset link.
            </p>
          </div>

          <Link
            to="/forgot-password"
            className="w-full bg-[#8054D5] text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2"
          >
            Request new reset link
            <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="new-password"
              className="block text-sm font-medium mb-2"
            >
              New password
            </label>

            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter new password"
                autoComplete="new-password"
                minLength={8}
                disabled={submitting}
                required
                className={inputStyle}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Use at least 8 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium mb-2"
            >
              Confirm password
            </label>

            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                }}
                placeholder="Confirm new password"
                autoComplete="new-password"
                minLength={8}
                disabled={submitting}
                required
                className={inputStyle}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-red-50 text-red-600 rounded-xl p-3 text-sm"
            >
              <p>{error}</p>

              <Link
                to="/forgot-password"
                className="font-semibold underline block mt-2"
              >
                Request a new reset link
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#8054D5] text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Resetting password...
              </>
            ) : (
              <>
                Reset password
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      )}

      {!success && (
        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm text-[#8054D5] font-semibold mt-8"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
      )}
    </AuthLayout>
  );
}
