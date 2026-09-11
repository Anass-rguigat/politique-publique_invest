import {
  MapPin,
  Layers,
  FolderKanban,
  MapPinned,
  Landmark,
  Building2,
  Banknote,
  Handshake,
  Cog,
  Scale,
  FileText,
  BookOpen,
  Laptop,
  Globe,
} from "lucide-react";
import { mediaUrl } from "../../../admin/media";
import { F, S } from "./entityHelpers";

const PROVINCE_CATEGORIES = [
  { id: "A", label: "A" },
  { id: "B", label: "B" },
  { id: "HORS", label: "HORS" },
];

function imgCol(pathKey, label = "Image") {
  return {
    key: pathKey,
    label,
    render: (item) =>
      item[pathKey] ? (
        <img
          src={mediaUrl(item[pathKey])}
          alt=""
          style={{ height: 36, maxWidth: 120, objectFit: "cover", borderRadius: 6 }}
        />
      ) : (
        "—"
      ),
  };
}

function pdfCol(pathKey, label = "PDF") {
  return {
    key: pathKey,
    label,
    render: (item) =>
      item[pathKey] ? (
        <a
          href={mediaUrl(item[pathKey])}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#00402f", fontWeight: 600, textDecoration: "none" }}
        >
          Voir PDF
        </a>
      ) : (
        "—"
      ),
  };
}

/** All Données entity configs (Users-style CRUD). shapeIso intentionally omitted. */
export const DONNEES_CONFIGS = {
  regions: {
    slug: "regions",
    title: "Régions",
    description:
      "Référentiel régions — nom, slug, code carte et géométrie. Pilotent toutes les cartes ; modifiables sans redéploiement.",
    endpoint: "regions",
    basePath: "/admin/data/regions",
    labelField: "name",
    Icon: MapPin,
    columns: [
      { key: "label", label: "Nom", render: (item) => item.name || "—" },
      { key: "slug", label: "Slug", render: (item) => item.slug || "—" },
      { key: "shapeIso", label: "Code carte", render: (item) => item.shapeIso || "—" },
      { key: "mapOrder", label: "N° carte", render: (item) => item.mapOrder ?? "—" },
    ],
    fields: [
      F("name", "Nom"),
      F("slug", "Slug", "text", {
        hint: "Identifiant URL (ex. casablanca-settat). Utilisé par les cartes et les fiches.",
      }),
      F("shapeIso", "Code carte (shape ISO)", "text", {
        hint: "Lien TopoJSON, ex. MA-01 … MA-12. Obligatoire pour afficher la région sur la carte.",
      }),
      F("mapOrder", "Numéro sur la carte", "number", {
        hint: "Ordre d’affichage du numéro sur la carte (1, 2, 3…).",
      }),
      F("geometryJson", "Géométrie GeoJSON", "textarea", {
        rows: 8,
        hint:
          "Récupérez les contours de la région sur https://data.humdata.org/dataset/geoboundaries-admin-boundaries-for-morocco puis collez ici la forme de cette région uniquement.",
      }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({
      name: "",
      slug: "",
      shapeIso: "",
      mapOrder: null,
      geometryJson: "",
      published: true,
    }),
  },
  secteurs: {
    slug: "secteurs",
    title: "Secteurs",
    description: "Référentiel secteurs (affichage public, Charte, TPME, tourisme).",
    endpoint: "secteurs",
    basePath: "/admin/data/secteurs",
    labelField: "name",
    Icon: Layers,
    fields: [
      F("name", "Nom"),
      F("slug", "Slug"),
      F("tourisme", "Tourisme", "checkbox", {
        aliases: ["isTourisme", "is_tourisme"],
        hint: "Règle métier TPME (comme MVP) : abaisse le ratio emplois/MDH à 1,0 (sinon 1,5). Aucun filtre sur le nom du secteur. Pour apparaître dans TPME : cochez aussi « Prime TPME » + « Publié ».",
      }),
      F("primeChart", "Prime Charte", "checkbox", {
        hint: "Dans le simulateur Charte : tous les secteurs publiés apparaissent. Coché = +5 % de prime sectorielle ; décoché = toujours listé mais à 0 %.",
      }),
      F("primeTpme", "Prime TPME", "checkbox", {
        hint: "Inclut le secteur dans la liste du simulateur TPME (cascade branches / activités). Indépendant du nom.",
      }),
      F("published", "Publié", "checkbox", {
        hint: "Obligatoire pour apparaître dans les simulateurs (Charte / TPME).",
      }),
    ],
    emptyItem: () => ({
      name: "",
      slug: "",
      tourisme: false,
      primeChart: false,
      primeTpme: false,
      published: true,
    }),
  },
  branches: {
    slug: "branches",
    title: "Branches",
    description: "Branches liées à un secteur TPME — cascade simulateur TPME (secteur → branche → activité).",
    endpoint: "branches",
    basePath: "/admin/data/branches",
    labelField: "title",
    Icon: Layers,
    columns: [
      { key: "label", label: "Branche", render: (item) => item.title || item.id },
      {
        key: "secteur",
        label: "Secteur",
        render: (item, ctx) => {
          const id = item.secteurId;
          const lk = ctx?.lookups || {};
          const hit = (lk.secteursTpme || lk.secteurs || []).find((o) => String(o.id) === String(id));
          return hit?.label || id || "—";
        },
      },
    ],
    fields: [
      F("title", "Nom"),
      F("secteurId", "Secteur", "select", {
        lookup: "secteursTpme",
        required: true,
        hint: "Le secteur doit avoir « Prime TPME » pour apparaître dans le simulateur.",
      }),
      F("published", "Publié", "checkbox", {
        hint: "Obligatoire pour apparaître dans le simulateur TPME.",
      }),
    ],
    emptyItem: () => ({ title: "", secteurId: "", published: true }),
  },
  activites: {
    slug: "activites",
    title: "Activités",
    description: "Activités liées à une branche — cascade simulateur TPME (secteur → branche → activité, +10 % si sélectionnée).",
    endpoint: "activites",
    basePath: "/admin/data/activites",
    labelField: "title",
    Icon: Layers,
    columns: [
      { key: "label", label: "Activité", render: (item) => item.title || item.id },
      {
        key: "branche",
        label: "Branche",
        render: (item, ctx) => {
          const id = item.brancheId;
          const hit = (ctx?.lookups?.branches || []).find((o) => String(o.id) === String(id));
          return hit?.label || id || "—";
        },
      },
    ],
    fields: [
      F("title", "Nom"),
      F("brancheId", "Branche", "select", {
        lookup: "branches",
        required: true,
        hint: "Assignez une branche : l’activité s’affiche sous cette branche dans le simulateur TPME.",
      }),
      F("published", "Publié", "checkbox", {
        hint: "Obligatoire pour apparaître dans le simulateur TPME.",
      }),
    ],
    emptyItem: () => ({ title: "", brancheId: "", published: true }),
  },
  provinces: {
    slug: "provinces",
    title: "Provinces",
    description: "Provinces / préfectures (catégorie + région) — Charte & TPME.",
    endpoint: "provinces",
    basePath: "/admin/data/provinces",
    labelField: "title",
    Icon: MapPinned,
    fields: [
      F("title", "Nom"),
      F("categorie", "Catégorie", "select", { options: PROVINCE_CATEGORIES, required: true }),
      F("regionId", "Région", "select", { lookup: "regions", required: true }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", categorie: "A", regionId: "", published: true }),
  },
  "metiers-avenir": {
    slug: "metiers-avenir",
    title: "Métiers d'avenir",
    description: "Référentiel métiers d'avenir (prime Charte +3 %).",
    endpoint: "metiers-avenir",
    basePath: "/admin/data/metiers-avenir",
    labelField: "name",
    Icon: Cog,
    fields: [
      F("name", "Nom"),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ name: "", published: true }),
  },
  organisations: {
    slug: "organisations",
    title: "Organismes",
    description: "Organismes associés aux projets d'investissement.",
    endpoint: "organisations",
    basePath: "/admin/data/organisations",
    Icon: Landmark,
    fields: [
      F("title", "Titre"),
      F("contact", "Contact"),
      F("email", "Email"),
      F("numTel", "Téléphone"),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true }),
  },
  "paliers-investissement": {
    slug: "paliers-investissement",
    title: "Paliers investissement",
    description: "Paliers d'investissement des projets.",
    endpoint: "paliers-investissement",
    basePath: "/admin/data/paliers-investissement",
    labelField: "name",
    Icon: Layers,
    fields: [F("name", "Libellé"), F("published", "Publié", "checkbox")],
    emptyItem: () => ({ name: "", published: true }),
  },
  "paliers-emploi": {
    slug: "paliers-emploi",
    title: "Paliers emploi",
    description: "Paliers d'emplois des projets.",
    endpoint: "paliers-emploi",
    basePath: "/admin/data/paliers-emploi",
    labelField: "name",
    Icon: Layers,
    fields: [F("name", "Libellé"), F("published", "Publié", "checkbox")],
    emptyItem: () => ({ name: "", published: true }),
  },
  projets: {
    slug: "projets",
    title: "Projets d'investissement",
    description: "Projets d'investissement affichés sur la page Opportunités.",
    endpoint: "projets",
    basePath: "/admin/data/projets",
    labelField: "intituleProjet",
    Icon: FolderKanban,
    columns: [
      { key: "label", label: "Projet", render: (item) => item.intituleProjet || item.referenceProjet || item.id },
      {
        key: "region",
        label: "Région",
        render: (item, ctx) => {
          const id = item.regionId;
          const hit = (ctx?.lookups?.regions || []).find((o) => String(o.id) === String(id));
          return hit?.label || id || "—";
        },
      },
      {
        key: "secteur",
        label: "Secteur",
        render: (item, ctx) => {
          const id = item.secteurId;
          const hit = (ctx?.lookups?.secteurs || []).find((o) => String(o.id) === String(id));
          return hit?.label || item.libelleSecteur || id || "—";
        },
      },
    ],
    fields: [
      S("Identification"),
      F("referenceProjet", "Référence"),
      F("intituleProjet", "Intitulé"),
      F("description", "Description", "textarea"),
      F("etatDisponibiliteProjet", "État de disponibilité"),
      S("Localisation & rattachements"),
      F("regionId", "Région", "select", {
        lookup: "regions",
        clears: ["provinceId"],
      }),
      F("provinceId", "Province", "select", {
        lookup: "provinces",
        dependsOn: "regionId",
      }),
      F("secteurId", "Secteur", "select", {
        lookup: "secteurs",
      }),
      F("organisationId", "Organisme source", "select", {
        lookup: "organisations",
      }),
      F("palierInvestissementId", "Palier investissement", "select", {
        lookup: "paliersInvestissement",
      }),
      F("palierEmploisId", "Palier emplois", "select", {
        lookup: "paliersEmploi",
      }),
      S("Secteur & produit"),
      F("libelleSecteur", "Libellé secteur (texte libre)"),
      F("sousSecteur", "Sous-secteur"),
      F("produitService", "Produit / service"),
      F("codeSh", "Code SH"),
      S("Business case"),
      F("opportunite", "Opportunité", "textarea"),
      F("clientsCible", "Clients cibles", "textarea"),
      F("analyseSectorielle", "Analyse sectorielle", "textarea"),
      F("caractereInnovant", "Caractère innovant", "textarea"),
      F("marcheVise", "Marché visé", "textarea"),
      S("Financier"),
      F("montantInvestissement", "Montant investissement"),
      F("caInvestissement", "CA investissement"),
      F("margeBrute", "Marge brute"),
      F("estimationTriMoyenPct", "TRI moyen %"),
      F("delaiRoi", "Délai ROI"),
      F("ebe", "EBE"),
      F("ebitda", "EBITDA"),
      F("indicateurType", "Type indicateur"),
      F("indicateurValeur", "Valeur indicateur"),
      S("Foncier"),
      F("statutFoncier", "Statut foncier"),
      F("typeFoncier", "Type foncier"),
      F("disponibiliteFoncier", "Disponibilité foncier"),
      F("superficieM2Ha", "Superficie (m²/ha)"),
      S("Production & supply chain"),
      F("imports", "Imports", "textarea"),
      F("principauxPaysImportationMaroc", "Pays d'importation", "textarea"),
      F("capaciteProductionAnnuelle", "Capacité production annuelle", "textarea"),
      F("fournisseursPotentiels", "Fournisseurs potentiels", "textarea"),
      F("equipementsNecessaires", "Équipements nécessaires", "textarea"),
      F("principauxIntrants", "Principaux intrants", "textarea"),
      S("Soutien & conformité"),
      F("partiesPrenantes", "Parties prenantes", "textarea"),
      F("subventions", "Subventions", "textarea"),
      F("aideFormation", "Aide à la formation", "textarea"),
      F("programmeFinancement", "Programme financement", "textarea"),
      F("normeCertificatSavoirFaire", "Normes / certificats", "textarea"),
      F("connexionInfrastructures", "Connexion infrastructures", "textarea"),
      F("etapesClesRealisation", "Étapes clés", "textarea"),
      F("commentaires", "Commentaires", "textarea"),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({
      referenceProjet: "",
      intituleProjet: "",
      regionId: "",
      provinceId: "",
      secteurId: "",
      organisationId: "",
      palierInvestissementId: "",
      palierEmploisId: "",
      published: true,
    }),
  },
  infrastructures: {
    slug: "infrastructures",
    title: "Infrastructures",
    description: "Infrastructures — cartes et liste.",
    endpoint: "sections-page",
    basePath: "/admin/data/infrastructures",
    lockPageType: "INFRASTRUCTURE",
    pageTypeFilter: "INFRASTRUCTURE",
    Icon: Building2,
    columns: [
      { key: "label", label: "Libellé", render: (item) => item.title || "—" },
      imgCol("fichierImage"),
    ],
    fields: [
      F("title", "Titre"),
      F("description", "Description", "textarea"),
      F("fichierImage", "Image", "image", { pathKey: "fichierImage", imageKey: "fichierImagePreview" }),
      F("website", "URL"),
      F("typeInfraId", "Type infrastructure", "select", { lookup: "typeInfra" }),
      F("regionId", "Région", "select", { lookup: "regions" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true, pageType: "INFRASTRUCTURE" }),
  },
  "solutions-bancaires": {
    slug: "solutions-bancaires",
    title: "Solutions bancaires",
    description: "Produits financiers affichés sur la page Financement & fiscalité.",
    endpoint: "solutions-bancaires",
    basePath: "/admin/data/solutions-bancaires",
    Icon: Banknote,
    fields: [
      F("title", "Titre"),
      F("description", "Description", "textarea"),
      F("institutionId", "Institution bancaire", "select", { lookup: "institutionBancaire" }),
      F("produitBancaireId", "Produit bancaire", "select", { lookup: "produitBancaire" }),
      F("typeBanqueId", "Type de banque", "select", { lookup: "typeBanque" }),
      F("typeProduitId", "Type de produit bancaire", "select", { lookup: "typeProduitBancaire" }),
      F("linkUri", "Lien URL"),
      F("fichierImage", "Image", "image", { pathKey: "fichierImage", imageKey: "fichierImagePreview" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true }),
  },
  partenaires: {
    slug: "partenaires",
    title: "Partenaires",
    description: "Partenaires institutionnels.",
    endpoint: "partenaires",
    basePath: "/admin/data/partenaires",
    Icon: Handshake,
    columns: [
      { key: "label", label: "Libellé", render: (item) => item.title || "—" },
      {
        key: "logo",
        label: "Logo",
        render: (item) =>
          item.logoUri ? (
            <img
              src={mediaUrl(item.logoUri)}
              alt=""
              style={{ height: 36, maxWidth: 120, objectFit: "contain" }}
            />
          ) : (
            "—"
          ),
      },
    ],
    fields: [
      F("title", "Titre"),
      F("linkUrl", "URL partenaire"),
      F("logoUri", "Logo", "image", { pathKey: "logoUri", imageKey: "logoPreview" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true }),
  },
  mecanismes: {
    slug: "mecanismes",
    title: "Mécanismes de financement",
    description: "Mécanismes de financement.",
    endpoint: "mecanismes",
    basePath: "/admin/data/mecanismes",
    Icon: Cog,
    fields: [
      F("title", "Titre"),
      F("description", "Description", "textarea"),
      F("fileUri", "Document (PDF)", "file", { pathKey: "fileUri" }),
      F("typeSoutienIds", "Types de soutien", "multiselect", { lookup: "typeSoutien" }),
      F("typeOrganismeIds", "Types d'organisme", "multiselect", { lookup: "typeOrganisme" }),
      F("cibleNormaliseIds", "Cibles normalisées", "multiselect", { lookup: "cibleNormalise" }),
      F("organismeIds", "Organismes", "multiselect", { lookup: "organismeMecanisme" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({
      title: "",
      typeSoutienIds: [],
      typeOrganismeIds: [],
      cibleNormaliseIds: [],
      organismeIds: [],
      published: true,
    }),
  },
  fiscalite: {
    slug: "fiscalite",
    title: "Fiscalité",
    description: "Section fiscalité financement.",
    endpoint: "sections-page",
    basePath: "/admin/data/fiscalite",
    lockPageType: "FISCALITE_SECTION",
    pageTypeFilter: "FISCALITE_SECTION",
    Icon: Scale,
    fields: [
      F("title", "Titre"),
      F("description", "Description", "textarea"),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true, pageType: "FISCALITE_SECTION" }),
  },
  procedures: {
    slug: "procedures",
    title: "Procédures administratives",
    description: "Procédures de réglementation.",
    endpoint: "procedures",
    basePath: "/admin/data/procedures",
    Icon: FileText,
    fields: [F("title", "Titre"), F("published", "Publié", "checkbox")],
    emptyItem: () => ({ title: "", published: true }),
  },
  "rapports-reglementation": {
    slug: "rapports-reglementation",
    title: "Rapports & publications — Réglementation",
    description: "Rapports affichés sur la page Réglementation.",
    endpoint: "rapports-reglementation",
    basePath: "/admin/data/rapports-reglementation",
    Icon: BookOpen,
    columns: [
      { key: "label", label: "Titre", render: (item) => item.title || "—" },
      pdfCol("fileUri"),
    ],
    fields: [
      F("title", "Titre"),
      F("subtitle", "Sous-titre"),
      F("fileUri", "Document (PDF)", "file", { pathKey: "fileUri" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true }),
  },
  "rapports-incitation": {
    slug: "rapports-incitation",
    title: "Rapports & publications — Incitation",
    description: "Rapports affichés sur la page Incitations.",
    endpoint: "rapports-incitation",
    basePath: "/admin/data/rapports-incitation",
    Icon: BookOpen,
    columns: [
      { key: "label", label: "Titre", render: (item) => item.title || "—" },
      imgCol("fichierImage"),
      pdfCol("fileUri"),
    ],
    fields: [
      F("title", "Titre"),
      F("subtitle", "Sous-titre"),
      F("fileUri", "Document (PDF)", "file", { pathKey: "fileUri" }),
      F("fichierImage", "Image de couverture", "image", {
        pathKey: "fichierImage",
        imageKey: "fichierImagePreview",
      }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true }),
  },
  eservices: {
    slug: "eservices",
    title: "E-services",
    description: "Catalogue e-services.",
    endpoint: "sections-page",
    basePath: "/admin/data/eservices",
    lockPageType: "ESERVICE",
    pageTypeFilter: "ESERVICE",
    Icon: Laptop,
    fields: [
      F("title", "Titre"),
      F("description", "Description", "textarea"),
      F("linkUri", "Lien"),
      F("typeEserviceId", "Type e-service", "select", { lookup: "typeEservice" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", published: true, pageType: "ESERVICE" }),
  },
  accords: {
    slug: "accords",
    title: "Accords internationaux",
    description: "Accords internationaux.",
    endpoint: "accords",
    basePath: "/admin/data/accords",
    Icon: Globe,
    columns: [
      { key: "label", label: "Titre", render: (item) => item.title || "—" },
      pdfCol("lienUri"),
    ],
    fields: [
      F("title", "Titre"),
      F("description", "Description", "textarea"),
      F("paysId", "Pays", "select", { lookup: "pays" }),
      F("typeAccordId", "Type d'accord", "select", { lookup: "typeAccords" }),
      F("lienUri", "Document (PDF)", "file", { pathKey: "lienUri" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", description: "", published: true }),
  },
  pays: {
    slug: "pays",
    title: "Pays",
    description: "Référentiel pays pour les accords.",
    endpoint: "pays",
    basePath: "/admin/data/pays",
    labelField: "name",
    Icon: Globe,
    fields: [
      F("name", "Nom"),
      F("code", "Code"),
      F("iso2", "ISO2"),
      F("iso3", "ISO3"),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ name: "", code: "", iso2: "", iso3: "", published: true }),
  },
  "types-accord": {
    slug: "types-accord",
    title: "Types d'accord",
    description: "Types d'accords internationaux.",
    endpoint: "types-accord",
    basePath: "/admin/data/types-accord",
    labelField: "name",
    Icon: FileText,
    fields: [F("name", "Nom"), F("published", "Publié", "checkbox")],
    emptyItem: () => ({ name: "", published: true }),
  },
  "types-referentiel": {
    slug: "types-referentiel",
    title: "Types référentiel",
    description: "E-service, infrastructure, filtres mécanismes et solutions bancaires.",
    endpoint: "types-referentiel",
    basePath: "/admin/data/types-referentiel",
    labelField: "name",
    Icon: Cog,
    columns: [
      { key: "label", label: "Libellé", render: (item) => item.name || "—" },
      {
        key: "groupe",
        label: "Groupe",
        render: (item, ctx) => {
          const hit = (ctx?.lookups?.referentielGroupes || []).find(
            (o) => String(o.id) === String(item.groupe),
          );
          return hit?.label || item.groupe || "—";
        },
      },
      {
        key: "published",
        label: "Statut",
        render: (item) =>
          item.published !== false ? (
            <span className="p1l-badge p1l-badge--ok">Publié</span>
          ) : (
            <span className="p1l-badge p1l-badge--muted">Brouillon</span>
          ),
      },
    ],
    listFilters: [
      {
        key: "groupe",
        label: "Groupe",
        allLabel: "Tous les groupes",
        lookup: "referentielGroupes",
        groups: [
          { id: "eservice", label: "E-service", ids: ["TYPE_ESERVICE"] },
          { id: "infra", label: "Infrastructure", ids: ["TYPE_INFRASTRUCTURE"] },
          {
            id: "mecanismes",
            label: "Filtres mécanismes",
            ids: ["TYPE_SOUTIEN", "TYPE_ORGANISME", "CIBLE_NORMALISE", "ORGANISME"],
          },
          {
            id: "bancaires",
            label: "Solutions bancaires",
            ids: [
              "INSTITUTION_BANCAIRE",
              "PRODUIT_BANCAIRE",
              "TYPE_BANQUE",
              "TYPE_PRODUIT_BANCAIRE",
            ],
          },
        ],
      },
    ],
    fields: [
      F("name", "Nom"),
      F("groupe", "Groupe", "select", { lookup: "referentielGroupes" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ name: "", groupe: "TYPE_ESERVICE", published: true }),
  },
  "documents-reglementation": {
    slug: "documents-reglementation",
    title: "Documents réglementation",
    description: "Documents requis par procédure.",
    endpoint: "documents-reglementation",
    basePath: "/admin/data/documents-reglementation",
    Icon: FileText,
    columns: [
      { key: "label", label: "Titre", render: (item) => item.title || "—" },
      pdfCol("fichierUri"),
    ],
    fields: [
      F("title", "Titre"),
      F("fichierUri", "Document (PDF)", "file", { pathKey: "fichierUri" }),
      F("procedureId", "Procédure", "select", { lookup: "procedures" }),
      F("published", "Publié", "checkbox"),
    ],
    emptyItem: () => ({ title: "", fichierUri: "", published: true }),
  },
};

export const DONNEES_SLUGS = Object.keys(DONNEES_CONFIGS);
