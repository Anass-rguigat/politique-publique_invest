/**
 * Lazy-loaded page components. Reduces initial bundle; each route loads on demand.
 * Production-ready: fast first load, scalable.
 */
import { lazy } from 'react';

export const LazyHomePage = lazy(() => import('../features/home/HomePage'));
export const LazyOpportunitesPage = lazy(() => import('../features/opportunities/OpportunitesPage'));
export const LazyRegionDetailPage = lazy(() => import('../features/regions/RegionDetailPage'));
export const LazySectorDetailPage = lazy(() => import('../features/secteurs/SectorDetailPage'));
export const LazyCarteInteractivePage = lazy(() => import('../features/carte-interactive/CarteInteractivePage'));
export const LazyEServicesPage = lazy(() => import('../features/e-services/EServicesPage'));
export const LazySimulateurChartePage = lazy(() => import('../features/simulateur-charte/SimulateurChartePage'));
export const LazySimulateurTpmePage = lazy(() => import('../features/simulateur-tpme/SimulateurTpmePage'));
export const LazyAccordsConventionsPage = lazy(() => import('../features/accords-conventions/AccordsConventionsPage'));
export const LazyComingSoonPage = lazy(() => import('../features/coming-soon/ComingSoonPage'));
export const LazyIncitationsPage = lazy(() => import('../features/incitations/IncitationsPage'));
export const LazyFinancementFiscalitePage = lazy(() => import('../features/financement-fiscalite/FinancementFiscalitePage'));
export const LazyReglementationsPage = lazy(() => import('../features/reglementations/ReglementationsPage'));
export const LazyParcoursInvestissementPage = lazy(() => import('../features/parcours-investissement/ParcoursInvestissementPage'));
