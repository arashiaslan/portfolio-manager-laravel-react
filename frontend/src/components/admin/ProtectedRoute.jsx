import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, isInitialized } = useAuth();
  const location = useLocation();

  // While we're verifying the token with the server, show a full-page spinner
  // so we don't flash the login page for already-authenticated users.
  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            {/* Outer ring */}
            <div className="w-16 h-16 rounded-full border-4 border-indigo-100" />
            {/* Spinning arc */}
            <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              Verifying session…
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Please wait a moment
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated — redirect to login, preserving the intended destination
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Authenticated — render the protected content
  return children;
}
