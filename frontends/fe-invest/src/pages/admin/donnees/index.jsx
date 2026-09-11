import DonneesListPage from "./DonneesListPage";
import { DonneesDetailPage, DonneesEditPage, DonneesNewPage } from "./DonneesFormPages";
import { DONNEES_CONFIGS, DONNEES_SLUGS } from "./configs";

function bind(Page, config) {
  return function BoundPage() {
    return <Page {...config} />;
  };
}

export { DONNEES_CONFIGS, DONNEES_SLUGS };

export function makeDonneesPages(slug) {
  const config = DONNEES_CONFIGS[slug];
  if (!config) throw new Error(`Unknown donnees slug: ${slug}`);
  return {
    List: bind(DonneesListPage, config),
    New: bind(DonneesNewPage, config),
    Edit: bind(DonneesEditPage, config),
    Detail: bind(DonneesDetailPage, config),
  };
}

/** Pre-bound page components for all DATA_ITEMS */
export const DonneesPages = Object.fromEntries(
  DONNEES_SLUGS.map((slug) => [slug, makeDonneesPages(slug)])
);

export function DataRegionsPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.regions} />;
}
export function DataSecteursPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.secteurs} />;
}
export function DataBranchesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.branches} />;
}
export function DataActivitesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.activites} />;
}
export function DataProvincesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.provinces} />;
}
export function DataOrganismesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.organisations} />;
}
export function DataPaliersInvestissementPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["paliers-investissement"]} />;
}
export function DataPaliersEmploiPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["paliers-emploi"]} />;
}
export function DataProjetsPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.projets} />;
}
export function DataInfrastructuresPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.infrastructures} />;
}
export function DataSolutionsBancairesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["solutions-bancaires"]} />;
}
export function DataPartenairesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.partenaires} />;
}
export function DataMecanismesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.mecanismes} />;
}
export function DataFiscalitePage() {
  return <DonneesListPage {...DONNEES_CONFIGS.fiscalite} />;
}
export function DataProceduresPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.procedures} />;
}
export function DataRapportsReglementationPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["rapports-reglementation"]} />;
}
export function DataRapportsIncitationPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["rapports-incitation"]} />;
}
export function DataEservicesPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.eservices} />;
}
export function DataAccordsPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.accords} />;
}
export function DataPaysPage() {
  return <DonneesListPage {...DONNEES_CONFIGS.pays} />;
}
export function DataTypesAccordPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["types-accord"]} />;
}
export function DataTypesReferentielPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["types-referentiel"]} />;
}
export function DataDocumentsReglementationPage() {
  return <DonneesListPage {...DONNEES_CONFIGS["documents-reglementation"]} />;
}
