import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../admin/AuthContext";
import { adminHomePath } from "../../../admin/access";
import { getLoginUrl } from "../../../admin/api";
import "../../../styles/login-exact.css";

/**
 * Admin login — redirects immediately to Keycloak via BFF (README).
 */
export default function LoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const oauthError = params.get("error");

  useEffect(() => {
    if (!authLoading && user) {
      navigate(adminHomePath(), { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (authLoading || user || oauthError) return;
    void login();
  }, [authLoading, user, login, oauthError]);

  if (oauthError) {
    const message =
      oauthError === "admin_required"
        ? "Ce compte n'a pas le rôle administrateur requis pour l'espace d'investissement."
        : "La connexion n'a pas pu être établie. Réessayez depuis le portail officiel.";
    return (
      <div className="lp-page-wrapper">
        <div className="lp-login-container">
          <div className="lp-login-header">
            <h2>Connexion</h2>
          </div>
          <div className="lp-login-form">
            <p className="lp-error-message">{message}</p>
            <button
              type="button"
              className="lp-login-btn"
              onClick={() => {
                window.location.href = getLoginUrl();
              }}
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lp-page-wrapper">
      <div className="lp-login-container lp-session-check">
        <p>Redirection vers la connexion sécurisée…</p>
      </div>
    </div>
  );
}
