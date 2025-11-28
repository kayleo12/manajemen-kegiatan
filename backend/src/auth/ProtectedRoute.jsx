import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "./AuthProvider";

export default function ProtectedRoute({ children, allowedRole = "admin" }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // tunggu profile selesai
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRole && user.role && user.role !== allowedRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
