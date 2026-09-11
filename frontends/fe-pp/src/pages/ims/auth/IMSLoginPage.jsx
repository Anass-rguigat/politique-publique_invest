import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../ims/AuthContext";
import { imsHomePath } from "../../../ims/access";
import { getLoginUrl } from "../../../ims/api";
import "../../../styles/login-exact.css";

/**
 * Connexion IMS — redirection Keycloak via la gateway (BFF + PKCE).
 * Pas de jeton dans le navigateur (docs/security).
 */
export default function IMSLoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const oauthError = params.get("error");

  useEffect(() => {
    if (!authLoading && user) {
      navigate(imsHomePath(user), { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (authLoading || user || oauthError) return;
    void login();
  }, [authLoading, user, login, oauthError]);

  if (oauthError) {
    return (
      <div className="lp-page-wrapper">
        <div className="lp-login-container">
          <div className="lp-login-header">
            <h2>Connexion</h2>
          </div>
          <div className="lp-login-form">
            <p className="lp-error-message">
              La connexion n&apos;a pas pu être établie. Utilisez le portail officiel
              (ne pas ouvrir le serveur d&apos;authentification directement), puis
              réessayez.
            </p>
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
