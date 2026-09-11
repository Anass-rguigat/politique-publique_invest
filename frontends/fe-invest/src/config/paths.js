/**
 * Centralized route paths — single source of truth for navigation and routing.
 * Use in Navbar, Link components, and route definitions.
 */

export const ROUTES = {
  HOME: '/',

  OPPORTUNITES: '/opportunites',
  REGIONS: '/regions',
  REGION: (slug) => `/regions/${slug}`,
  SECTEURS: '/secteurs',
  SECTEUR: (slug) => `/secteurs/${slug}`,
  GUIDE_PARCOURS: '/guide-parcours-investissement',

  CARTE_INTERACTIVE: '/carte-interactive',
  FONCIER: '/foncier',
  PROCEDURES_ADMINISTRATIVES: '/procedures-administratives',
  REGLEMENTATIONS: '/reglementations',
  E_SERVICES: '/e-services',

  FINANCEMENT_FISCALITE: '/financement-fiscalite',
  INCITATIONS: '/incitations',
  POLITIQUES_PROGRAMMES: '/politiques-programmes-publics',
  SIMULATEUR_CHARTE: '/simulateur-charte-investissement',
  SIMULATEUR_TPME: '/simulateur-prime-tpme',
  ACCORDS_CONVENTIONS: '/accords-conventions',

  CADRE_JURIDIQUE: '/cadre-juridique',
  NOUVELLES: '/nouvelles',
  AGENDA_EVENEMENTS: '/agenda-evenements',
  CONTACT: '/contact',
};
