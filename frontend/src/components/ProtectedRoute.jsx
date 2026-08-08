import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
export default function ProtectedRoute({ children }) {
  return useSelector((auth) => auth.auth.token) ? (
    children
  ) : (
    <Navigate to="/login" replace />
  );
}
