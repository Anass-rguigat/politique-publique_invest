import { Navigate } from "react-router-dom";
import { useAuth } from "../../admin/AuthContext";
import { adminHomePath } from "../../admin/access";

/** Legacy route — authenticated CMS users are always administrators. */
export default function AccessDeniedPage() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? adminHomePath() : "/admin/login"} replace />;
}

/** /admin index → dashboard for any authenticated CMS user. */
export function AdminIndexRedirect({ user }) {
  if (!user) return <Navigate to="/admin/login" replace />;
  return <Navigate to={adminHomePath()} replace />;
}
