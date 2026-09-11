/** Public portail API (Spring Boot) */
export const API_CONFIG = "api/portail/config";
export const API_RAPPORTS_INCITATION = "api/portail/rapports-incitation";
export const API_RAPPORTS_REGLEMENTATION = "api/portail/rapports-reglementation";
export const API_HERO_INFRASTRUCTURE = "api/portail/hero-infrastructure";
export const API_HERO_FISCALITE = "api/portail/pages/fiscalite/hero";
export const API_HERO_REGLEMENTATION = "api/portail/pages/reglementation/hero";
export const API_HERO_ESERVICES = "api/portail/pages/eservices/hero";
export const API_HERO_ACCORDS = "api/portail/pages/accords/hero";
export const API_HERO_FINANCEMENT = "api/portail/hero-financement";
export const API_HERO_CHARTE = "api/portail/pages/simulateur-charte/hero";
export const API_HERO_TPME = "api/portail/pages/simulateur-tpme/hero";
export const API_FISCALITE_SECTION = "api/portail/fiscalite-section-financement";
export const API_SOLUTIONS_BANCAIRES_LOOKUPS = "api/portail/bank-solutions/taxonomies";
export const API_SOLUTIONS_BANCAIRES_PRODUITS = "api/portail/bank-solutions/produits";
export const API_MECANISMES_LOOKUPS = "api/portail/mecanismes-financement/taxonomies";
export const API_MECANISMES_ITEMS = "api/portail/mecanismes-financement/items";
export const API_PARTENAIRES = "api/portail/partenaires";
export const API_REGLEMENTATIONS_DOCUMENTS = "api/portail/reglementations-documents";
export const API_OPPORTUNITES_STATS = "api/portail/opportunites/stats";
export const API_OPPORTUNITES_HERO = "api/portail/opportunites/hero";
export const API_ACCORDS_STATS = "api/portail/accords/stats";
export const API_ACCORDS_PAGE = "api/portail/accords/page";
export const API_ACCORDS_DATA = "api/portail/accords/data";

export const API_PROJETS = "api/portail/projets";
export const API_REGIONS = "api/portail/regions";
export const API_SECTEURS = "api/portail/secteurs";
export const API_SECTEURS_PROJETS = "api/portail/referentiels/secteurs-projets";
export const API_PALIER_INVESTISSEMENT = "api/portail/referentiels/paliers-investissement";
export const API_PALIER_EMPLOI = "api/portail/referentiels/paliers-emploi";
export const API_TYPES_ESERVICE = "api/portail/referentiels/types-eservice";
export const API_TYPES_INFRASTRUCTURE = "api/portail/referentiels/types-infra";
export const API_ORGANISATIONS = "api/portail/organisations";
export const API_FICHES_SECTEURS = "api/portail/fiches-secteurs";
export const API_FICHES_REGIONS = "api/portail/fiches-regions";
export const API_PAGE_ACCUEIL_HERO = "api/portail/pages/home/hero";
export const API_PAGE_ACCUEIL_DESTINATIONS = "api/portail/pages/home/destinations";
export const API_PAGE_ACCUEIL_HISTOIRES = "api/portail/pages/home/histoires";
export const API_PAGE_ACCUEIL_EVENEMENTS = "api/portail/pages/home/evenements";
export const API_OPPORTUNITES_PRET_INVESTIR = "api/portail/pages/opportunities/pret-investir";
export const API_ESERVICES = "api/portail/eservices";
export const API_INFRASTRUCTURES = "api/portail/infrastructures/all";

export const CHARTE_DATA = "api/data";
export const CHARTE_CALCULATE = "api/calculate";
export const CHARTE_HEALTH = "api/health";

export const TPME_DATA = "api/tpme/data";
export const TPME_CALCULATE = "api/tpme/calculate";

export const SIMULATEUR_HEALTH = "api/simulateur/health";
export const SIMULATEUR_QUESTIONS = "api/simulateur/questions";
export const SIMULATEUR_CALCULATE = "api/simulateur/calculate";

export const apiRegionChiffres = (regionId) =>
  `api/portail/pages/regions/${encodeURIComponent(regionId)}/chiffres`;
export const apiProjetsParSecteur = (id) =>
  `api/portail/projets/par-secteur/${encodeURIComponent(id)}`;
export const apiProjetsParRegion = (id) =>
  `api/portail/projets/par-region/${encodeURIComponent(id)}`;
export const apiProjetsCountSecteur = (id) =>
  `api/portail/projets/count-secteur/${encodeURIComponent(id)}`;
export const apiProjetsCountRegion = (id) =>
  `api/portail/projets/count-region/${encodeURIComponent(id)}`;
