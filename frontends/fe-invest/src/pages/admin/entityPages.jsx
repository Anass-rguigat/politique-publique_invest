import LandingHeroEditorPage from "./LandingHeroEditorPage";
import LandingDestinationEditorPage from "./LandingDestinationEditorPage";
import LandingHistoiresEditorPage from "./LandingHistoiresEditorPage";
import LandingEvenementsEditorPage from "./LandingEvenementsEditorPage";
import OpportunitesHeroEditorPage from "./OpportunitesHeroEditorPage";
import OpportunitesPretInvestirEditorPage from "./OpportunitesPretInvestirEditorPage";
import {
  SecteurFichesListPage,
  RegionFichesListPage,
} from "./fiches/index.jsx";
import RegionChiffresListPage from "./region-chiffres/RegionChiffresListPage";

// ── Pages publiques : accueil ──
export function LandingHeroPage() {
  return <LandingHeroEditorPage />;
}

export function LandingDestinationPage() {
  return <LandingDestinationEditorPage />;
}

export function LandingHistoiresPage() {
  return <LandingHistoiresEditorPage />;
}

export function LandingEvenementsPage() {
  return <LandingEvenementsEditorPage />;
}

// ── Pages publiques : opportunités ──
export function OpportunitesHeroPage() {
  return <OpportunitesHeroEditorPage />;
}

export function OpportunitesPretPage() {
  return <OpportunitesPretInvestirEditorPage />;
}

// ── Pages publiques : secteur / région ──
export function SecteurDetailsPage() {
  return <SecteurFichesListPage />;
}

export function RegionDetailsPage() {
  return <RegionFichesListPage />;
}

export function RegionChiffresPage() {
  return <RegionChiffresListPage />;
}

// ── Pages publiques : autres heroes (éditeurs dédiés) ──
export {
  InfrastructureHeroPage,
  FinancementFiscaliteHeroPage,
  ReglementationHeroPage,
  EserviceHeroPage,
  AccordsHeroPage,
  SimulateurCharteHeroPage,
  SimulateurTpmeHeroPage,
} from "./pageHeroEditors";

// ── Données métier (list + new/edit/detail) ──
export {
  DataRegionsPage,
  DataSecteursPage,
  DataBranchesPage,
  DataActivitesPage,
  DataProvincesPage,
  DataOrganismesPage,
  DataPaliersInvestissementPage,
  DataPaliersEmploiPage,
  DataProjetsPage,
  DataInfrastructuresPage,
  DataSolutionsBancairesPage,
  DataPartenairesPage,
  DataMecanismesPage,
  DataFiscalitePage,
  DataProceduresPage,
  DataRapportsReglementationPage,
  DataRapportsIncitationPage,
  DataEservicesPage,
  DataAccordsPage,
  DataPaysPage,
  DataTypesAccordPage,
  DataTypesReferentielPage,
  DataDocumentsReglementationPage,
} from "./donnees/index.jsx";
