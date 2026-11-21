import React, { useState } from "react";
import loginBg from "../src/assets/LoginBg.jpeg";
import { Link, useNavigate } from "react-router-dom";
import api from "../src/services/api";
import { useAuth } from "../src/context/AuthContext";

export default function Register() {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    password: "",
    confirmPassword: "",
    role: "patient",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();
  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (errorMessage) setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    // Contact Validation
    const cleanContact = formData.contact.trim();
    if (!/^\d{10}$/.test(cleanContact)) {
      setErrorMessage("Please enter a valid 10-digit contact number");
      return;
    }

    // Password Validation
    if (formData.password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long");
      return;
    }

    // Confirm Password Validation
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Password and Confirm Password do not match");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        contact: cleanContact,
        password: formData.password,
        role: formData.role,
      };

      const response = await api.post("/register", payload);

      if (response.data?.success) {
        setSuccessMessage(
          response.data.message || "Registration Successful! Redirecting to your dashboard..."
        );

        if (response.data.token && response.data.user) {
          login(response.data.user, response.data.token);
        } else if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }

        setTimeout(() => {
          if (formData.role === "doctor") {
            navigate("/provider/register");
          } else {
            navigate("/profile");
          }
        }, 1200);
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Registration failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.55), rgba(15, 23, 42, 0.75)), url('${loginBg}')`,
      }}
    >
      <div className="w-full max-w-md sm:max-w-2xl lg:max-w-5xl backdrop-blur-2xl bg-white/[0.08] border border-white/20 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl shadow-black/50 text-white transition-all duration-300">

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
                d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m12-13a4 4 0 11-8 0 4 4 0 018 0zm2 4h6m-3-3v6"
              />
            </svg>

          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Create Account
          </h2>

          <p className="text-sm text-slate-300 mt-1">
            Register to get started with our platform
          </p>

        </div>

        {/* Alerts */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-sm flex items-center gap-3 animate-fadeIn">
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
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-sm flex items-center gap-3 animate-fadeIn">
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

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
      
          {/* Name */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full h-12 px-4 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 text-sm sm:text-base"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              className="w-full h-12 px-4 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 text-sm sm:text-base"
            />
          </div>

          {/* Contact */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Contact Number
            </label>

            <input
              type="tel"
              name="contact"
              required
              value={formData.contact}
              onChange={handleChange}
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              className="w-full h-12 px-4 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 text-sm sm:text-base"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Password
            </label>

            <div className="relative">

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                className="w-full h-12 px-4 pr-14 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 text-sm sm:text-base"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer select-none px-1.5 py-1 rounded"
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Confirm Password
            </label>

            <div className="relative">

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="w-full h-12 px-4 pr-14 rounded-xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 text-sm sm:text-base"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer select-none px-1.5 py-1 rounded"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>

            </div>
          </div>

          {/* Role */}
          <div className="flex flex-col">
            <label
              htmlFor="role-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Choose Your Role
            </label>

            <select
              id="role-select"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full h-12 px-4 rounded-xl bg-white/[0.07] border border-white/15 text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition duration-200 text-sm sm:text-base cursor-pointer"
            >
              <option value="patient" className="text-slate-900 bg-white">Patient</option>
              <option value="doctor" className="text-slate-900 bg-white">Doctor</option>
            </select>

            <p className="text-xs text-slate-300 mt-2">
              Selected Role: <strong className="capitalize text-indigo-300">{formData.role}</strong>
            </p>
          </div>

          {/* Submit Button */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-200 cursor-pointer text-base flex items-center justify-center gap-2"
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
                  <span>Creating Account...</span>
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </div>

        </form>

        {/* Footer */}
        <p className="text-center text-sm text-slate-300 mt-6 sm:mt-8">
          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-indigo-300 hover:text-indigo-200 underline underline-offset-4 transition-colors"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}
