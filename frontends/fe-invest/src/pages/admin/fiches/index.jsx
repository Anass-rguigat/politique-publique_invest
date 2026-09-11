import FicheListPage from "./FicheListPage";
import FicheNewPage from "./FicheNewPage";
import FicheEditPage from "./FicheEditPage";
import FicheDetailPage from "./FicheDetailPage";

const SECTEUR = {
  title: "Détails secteur",
  subtitle: "Pages secteurs — hero, statistiques et lien vers le référentiel secteur.",
  endpoint: "fiches-secteurs",
  basePath: "/admin/pages/secteur/details",
  parentField: "secteurId",
  parentLabel: "Secteur",
  parentLookup: "secteurs",
  parentColumnLabel: "Secteur",
};

const REGION = {
  title: "Détails région",
  subtitle: "Pages régions — hero, statistiques et lien vers le référentiel région.",
  endpoint: "fiches-regions",
  basePath: "/admin/pages/region/details",
  parentField: "regionId",
  parentLabel: "Région",
  parentLookup: "regions",
  parentColumnLabel: "Région",
};

export function SecteurFichesListPage() {
  return <FicheListPage {...SECTEUR} />;
}
export function SecteurFicheNewPage() {
  return <FicheNewPage {...SECTEUR} />;
}
export function SecteurFicheEditPage() {
  return <FicheEditPage {...SECTEUR} />;
}
export function SecteurFicheDetailPage() {
  return <FicheDetailPage {...SECTEUR} />;
}

export function RegionFichesListPage() {
  return <FicheListPage {...REGION} />;
}
export function RegionFicheNewPage() {
  return <FicheNewPage {...REGION} />;
}
export function RegionFicheEditPage() {
  return <FicheEditPage {...REGION} />;
}
export function RegionFicheDetailPage() {
  return <FicheDetailPage {...REGION} />;
}
