import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "../admin/AuthContext";
import ProtectedRoute from "../admin/ProtectedRoute";
import LoginPage from "../pages/admin/auth/LoginPage";
import AdminLayout from "../pages/admin/AdminLayout";
import DashboardHome from "../pages/admin/DashboardHome";
import RagDocumentsPage from "../pages/admin/RagDocumentsPage";
import UsersListPage from "../pages/admin/users/UsersListPage";
import UserNewPage from "../pages/admin/users/UserNewPage";
import UserDetailPage from "../pages/admin/users/UserDetailPage";
import UserEditPage from "../pages/admin/users/UserEditPage";
import AccessDeniedPage, { AdminIndexRedirect } from "../pages/admin/AccessDeniedPage";
import {
  LandingHeroPage,
  LandingDestinationPage,
  LandingHistoiresPage,
  LandingEvenementsPage,
  OpportunitesHeroPage,
  OpportunitesPretPage,
  InfrastructureHeroPage,
  FinancementFiscaliteHeroPage,
  ReglementationHeroPage,
  EserviceHeroPage,
  AccordsHeroPage,
  SimulateurCharteHeroPage,
  SimulateurTpmeHeroPage,
} from "../pages/admin/entityPages";
import { DONNEES_SLUGS, DonneesPages } from "../pages/admin/donnees/index.jsx";
import {
  SecteurFichesListPage,
  SecteurFicheNewPage,
  SecteurFicheEditPage,
  SecteurFicheDetailPage,
  RegionFichesListPage,
  RegionFicheNewPage,
  RegionFicheEditPage,
  RegionFicheDetailPage,
} from "../pages/admin/fiches/index.jsx";
import RegionChiffresListPage from "../pages/admin/region-chiffres/RegionChiffresListPage";
import {
  RegionChiffresNewPage,
  RegionChiffresEditPage,
  RegionChiffresDetailPage,
} from "../pages/admin/region-chiffres/RegionChiffresFormPages";
import { PARCOURS_SLUGS, ParcoursPages } from "../pages/admin/parcours/index.jsx";
import "../styles/admin-entity.css";

function CmsLegacyRedirect() {
  const { pathname, search, hash } = useLocation();
  const target = pathname.replace(/^\/cms\b/, "/admin") + search + hash;
  return <Navigate to={target || "/admin/login"} replace />;
}

function AdminIndex() {
  const { user } = useAuth();
  return <AdminIndexRedirect user={user} />;
}

export function AdminRoutes() {
  const { pathname } = useLocation();
  const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/cms');
  if (!isAdminPath) return null;

  return (
    <AuthProvider>
      <Routes>
        <Route path="/cms/login" element={<Navigate to="/admin/login" replace />} />
        <Route path="/cms/*" element={<CmsLegacyRedirect />} />
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/access-denied" element={<AccessDeniedPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminIndex />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute permission="dashboard:read">
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="rag-documents"
            element={
              <ProtectedRoute permission="dashboard:read">
                <RagDocumentsPage />
              </ProtectedRoute>
            }
          />
          <Route path="users" element={<ProtectedRoute permission="users:read"><UsersListPage /></ProtectedRoute>} />
          <Route path="users/new" element={<ProtectedRoute permission="users:write"><UserNewPage /></ProtectedRoute>} />
          <Route path="users/:id" element={<ProtectedRoute permission="users:read"><UserDetailPage /></ProtectedRoute>} />
          <Route path="users/:id/edit" element={<ProtectedRoute permission="users:write"><UserEditPage /></ProtectedRoute>} />

          <Route path="pages/landing/hero" element={<LandingHeroPage />} />
          <Route path="pages/landing/destination" element={<LandingDestinationPage />} />
          <Route path="pages/landing/histoires" element={<LandingHistoiresPage />} />
          <Route path="pages/landing/evenements" element={<LandingEvenementsPage />} />
          <Route path="pages/opportunites/hero" element={<OpportunitesHeroPage />} />
          <Route path="pages/opportunites/pret-investir" element={<OpportunitesPretPage />} />
          <Route path="pages/secteur/details" element={<SecteurFichesListPage />} />
          <Route path="pages/secteur/details/new" element={<SecteurFicheNewPage />} />
          <Route path="pages/secteur/details/:id" element={<SecteurFicheDetailPage />} />
          <Route path="pages/secteur/details/:id/edit" element={<SecteurFicheEditPage />} />
          <Route path="pages/region/details" element={<RegionFichesListPage />} />
          <Route path="pages/region/details/new" element={<RegionFicheNewPage />} />
          <Route path="pages/region/details/:id" element={<RegionFicheDetailPage />} />
          <Route path="pages/region/details/:id/edit" element={<RegionFicheEditPage />} />
          <Route path="pages/region/chiffres" element={<RegionChiffresListPage />} />
          <Route path="pages/region/chiffres/new" element={<RegionChiffresNewPage />} />
          <Route path="pages/region/chiffres/:regionId" element={<RegionChiffresDetailPage />} />
          <Route path="pages/region/chiffres/:regionId/edit" element={<RegionChiffresEditPage />} />
          <Route path="pages/infrastructure/hero" element={<InfrastructureHeroPage />} />
          <Route path="pages/financement-fiscalite/hero" element={<FinancementFiscaliteHeroPage />} />
          <Route path="pages/financement/hero" element={<Navigate to="/admin/pages/financement-fiscalite/hero" replace />} />
          <Route path="pages/fiscalite/hero" element={<Navigate to="/admin/pages/financement-fiscalite/hero" replace />} />
          <Route path="pages/reglementation/hero" element={<ReglementationHeroPage />} />
          <Route path="pages/eservice/hero" element={<EserviceHeroPage />} />
          <Route path="pages/accords/hero" element={<AccordsHeroPage />} />
          <Route path="pages/simulateur-charte/hero" element={<SimulateurCharteHeroPage />} />
          <Route path="pages/simulateur-tpme/hero" element={<SimulateurTpmeHeroPage />} />

          <Route path="parcours" element={<Navigate to="/admin/dashboard" replace />} />
          {PARCOURS_SLUGS.flatMap((slug) => {
            const pages = ParcoursPages[slug];
            return [
              <Route key={`parcours-${slug}-list`} path={`parcours/${slug}`} element={<pages.List />} />,
              <Route key={`parcours-${slug}-new`} path={`parcours/${slug}/new`} element={<pages.New />} />,
              <Route key={`parcours-${slug}-detail`} path={`parcours/${slug}/:id`} element={<pages.Detail />} />,
              <Route key={`parcours-${slug}-edit`} path={`parcours/${slug}/:id/edit`} element={<pages.Edit />} />,
            ];
          })}

          {DONNEES_SLUGS.flatMap((slug) => {
            const pages = DonneesPages[slug];
            return [
              <Route key={`${slug}-list`} path={`data/${slug}`} element={<pages.List />} />,
              <Route key={`${slug}-new`} path={`data/${slug}/new`} element={<pages.New />} />,
              <Route key={`${slug}-detail`} path={`data/${slug}/:id`} element={<pages.Detail />} />,
              <Route key={`${slug}-edit`} path={`data/${slug}/:id/edit`} element={<pages.Edit />} />,
            ];
          })}
          <Route path="data/rapports" element={<Navigate to="/admin/data/rapports-reglementation" replace />} />

          <Route path="content" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="projets" element={<Navigate to="/admin/data/projets" replace />} />
          <Route path="regions" element={<Navigate to="/admin/data/regions" replace />} />
          <Route path="secteurs" element={<Navigate to="/admin/data/secteurs" replace />} />
          <Route path="accords" element={<Navigate to="/admin/data/accords" replace />} />
          <Route path="page-contents" element={<Navigate to="/admin/pages/landing/hero" replace />} />
          <Route path="secteur-contents" element={<Navigate to="/admin/pages/secteur/details" replace />} />
          <Route path="region-contents" element={<Navigate to="/admin/pages/region/details" replace />} />
          <Route path="organismes" element={<Navigate to="/admin/data/organisations" replace />} />
        </Route>
        <Route path="/admin/*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
