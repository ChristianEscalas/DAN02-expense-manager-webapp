import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/authContext";

export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ padding: 16 }}>Cargando sesión...</p>;

  if (!user) {
    return <Navigate to="/login?msg=protected" replace />;
  }

  return children;
}
