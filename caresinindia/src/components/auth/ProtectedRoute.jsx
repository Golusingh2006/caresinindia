import React from "react";
import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "../common/Loader";

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Loader
        text="Verifying authorization..."
        subtext="Authenticating session with database..."
        size="md"
      />
    );
  }

  // Not logged in -> redirect to login preserving current location
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role checking
  if (allowedRoles.length > 0) {
    const userRole = (role || "").toLowerCase();
    const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());

    const isAuthorized =
      normalizedAllowed.includes(userRole) ||
      (userRole === "user" && normalizedAllowed.includes("patient")) ||
      (userRole === "patient" && normalizedAllowed.includes("user")) ||
      (userRole === "doctor/hospital" && normalizedAllowed.includes("doctor")) ||
      (userRole === "doctor" && normalizedAllowed.includes("doctor/hospital")) ||
      userRole === "admin";

    if (!isAuthorized) {
      // If a doctor or hospital tries to access patient discovery / patient-only routes,
      // redirect them immediately to their dedicated Doctor Dashboard and workspace.
      if (userRole === "doctor" || userRole === "doctor/hospital") {
        return <Navigate to="/doctor/dashboard" replace />;
      }

      return (
        <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
          <div className="max-w-md p-8 bg-white rounded-3xl border border-slate-200 shadow-xl">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
            <p className="text-sm text-slate-600 mb-6">
              Your account role (<strong>{role}</strong>) does not have permission to view this healthcare provider portal. You are authorized for patient services only.
            </p>
            <a
              href="/"
              className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition"
            >
              Return to Patient Home
            </a>
          </div>
        </div>
      );
    }
  }

  return children ? children : <Outlet />;
}
