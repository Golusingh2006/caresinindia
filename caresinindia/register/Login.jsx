import React, { useState } from "react";
import loginBg from "../src/assets/LoginBg.jpeg";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../src/services/api";
import { useAuth } from "../src/context/AuthContext";

export default function TailwindLoginForm() {
  const { login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("patient");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();

  const handleRoleChange = (e) => {
    setRole(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/login", {
        email: email.trim(),
        password,
        role,
      });

      if (response.data?.success) {
        const returnedUser = response.data.user;
        const actualRole = (returnedUser?.role || "").toLowerCase().trim();
        const selectedRole = (role || "").toLowerCase().trim();

        const isSelectedPatient = selectedRole === "patient" || selectedRole === "user";
        const isActualPatient = actualRole === "patient" || actualRole === "user";

        if (isSelectedPatient && !isActualPatient) {
          setErrorMessage(
            "Access Denied: You selected 'Patient', but these credentials belong to a Doctor account. You do not have authority to log in as a Patient with Doctor credentials. Please switch your role to 'Doctor / Hospital' to continue."
          );
          setLoading(false);
          return;
        }

        const isSelectedDoctor = selectedRole === "doctor" || selectedRole === "doctor/hospital";
        const isActualDoctor = actualRole === "doctor" || actualRole === "doctor/hospital";

        if (isSelectedDoctor && !isActualDoctor) {
          setErrorMessage(
            "Access Denied: You selected 'Doctor / Hospital', but these credentials belong to a Patient account. Please switch your role to 'Patient' to continue."
          );
          setLoading(false);
          return;
        }

        setSuccessMessage(response.data.message || "Login Successful!");

        if (response.data.user && response.data.token) {
          login(response.data.user, response.data.token);
        }

        // Role-based redirect: Doctors go to Doctor Dashboard by default, patients to their profile
        const userRole = (response.data.user?.role || role || "").toLowerCase();
        const defaultDestination =
          userRole === "doctor" || userRole === "doctor/hospital"
            ? "/doctor/dashboard"
            : "/profile";
        const destination = location.state?.from?.pathname || defaultDestination;

        setTimeout(() => {
          navigate(destination, { replace: true });
        }, 1000);
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please check your credentials.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.55), rgba(15, 23, 42, 0.75)), url('${loginBg}')`,
      }}
    >
      <div className="w-full max-w-md backdrop-blur-2xl bg-white/[0.08] border border-white/20 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black/50 text-white transition-all">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 mb-4 shadow-inner">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">Welcome Back</h2>
          <p className="text-sm text-slate-300 mt-1">Please enter your credentials to continue</p>
        </div>

        {/* Alerts */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-sm flex items-center gap-3">
            <svg
              className="w-5 h-5 flex-shrink-0 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-sm flex items-center gap-3">
            <svg
              className="w-5 h-5 flex-shrink-0 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  if (errorMessage) setErrorMessage("");
                  setEmail(e.target.value);
                }}
                placeholder="name@company.com"
                className="w-full px-4 py-3 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => {
                  if (errorMessage) setErrorMessage("");
                  setPassword(e.target.value);
                }}
                placeholder="••••••••"
                className="w-full px-4 py-3 pr-11 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                tabIndex="-1"
              >
                {showPassword ? (
                  /* Eye-off icon */
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  /* Eye icon */
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Role Field */}
          <div>
            <label htmlFor="role-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Choose your role
            </label>
            <select
              id="role-select"
              value={role}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.07] border border-white/15 text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 cursor-pointer"
              onChange={handleRoleChange}
            >
              <option value="patient" className="text-slate-900 bg-white">Patient</option>
              <option value="doctor/hospital" className="text-slate-900 bg-white">Doctor / Hospital</option>
              <option value="admin" className="text-slate-900 bg-white">Admin</option>
            </select>
            <p className="text-xs text-slate-300 mt-2">
              Selected Role: <strong className="capitalize text-indigo-300">{role}</strong>
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
                <span>Signing In...</span>
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-slate-300 mt-8">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-indigo-300 hover:text-indigo-200 underline underline-offset-4"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
