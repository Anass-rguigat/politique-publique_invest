import {
  Layers,
  Briefcase,
  FolderKanban,
  Map,
  Globe2,
  FileText,
  Building2,
  BadgeCheck,
  Route,
} from "lucide-react";

const ACCENT = "#00402f";
const ACCENT_SOFT = "#ecfdf5";

function namedEmpty() {
  return { name: "", description: "", active: true };
}

function namedFields() {
  return [
    { key: "name", label: "Nom", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea" },
    { key: "active", label: "Actif", type: "checkbox" },
  ];
}

function namedColumns() {
  return [
    { key: "name", label: "Nom", render: (r) => r.name },
    {
      key: "active",
      label: "Statut",
      render: (r) => (
        <span className={r.active ? "p1l-badge p1l-badge--ok" : "p1l-badge"}>{r.active ? "Actif" : "Inactif"}</span>
      ),
    },
  ];
}

/** @type {Record<string, object>} */
export const PARCOURS_CONFIGS = {
  sectors: {
    slug: "sectors",
    title: "Secteurs",
    description: "Secteurs du simulateur de parcours d’investissement",
    resource: "sectors",
    basePath: "/admin/parcours/sectors",
    labelField: "name",
    Icon: Layers,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: namedEmpty,
    fields: namedFields(),
    columns: namedColumns(),
    hasGetById: true,
  },
  activities: {
    slug: "activities",
    title: "Activités",
    description: "Activités rattachées aux secteurs parcours",
    resource: "activities",
    basePath: "/admin/parcours/activities",
    labelField: "name",
    Icon: Briefcase,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: () => ({ name: "", description: "", sectorId: "", active: true }),
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "sectorId", label: "Secteur", type: "select", lookup: "sectors", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "active", label: "Actif", type: "checkbox" },
    ],
    columns: [
      { key: "name", label: "Nom", render: (r) => r.name },
      { key: "sectorName", label: "Secteur", render: (r) => r.sectorName || "—" },
      {
        key: "active",
        label: "Statut",
        render: (r) => (
          <span className={r.active ? "p1l-badge p1l-badge--ok" : "p1l-badge"}>{r.active ? "Actif" : "Inactif"}</span>
        ),
      },
    ],
    listFilters: [{ key: "sectorId", label: "Secteur", allLabel: "Tous les secteurs", lookup: "sectors" }],
    hasGetById: true,
    lookups: ["sectors"],
  },
  projects: {
    slug: "projects",
    title: "Projets",
    description: "Projets d’investissement du parcours",
    resource: "projects",
    basePath: "/admin/parcours/projects",
    labelField: "name",
    Icon: FolderKanban,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: () => ({ name: "", description: "", activityId: "", active: true }),
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "activityId", label: "Activité", type: "select", lookup: "activities", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "active", label: "Actif", type: "checkbox" },
    ],
    columns: [
      { key: "name", label: "Nom", render: (r) => r.name },
      { key: "activityName", label: "Activité", render: (r) => r.activityName || "—" },
      {
        key: "active",
        label: "Statut",
        render: (r) => (
          <span className={r.active ? "p1l-badge p1l-badge--ok" : "p1l-badge"}>{r.active ? "Actif" : "Inactif"}</span>
        ),
      },
    ],
    listFilters: [{ key: "activityId", label: "Activité", allLabel: "Toutes les activités", lookup: "activities" }],
    hasGetById: true,
    lookups: ["activities"],
  },
  "land-types": {
    slug: "land-types",
    title: "Types de foncier",
    description: "Types de foncier du parcours",
    resource: "land-types",
    basePath: "/admin/parcours/land-types",
    labelField: "name",
    Icon: Map,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: namedEmpty,
    fields: namedFields(),
    columns: namedColumns(),
    hasGetById: false,
  },
  nationalities: {
    slug: "nationalities",
    title: "Nationalités",
    description: "Nationalités prises en compte dans les scénarios",
    resource: "nationalities",
    basePath: "/admin/parcours/nationalities",
    labelField: "name",
    Icon: Globe2,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: namedEmpty,
    fields: namedFields(),
    columns: namedColumns(),
    hasGetById: false,
  },
  documents: {
    slug: "documents",
    title: "Documents",
    description: "Documents requis pour les autorisations",
    resource: "documents",
    basePath: "/admin/parcours/documents",
    labelField: "name",
    Icon: FileText,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: namedEmpty,
    fields: namedFields(),
    columns: namedColumns(),
    hasGetById: false,
  },
  administrations: {
    slug: "administrations",
    title: "Administrations",
    description: "Organismes compétents du parcours",
    resource: "administrations",
    basePath: "/admin/parcours/administrations",
    labelField: "name",
    Icon: Building2,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: () => ({
      name: "",
      type: "",
      description: "",
      active: true,
    }),
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "type", label: "Type", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "active", label: "Actif", type: "checkbox" },
    ],
    columns: [
      { key: "name", label: "Nom", render: (r) => r.name },
      { key: "type", label: "Type", render: (r) => r.type || "—" },
      {
        key: "active",
        label: "Statut",
        render: (r) => (
          <span className={r.active ? "p1l-badge p1l-badge--ok" : "p1l-badge"}>{r.active ? "Actif" : "Inactif"}</span>
        ),
      },
    ],
    hasGetById: true,
  },
  authorizations: {
    slug: "authorizations",
    title: "Autorisations",
    description: "Autorisations et délais du parcours",
    resource: "authorizations",
    basePath: "/admin/parcours/authorizations",
    labelField: "name",
    Icon: BadgeCheck,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: () => ({
      name: "",
      administrationId: "",
      durationDays: 30,
      url: "",
      mission: "",
      address: "",
      phone: "",
      email: "",
      documentIds: [],
      active: true,
    }),
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "administrationId", label: "Administration", type: "select", lookup: "administrations", required: true },
      { key: "durationDays", label: "Durée (jours)", type: "number", required: true },
      { key: "mission", label: "Mission / rôle", type: "textarea" },
      { key: "url", label: "URL", type: "text" },
      { key: "address", label: "Adresse", type: "textarea" },
      { key: "phone", label: "Téléphone", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "documentIds", label: "Documents requis", type: "multiselect", lookup: "documents" },
      { key: "active", label: "Actif", type: "checkbox" },
    ],
    columns: [
      { key: "name", label: "Nom", render: (r) => r.name },
      { key: "administrationName", label: "Administration", render: (r) => r.administrationName || "—" },
      { key: "durationDays", label: "Durée", render: (r) => `${r.durationDays ?? "—"} j` },
      {
        key: "active",
        label: "Statut",
        render: (r) => (
          <span className={r.active ? "p1l-badge p1l-badge--ok" : "p1l-badge"}>{r.active ? "Actif" : "Inactif"}</span>
        ),
      },
    ],
    hasGetById: true,
    lookups: ["administrations", "documents"],
  },
  scenarios: {
    slug: "scenarios",
    title: "Scénarios",
    description: "Combinaisons secteur / projet / foncier / nationalité",
    resource: "scenarios",
    basePath: "/admin/parcours/scenarios",
    labelField: "excelCode",
    Icon: Route,
    accentColor: ACCENT,
    accentSoft: ACCENT_SOFT,
    emptyItem: () => ({
      excelCode: "CUSTOM",
      sectorId: "",
      activityId: "",
      investmentProjectId: "",
      landTypeId: "",
      nationalityId: "",
      usefulLinksText: "",
      active: true,
    }),
    fields: [
      { key: "excelCode", label: "Code", type: "text" },
      {
        key: "sectorId",
        label: "Secteur",
        type: "select",
        lookup: "sectors",
        required: true,
        clears: ["activityId", "investmentProjectId"],
      },
      {
        key: "activityId",
        label: "Activité",
        type: "select",
        lookup: "activities",
        required: true,
        dependsOn: "sectorId",
        parentKey: "sectorId",
        clears: ["investmentProjectId"],
      },
      {
        key: "investmentProjectId",
        label: "Projet",
        type: "select",
        lookup: "projects",
        required: true,
        dependsOn: "activityId",
        parentKey: "activityId",
      },
      { key: "landTypeId", label: "Type de foncier", type: "select", lookup: "landTypes", required: true },
      { key: "nationalityId", label: "Nationalité", type: "select", lookup: "nationalities", required: true },
      { key: "usefulLinksText", label: "Liens utiles (un par ligne)", type: "textarea" },
      { key: "active", label: "Actif", type: "checkbox" },
    ],
    columns: [
      { key: "excelCode", label: "Code", render: (r) => r.excelCode || "—" },
      { key: "sectorName", label: "Secteur", render: (r) => r.sectorName || "—" },
      { key: "activityName", label: "Activité", render: (r) => r.activityName || "—" },
      { key: "projectName", label: "Projet", render: (r) => r.projectName || "—" },
      {
        key: "active",
        label: "Statut",
        render: (r) => (
          <span className={r.active ? "p1l-badge p1l-badge--ok" : "p1l-badge"}>{r.active ? "Actif" : "Inactif"}</span>
        ),
      },
    ],
    listFilters: [
      { key: "sectorId", label: "Secteur", allLabel: "Tous les secteurs", lookup: "sectors" },
      { key: "landTypeId", label: "Foncier", allLabel: "Tous les fonciers", lookup: "landTypes" },
      { key: "nationalityId", label: "Nationalité", allLabel: "Toutes les nationalités", lookup: "nationalities" },
    ],
    hasGetById: true,
    hasSteps: true,
    lookups: ["sectors", "activities", "projects", "landTypes", "nationalities", "authorizations"],
  },
};

export const PARCOURS_SLUGS = Object.keys(PARCOURS_CONFIGS);
