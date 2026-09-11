import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../ims/AuthContext";
import { canAccessProfessionalDashboard, imsHomePath } from "../ims/access";
import { getLoginUrl } from "../ims/api";
import { usePortalPageContent, resolvePortalAssetUrl } from "../ims/usePortalPageContent";

export default function Navbar() {
  const { user } = useAuth();
  const { content } = usePortalPageContent("navbar");
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navRef = useRef(null);

  const closeAllMenus = () => {
    setOpenMenu(null);
    setMobileNavOpen(false);
  };

  useEffect(() => {
    const onClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        closeAllMenus();
      }
    };
    document.addEventListener("click", onClickOutside);
    return () => document.removeEventListener("click", onClickOutside);
  }, []);

  const toggleMenu = (menuKey) => {
    setOpenMenu((prev) => (prev === menuKey ? null : menuKey));
  };

  const [logoFailed, setLogoFailed] = useState(false);
  const brandTitle = content?.brand_title || "Data for Public Policy";
  const brandSubtitle = content?.brand_subtitle || "Strategic Public Policy Intelligence Platform";
  const cmsLogo = resolvePortalAssetUrl(content?.logo_path);
  const logoSrc = (!logoFailed && cmsLogo) || "/ministreinvestissement.jpg";

  return (
    <header className="navbar home-navbar" ref={navRef}>
      <Link className="navbar-brand" to="/" onClick={closeAllMenus}>
        <div className="navbar-logo-wrap">
          <img
            src={logoSrc}
            alt="logo"
            onError={() => setLogoFailed(true)}
          />
        </div>
        <div className="brand-divider" />
        <div className="brand-text">
          <span className="brand-title">{brandTitle}</span>
          <span className="brand-subtitle">{brandSubtitle}</span>
        </div>
      </Link>
      <div className="navbar-spacer" />
      <button
        type="button"
        className="nav-mobile-toggle"
        aria-label="Ouvrir le menu"
        aria-expanded={mobileNavOpen}
        onClick={() => setMobileNavOpen((v) => !v)}
      >
        <span className="material-symbols-outlined">{mobileNavOpen ? "close" : "menu"}</span>
      </button>
      <nav className={`navbar-right ${mobileNavOpen ? "mobile-open" : ""}`}>
        <div className="nav-item">
          <button className={`nav-btn ${openMenu === "politiques" ? "open" : ""}`} onClick={() => toggleMenu("politiques")}>
            Politiques publiques
            <span className="material-symbols-outlined chevron">expand_more</span>
          </button>
          <div className={`dropdown ${openMenu === "politiques" ? "show" : ""}`}>
            <Link to="/politiques/domaines" onClick={closeAllMenus}>Domaines</Link>
            <Link to="/politiques/ministeres" onClick={closeAllMenus}>Ministères</Link>
          </div>
        </div>
        <div className="nav-item">
          <button className={`nav-btn ${openMenu === "outils" ? "open" : ""}`} onClick={() => toggleMenu("outils")}>
            Outils
            <span className="material-symbols-outlined chevron">expand_more</span>
          </button>
          <div className={`dropdown ${openMenu === "outils" ? "show" : ""}`}>
            <Link to="/outils/cartographie" onClick={closeAllMenus}>Cartographie des politiques publiques</Link>
            <Link to="/outils/interdependences" onClick={closeAllMenus}>Analyse des interdépendances</Link>
            <Link to="/outils/matrice" onClick={closeAllMenus}>Matrice des parties prenantes</Link>
            <Link to="/outils/matrice-risques" onClick={closeAllMenus}>Matrice d'analyse des risques</Link>
          </div>
        </div>
        <Link className="nav-plain-link" to="/e-learning" onClick={closeAllMenus}>E-learning</Link>
        <div className="nav-divider" />
        {user ? (
          <Link to={imsHomePath(user)} className="nav-login-btn active" onClick={closeAllMenus}>
            <span className="material-symbols-outlined">dashboard</span>
            {canAccessProfessionalDashboard(user) ? "Tableau de bord" : "Espace IMS"}
          </Link>
        ) : (
          <a
            href={getLoginUrl()}
            className="nav-login-btn"
            onClick={() => {
              closeAllMenus();
              void import("../pages/ims/IMSLayout");
              void import("../pages/ims/ImsDashboardHome");
            }}
          >
            <span className="material-symbols-outlined">login</span>
            Connexion
          </a>
        )}
      </nav>
    </header>
  );
}
