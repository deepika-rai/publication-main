import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const ForgotPassword = () => {
  const { axios } = useAppContext();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/user/forgot-password", {
        email: email.trim(),
      });

      if (data.success) {
        setSubmitted(true);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-8">

        {!submitted ? (
          <>
            <h1 className="text-2xl font-semibold text-gray-800 mb-2">Forgot Password?</h1>
            <p className="text-sm text-gray-500 mb-6">
              Enter the email address linked to your account. We'll send you a link to reset your
              password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="you@example.com"
                  autoFocus
                  className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
                    error ? "border-red-400" : "border-gray-300"
                  }`}
                />
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary-dull text-white py-2.5 rounded-md text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? "Sending…" : "Send Reset Link"}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-5">
              Remembered your password?{" "}
              <Link to="/" className="text-primary hover:underline font-medium">
                Back to Login
              </Link>
            </p>
          </>
        ) : (
          /* ── Success state ── */
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Check Your Email</h2>
            <p className="text-sm text-gray-500 mb-2">
              We've sent a password reset link to
            </p>
            <p className="text-sm font-semibold text-gray-700 mb-4">{email}</p>
            <p className="text-xs text-gray-400 mb-6">
              The link will expire in <strong>1 hour</strong>. Check your spam folder if you
              don't see it.
            </p>
            <button
              onClick={() => { setSubmitted(false); setEmail(""); }}
              className="text-sm text-primary hover:underline cursor-pointer"
            >
              Try a different email
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
