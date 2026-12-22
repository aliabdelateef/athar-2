import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeFor } from "../lib/utils";

export default function ProtectedRoute({ roles, children }) {
  const { user, profile, loading } = useAuth();
  if (loading || (user && !profile)) return <p className="splash">جارٍ التحميل…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(profile.role)) return <Navigate to={homeFor(profile.role)} replace />;
  return children;
}