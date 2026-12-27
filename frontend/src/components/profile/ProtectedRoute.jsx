
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoaderCircle, AlertCircle } from "lucide-react";
import api from "../api/axios";

function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();

  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (isMounted) setStatus("unauthenticated");
        return;
      }

      try {
        const { data } = await api.get("/profile");

        if (!data.success || !data.user) {
          throw new Error("Unable to verify your account.");
        }

        if (isMounted) {
          setUser(data.user);
          setStatus("authenticated");
        }
      } catch (error) {
        if (!isMounted) return;

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          setStatus("unauthenticated");
          return;
        }

        console.error("Route authentication error:", error);
        setStatus("error");
      }
    };

    verifyUser();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <LoaderCircle className="animate-spin text-indigo-600" size={22} />
          Verifying your account...
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500" size={36} />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Unable to verify your account
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Please check your internet connection and try again.
          </p>

          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setRetryCount((count) => count + 1);
            }}
            className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role)
  ) {
    const destination =
      user?.role === "recruiter" || user?.role === "admin"
        ? "/recruiter-dashboard"
        : "/dashboard";

    return <Navigate to={destination} replace />;
  }

  return children;
}

export default ProtectedRoute;
