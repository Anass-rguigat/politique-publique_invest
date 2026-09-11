import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Shield,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Globe,
  Search,
  BookOpen,
  Database,
  Route,
} from "lucide-react";
import { useAuth } from "../../admin/AuthContext";
import { adminHomePath, roleLabelFr } from "../../admin/access";
import {
  SEG_LABEL,
  PUBLIC_PAGE_GROUPS,
  DATA_ITEMS,
  PARCOURS_ITEMS,
  ADMIN_ITEMS,
} from "../../admin/adminNavConfig";
import "../../styles/backoffice.css";

const LAYOUT_OVERRIDES = `
  .gov-sidebar { background: #F8FAFC !important; color: #0F172A !important; border-right: 1px solid #E2E8F0 !important; box-shadow: none !important; }
  .gov-main { background: #FFFFFF !important; }
  .gov-sidebar::before, .gov-sidebar::after { display: none !important; }
  .gov-brand { border-bottom: 1px solid #E2E8F0 !important; }
  .gov-brand-icon { background: #00402f !important; color: #FFFFFF !important; box-shadow: none !important; }
  .gov-brand-title { color: #0F172A !important; }
  .gov-brand-sub { color: #64748B !important; }
  .gov-nav-link { color: #475569 !important; }
  .gov-nav-link:hover { background: #F1F5F9 !important; color: #0F172A !important; }
  .gov-nav-link.active { background: #00402f !important; color: #FFFFFF !important; border-color: transparent !important; }
  .gov-nav-link.active::before { display: none !important; }
  .gov-nav-icon { color: #64748B !important; }
  .gov-nav-link:hover .gov-nav-icon { color: #0F172A !important; }
  .gov-nav-link.active .gov-nav-icon { color: #FFFFFF !important; background: transparent !important; }
  .gov-nav-group-toggle { color: #475569 !important; }
  .gov-nav-group-toggle:hover { background: #F1F5F9 !important; color: #0F172A !important; }
  .gov-nav-group-toggle.expanded { color: #0F172A !important; }
  .gov-nav-chevron { color: #94A3B8 !important; }
  .gov-nav-divider { background: #E2E8F0 !important; }
  .gov-header { background: #FFFFFF !important; border-bottom: 1.5px solid #009688 !important; box-shadow: 0 2px 5px rgba(15, 23, 42, 0.06) !important; }
  .gov-header-user-wrap { border-left: 1px solid #E2E8F0 !important; padding-left: 16px !important; }
  .gov-header-avatar { background: #E2E8F0 !important; color: #0F172A !important; border: none !important; }
  .gov-header-user-name { color: #0F172A !important; }
  .gov-header-user-role { color: #64748B !important; }
  .gov-breadcrumb-item { color: #0F172A !important; }
  .gov-breadcrumb-link { color: #475569 !important; }
  .gov-breadcrumb-current { color: #00402f !important; font-weight: 700 !important; }
  .gov-sidebar .gov-search-input { background: #F1F5F9 !important; border: 1px solid #E2E8F0 !important; color: #0F172A !important; }
  .gov-sidebar .gov-search-input::placeholder { color: #64748B !important; }
  .gov-sidebar .gov-search-icon { color: #64748B !important; }
  .gov-sidebar .gov-search-kbd { background: #FFFFFF !important; border: 1px solid #CBD5E1 !important; color: #475569 !important; }
  .gov-sidebar .gov-search-input:focus { background: #FFFFFF !important; border-color: #16A34A !important; box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1) !important; color: #0F172A !important; }
  .gov-header-btn { color: #475569 !important; background: #FFFFFF !important; border: 1px solid #E2E8F0 !important; display: flex; align-items: center; justify-content: center; border-radius: 8px; }
  .gov-header-btn:hover { background: #F8FAFC !important; color: #0F172A !important; }
  .gov-header-user-chevron { color: #64748B !important; }
`;

function pathMatchesItem(pathname, itemTo) {
  if (pathname === itemTo) return true;
  return pathname.startsWith(itemTo + "/");
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [expandedSection, setExpandedSection] = useState("pages");
  const [expandedPages, setExpandedPages] = useState(() => new Set(["landing"]));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const onDoc = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [userMenuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isSearching = searchQuery.trim().length > 0;
  const q = searchQuery.toLowerCase();

  const filteredPageGroups = useMemo(() => {
    if (!isSearching) return PUBLIC_PAGE_GROUPS;
    return PUBLIC_PAGE_GROUPS.map((g) => ({
      ...g,
      sections: g.sections.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          g.label.toLowerCase().includes(q),
      ),
    })).filter((g) => g.sections.length > 0);
  }, [isSearching, q]);

  const filteredDataItems = useMemo(() => {
    if (!isSearching) return DATA_ITEMS;
    return DATA_ITEMS.filter((i) => i.label.toLowerCase().includes(q));
  }, [isSearching, q]);

  const filteredParcoursItems = useMemo(() => {
    if (!isSearching) return PARCOURS_ITEMS;
    return PARCOURS_ITEMS.filter(
      (i) => i.label.toLowerCase().includes(q) || "parcours investissement".includes(q),
    );
  }, [isSearching, q]);

  const adminItems = useMemo(
    () => ADMIN_ITEMS.filter((item) => (item.need ? item.need(user) : true)),
    [user],
  );

  const dashboardVisible = !isSearching || "tableau de bord".includes(q) || "dashboard".includes(q);
  const pagesVisible = !isSearching || filteredPageGroups.length > 0 || "pages publiques".includes(q);
  const dataVisible = !isSearching || filteredDataItems.length > 0 || "données".includes(q);
  const parcoursVisible =
    !isSearching || filteredParcoursItems.length > 0 || "parcours".includes(q);

  const breadcrumbs = useMemo(() => {
    const raw = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
    const crumbs = [{ to: adminHomePath(), label: "CMS" }];
    let acc = "/admin";
    raw.forEach((seg) => {
      acc += "/" + seg;
      const to = seg === "parcours" ? "/admin/dashboard" : acc;
      crumbs.push({ to, label: SEG_LABEL[seg] || seg.replace(/-/g, " ") });
    });
    return crumbs;
  }, [pathname]);

  const userInitials = (user?.fullName || user?.username || "A").trim().slice(0, 2).toUpperCase();

  const onLogout = async () => {
    setUserMenuOpen(false);
    // OIDC logout clears BFF session + Keycloak SSO, then redirects to home.
    await logout();
  };

  const togglePageGroup = (id) => {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pagesExpanded = expandedSection === "pages" || isSearching;
  const dataExpanded = expandedSection === "data" || isSearching;
  const parcoursExpanded = expandedSection === "parcours" || isSearching;
  const adminExpanded = expandedSection === "admin" || isSearching;

  const hasActivePage = PUBLIC_PAGE_GROUPS.some((g) =>
    g.sections.some((s) => pathMatchesItem(pathname, s.to)),
  );
  const hasActiveData = DATA_ITEMS.some((i) => pathMatchesItem(pathname, i.to));
  const hasActiveParcours = PARCOURS_ITEMS.some((i) =>
    i.end ? pathname === i.to : pathMatchesItem(pathname, i.to),
  );

  return (
    <>
      <style>{LAYOUT_OVERRIDES}</style>
      <div className="gov-shell">
        <div className="gov-mobile-bar">
          <button
            type="button"
            className="gov-icon-btn gov-mobile-burger"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={20} strokeWidth={2} />
          </button>
          <div className="gov-mobile-brand">
            <span className="gov-mobile-brand-title">Invest Morocco</span>
            <span className="gov-mobile-brand-sub">CMS Administration</span>
          </div>
          <div className="gov-mobile-bar-spacer" aria-hidden="true" />
        </div>

        <button
          type="button"
          className={`gov-backdrop ${mobileSidebarOpen ? "show" : ""}`}
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Fermer le menu"
        />

        <aside
          className={`gov-sidebar ${mobileSidebarOpen ? "gov-sidebar-open" : ""}`}
          aria-label="Navigation principale"
        >
          <div className="gov-sidebar-mobile-head">
            <button
              type="button"
              className="gov-icon-btn"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Fermer"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>

          <header className="gov-brand">
            <Link to={adminHomePath()} className="gov-brand-link" title="Accueil CMS">
              <div className="gov-brand-icon">
                <Globe size={22} strokeWidth={2.2} />
              </div>
              <div className="gov-brand-text">
                <span className="gov-brand-title">Invest Morocco</span>
                <span className="gov-brand-sub">CMS Administration</span>
              </div>
            </Link>
          </header>

          <div className="gov-sidebar-search">
            <Search size={14} strokeWidth={2.5} className="gov-search-icon" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="gov-search-input"
            />
            <kbd className="gov-search-kbd">Ctrl+K</kbd>
          </div>

          <nav className="gov-nav" aria-label="Modules">
            {dashboardVisible && (
              <div className="gov-nav-section">
                <NavLink
                  to="/admin/dashboard"
                  end
                  className={({ isActive }) => `gov-nav-link ${isActive ? "active" : ""}`}
                  onClick={() => setMobileSidebarOpen(false)}
                >
                  <span className="gov-nav-icon">
                    <LayoutDashboard size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">Tableau de bord</span>
                </NavLink>
              </div>
            )}

            <div className="gov-nav-divider" />

            {pagesVisible && (
              <div className="gov-nav-section">
                <button
                  type="button"
                  className={`gov-nav-group-toggle ${pagesExpanded || hasActivePage ? "expanded" : ""}`}
                  onClick={() => setExpandedSection(pagesExpanded ? null : "pages")}
                >
                  <span className="gov-nav-icon">
                    <BookOpen size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">Pages publiques</span>
                  <ChevronDown
                    size={14}
                    strokeWidth={2.5}
                    className={`gov-nav-chevron ${pagesExpanded ? "rotated" : ""}`}
                  />
                </button>
                <div className={`gov-nav-children ${pagesExpanded ? "open" : ""}`}>
                  <div className="gov-nav-children-inner">
                    {filteredPageGroups.map((group) => {
                      const pageOpen = expandedPages.has(group.id) || isSearching;
                      const groupActive = group.sections.some((s) =>
                        pathMatchesItem(pathname, s.to),
                      );
                      return (
                        <div key={group.id} className="gov-nav-page-group">
                          <button
                            type="button"
                            className={`gov-nav-page-toggle ${pageOpen || groupActive ? "expanded" : ""}`}
                            onClick={() => togglePageGroup(group.id)}
                          >
                            <ChevronRight
                              size={12}
                              style={{
                                transform: pageOpen ? "rotate(90deg)" : "none",
                                transition: "transform 0.15s",
                              }}
                            />
                            {group.label}
                          </button>
                          {pageOpen ? (
                            group.sections.map((section) => (
                              <NavLink
                                key={section.to}
                                to={section.to}
                                end
                                className={({ isActive }) =>
                                  `gov-nav-link gov-nav-sublink gov-nav-section-link ${isActive ? "active" : ""}`
                                }
                                onClick={() => setMobileSidebarOpen(false)}
                              >
                                <span className="gov-nav-dot" />
                                <span className="gov-nav-label">{section.label}</span>
                              </NavLink>
                            ))
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {dataVisible && (
              <div className="gov-nav-section">
                <button
                  type="button"
                  className={`gov-nav-group-toggle ${dataExpanded || hasActiveData ? "expanded" : ""}`}
                  onClick={() => setExpandedSection(dataExpanded ? null : "data")}
                >
                  <span className="gov-nav-icon">
                    <Database size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">Données</span>
                  <ChevronDown
                    size={14}
                    strokeWidth={2.5}
                    className={`gov-nav-chevron ${dataExpanded ? "rotated" : ""}`}
                  />
                </button>
                <div className={`gov-nav-children ${dataExpanded ? "open" : ""}`}>
                  <div className="gov-nav-children-inner">
                    {filteredDataItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end
                        className={({ isActive }) =>
                          `gov-nav-link gov-nav-sublink ${isActive ? "active" : ""}`
                        }
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        <span className="gov-nav-dot" />
                        <span className="gov-nav-label">{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {parcoursVisible && (
              <div className="gov-nav-section">
                <button
                  type="button"
                  className={`gov-nav-group-toggle ${parcoursExpanded || hasActiveParcours ? "expanded" : ""}`}
                  onClick={() => setExpandedSection(parcoursExpanded ? null : "parcours")}
                >
                  <span className="gov-nav-icon">
                    <Route size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">Parcours investissement</span>
                  <ChevronDown
                    size={14}
                    strokeWidth={2.5}
                    className={`gov-nav-chevron ${parcoursExpanded ? "rotated" : ""}`}
                  />
                </button>
                <div className={`gov-nav-children ${parcoursExpanded ? "open" : ""}`}>
                  <div className="gov-nav-children-inner">
                    {filteredParcoursItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={Boolean(item.end)}
                        className={({ isActive }) =>
                          `gov-nav-link gov-nav-sublink ${isActive ? "active" : ""}`
                        }
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        <span className="gov-nav-dot" />
                        <span className="gov-nav-label">{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminItems.length > 0 && (
              <div className="gov-nav-section">
                <button
                  type="button"
                  className={`gov-nav-group-toggle ${adminExpanded ? "expanded" : ""}`}
                  onClick={() => setExpandedSection(adminExpanded ? null : "admin")}
                >
                  <span className="gov-nav-icon">
                    <Shield size={18} strokeWidth={2} />
                  </span>
                  <span className="gov-nav-label">Administration</span>
                  <ChevronDown
                    size={14}
                    strokeWidth={2.5}
                    className={`gov-nav-chevron ${adminExpanded ? "rotated" : ""}`}
                  />
                </button>
                <div className={`gov-nav-children ${adminExpanded ? "open" : ""}`}>
                  <div className="gov-nav-children-inner">
                    {adminItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end
                        className={({ isActive }) =>
                          `gov-nav-link gov-nav-sublink ${isActive ? "active" : ""}`
                        }
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        <span className="gov-nav-icon">
                          <Users size={16} strokeWidth={2} />
                        </span>
                        <span className="gov-nav-label">{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </nav>
        </aside>

        <main className="gov-main">
          <header className="gov-header">
            <div className="gov-header-left">
              <nav className="gov-breadcrumb" aria-label="Fil d'Ariane">
                {breadcrumbs.map((c, i) => (
                  <span key={`${c.to}-${i}`} className="gov-breadcrumb-item">
                    {i > 0 && (
                      <ChevronRight size={14} strokeWidth={2} className="gov-breadcrumb-sep" />
                    )}
                    {i < breadcrumbs.length - 1 ? (
                      <Link to={c.to} className="gov-breadcrumb-link">
                        {c.label}
                      </Link>
                    ) : (
                      <span className="gov-breadcrumb-current">{c.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            </div>

            <div className="gov-header-right">
              <Link to="/" className="gov-header-btn" title="Portail public">
                <Globe size={18} strokeWidth={2} />
              </Link>
              <div className="gov-header-divider" />
              <div className="gov-header-user-wrap" ref={userMenuRef}>
                <button
                  type="button"
                  className={`gov-header-user-trigger ${userMenuOpen ? "is-open" : ""}`}
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="dialog"
                  aria-label="Profil et déconnexion"
                >
                  <div className="gov-header-avatar">{userInitials}</div>
                  <div className="gov-header-user-info">
                    <span className="gov-header-user-name">{user?.fullName || user?.username}</span>
                    <span className="gov-header-user-role">{roleLabelFr(user?.role)}</span>
                  </div>
                  <ChevronDown
                    size={16}
                    strokeWidth={2}
                    className={`gov-header-user-chevron ${userMenuOpen ? "rotated" : ""}`}
                    aria-hidden
                  />
                </button>
                {userMenuOpen ? (
                  <div className="gov-header-user-dropdown" role="dialog" aria-label="Profil">
                    <div className="gov-header-dropdown-head">
                      <div className="gov-header-dropdown-avatar">{userInitials}</div>
                      <div className="gov-header-dropdown-ident">
                        <div className="gov-header-dropdown-name">
                          {user?.fullName || user?.username}
                        </div>
                        <div className="gov-header-dropdown-email">
                          {user?.email || "Courriel non communiqué"}
                        </div>
                        <div className="gov-header-dropdown-meta">{roleLabelFr(user?.role)}</div>
                      </div>
                    </div>
                    <div className="gov-header-dropdown-actions">
                      <button
                        type="button"
                        className="gov-btn-secondary gov-btn-sm gov-dropdown-logout"
                        onClick={onLogout}
                        style={{ width: "100%", display: "flex", justifyContent: "center" }}
                      >
                        Déconnexion
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          <div className="gov-content">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}
