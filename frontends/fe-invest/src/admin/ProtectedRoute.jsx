import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { can } from "./access";

export default function ProtectedRoute({ children, permission }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="lp-page-wrapper">
        <div className="lp-login-container lp-session-check">
          <p>Vérification de la session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (permission && !can(user)) {
    return <Navigate to="/admin/access-denied" replace />;
  }

  return children;
}
