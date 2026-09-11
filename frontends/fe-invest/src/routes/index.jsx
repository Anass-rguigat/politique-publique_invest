import { Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ROUTES } from '../config/paths';
import Layout from '../components/layouts/Layout';

import {
  LazyHomePage,
  LazyOpportunitesPage,
  LazyRegionDetailPage,
  LazySectorDetailPage,
  LazyCarteInteractivePage,
  LazyEServicesPage,
  LazySimulateurChartePage,
  LazySimulateurTpmePage,
  LazyAccordsConventionsPage,
  LazyComingSoonPage,
  LazyIncitationsPage,
  LazyFinancementFiscalitePage,
  LazyReglementationsPage,
  LazyParcoursInvestissementPage,
} from './lazyPages';

/**
 * Route-level fallback:
 * We intentionally render nothing here so pages can show their own skeleton loaders
 * (and we avoid a global spinner during navigation).
 */
function PageFallback() {
  return null;
}

/** Legacy /cms URLs are handled by AdminRoutes. */
function PublicFallbackRedirect() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin') || pathname.startsWith('/cms')) return null;
  return <Navigate to={ROUTES.HOME} replace />;
}

/**
 * Routes with lazy-loaded pages. Initial bundle stays small; each page loads on demand.
 */
export function AppRoutes() {
  const { pathname } = useLocation();
  const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/cms');
  if (isAdminPath) return null;

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route index element={<Layout><LazyHomePage /></Layout>} />
        <Route path={ROUTES.OPPORTUNITES} element={<Layout><LazyOpportunitesPage /></Layout>} />
        <Route path="/regions/:slug" element={<Layout><LazyRegionDetailPage /></Layout>} />
        <Route path="/secteurs/:slug" element={<Layout><LazySectorDetailPage /></Layout>} />
        <Route path={ROUTES.CARTE_INTERACTIVE} element={<Layout><LazyCarteInteractivePage /></Layout>} />
        <Route path={ROUTES.E_SERVICES} element={<Layout><LazyEServicesPage /></Layout>} />
        <Route path={ROUTES.SIMULATEUR_CHARTE} element={<Layout><LazySimulateurChartePage /></Layout>} />
        <Route path={ROUTES.SIMULATEUR_TPME} element={<Layout><LazySimulateurTpmePage /></Layout>} />
        <Route path={ROUTES.ACCORDS_CONVENTIONS} element={<Layout><LazyAccordsConventionsPage /></Layout>} />
        <Route path={ROUTES.INCITATIONS} element={<Layout><LazyIncitationsPage /></Layout>} />
        <Route path={ROUTES.FINANCEMENT_FISCALITE} element={<Layout><LazyFinancementFiscalitePage /></Layout>} />
        <Route path={ROUTES.REGLEMENTATIONS} element={<Layout><LazyReglementationsPage /></Layout>} />
        <Route path={ROUTES.GUIDE_PARCOURS} element={<Layout><LazyParcoursInvestissementPage /></Layout>} />
        <Route path={ROUTES.FONCIER} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path={ROUTES.PROCEDURES_ADMINISTRATIVES} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path={ROUTES.POLITIQUES_PROGRAMMES} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path={ROUTES.CADRE_JURIDIQUE} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path={ROUTES.NOUVELLES} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path={ROUTES.AGENDA_EVENEMENTS} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path={ROUTES.CONTACT} element={<Layout><LazyComingSoonPage /></Layout>} />
        <Route path="*" element={<PublicFallbackRedirect />} />
      </Routes>
    </Suspense>
  );
}
