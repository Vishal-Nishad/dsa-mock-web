
import { Navigate, Outlet } from "react-router";

import { useAuth } from "../hooks/useAuth";

function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090d18]">
      <div className="text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />

        <p className="mt-4 text-sm text-slate-400">
          Restoring your session...
        </p>
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { status } = useAuth();

  if (status === "loading") {
    return <AuthLoading />;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { status } = useAuth();

  if (status === "loading") {
    return <AuthLoading />;
  }

  if (status === "authenticated") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
