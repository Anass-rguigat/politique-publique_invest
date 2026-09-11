/** CMS sidebar labels for breadcrumbs */
export const SEG_LABEL = {
  dashboard: "Tableau de bord",
  "rag-documents": "Documents assistant RAG",
  users: "Utilisateurs",
  pages: "Pages publiques",
  data: "Données",
  landing: "Page d'accueil",
  opportunites: "Opportunités",
  secteur: "Page secteur",
  region: "Page région",
  incitations: "Incitations",
  chiffres: "Région en chiffres",
  infrastructure: "Infrastructures",
  "financement-fiscalite": "Financement & fiscalité",
  financement: "Financement & fiscalité",
  fiscalite: "Financement & fiscalité",
  reglementation: "Réglementation",
  eservice: "E-services",
  accords: "Accords",
  hero: "Hero section",
  destination: "Une destination d'excellence",
  histoires: "Histoires de réussite",
  evenements: "Événements",
  "pret-investir": "Prêt à investir au Maroc",
  details: "Détails",
  regions: "Régions",
  secteurs: "Secteurs",
  projets: "Projets",
  organisations: "Organisations",
  provinces: "Provinces",
  "metiers-avenir": "Métiers d'avenir",
  infrastructures: "Infrastructures",
  "solutions-bancaires": "Solutions bancaires",
  partenaires: "Partenaires",
  mecanismes: "Mécanismes de financement",
  procedures: "Procédures administratives",
  rapports: "Rapports & publications",
  "rapports-reglementation": "Rapports réglementation",
  "rapports-incitation": "Rapports incitation",
  eservices: "E-services",
  parcours: "Parcours investissement",
  sectors: "Secteurs",
  activities: "Activités",
  projects: "Projets",
  "land-types": "Types de foncier",
  nationalities: "Nationalités",
  documents: "Documents",
  administrations: "Administrations",
  authorizations: "Autorisations",
  scenarios: "Scénarios",
};

/** Pages publiques — grouped by portail page, each with content sections */
export const PUBLIC_PAGE_GROUPS = [
  {
    id: "landing",
    label: "Page d'accueil",
    sections: [
      { to: "/admin/pages/landing/hero", label: "Hero section" },
      { to: "/admin/pages/landing/destination", label: "Une destination d'excellence" },
      { to: "/admin/pages/landing/histoires", label: "Histoires de réussite" },
      { to: "/admin/pages/landing/evenements", label: "Événements" },
    ],
  },
  {
    id: "opportunites",
    label: "Page opportunités",
    sections: [
      { to: "/admin/pages/opportunites/hero", label: "Hero section" },
      { to: "/admin/pages/opportunites/pret-investir", label: "Prêt à investir au Maroc" },
    ],
  },
  {
    id: "secteur",
    label: "Page secteur",
    sections: [
      { to: "/admin/pages/secteur/details", label: "Détails secteur" },
    ],
  },
  {
    id: "region",
    label: "Page région",
    sections: [
      { to: "/admin/pages/region/details", label: "Détails région" },
      { to: "/admin/pages/region/chiffres", label: "Région en chiffres" },
    ],
  },
  {
    id: "infrastructure",
    label: "Page infrastructures",
    sections: [{ to: "/admin/pages/infrastructure/hero", label: "Hero section" }],
  },
  {
    id: "financement-fiscalite",
    label: "Page financement & fiscalité",
    sections: [{ to: "/admin/pages/financement-fiscalite/hero", label: "Hero section" }],
  },
  {
    id: "reglementation",
    label: "Page réglementation",
    sections: [{ to: "/admin/pages/reglementation/hero", label: "Hero section" }],
  },
  {
    id: "eservice",
    label: "Page e-services",
    sections: [{ to: "/admin/pages/eservice/hero", label: "Hero section" }],
  },
  {
    id: "accords",
    label: "Page accords",
    sections: [{ to: "/admin/pages/accords/hero", label: "Hero section" }],
  },
  {
    id: "simulateurs",
    label: "Simulateurs",
    sections: [
      { to: "/admin/pages/simulateur-charte/hero", label: "Simulateur Charte — Hero" },
      { to: "/admin/pages/simulateur-tpme/hero", label: "Simulateur TPME — Hero" },
    ],
  },
];

/** Données métier — entités réutilisables sur le portail */
export const DATA_ITEMS = [
  { to: "/admin/rag-documents", label: "Documents assistant RAG" },
  { to: "/admin/data/regions", label: "Régions" },
  { to: "/admin/data/secteurs", label: "Secteurs" },
  { to: "/admin/data/branches", label: "Branches" },
  { to: "/admin/data/activites", label: "Activités" },
  { to: "/admin/data/provinces", label: "Provinces" },
  { to: "/admin/data/metiers-avenir", label: "Métiers d'avenir" },
  { to: "/admin/data/organisations", label: "Organisations" },
  { to: "/admin/data/paliers-investissement", label: "Paliers investissement" },
  { to: "/admin/data/paliers-emploi", label: "Paliers emploi" },
  { to: "/admin/data/projets", label: "Projets" },
  { to: "/admin/data/infrastructures", label: "Infrastructures" },
  { to: "/admin/data/solutions-bancaires", label: "Solutions bancaires" },
  { to: "/admin/data/partenaires", label: "Partenaires" },
  { to: "/admin/data/mecanismes", label: "Mécanismes de financement" },
  { to: "/admin/data/fiscalite", label: "Fiscalité" },
  { to: "/admin/data/procedures", label: "Procédures administratives" },
  { to: "/admin/data/rapports-reglementation", label: "Rapports réglementation" },
  { to: "/admin/data/rapports-incitation", label: "Rapports incitation" },
  { to: "/admin/data/eservices", label: "E-services" },
  { to: "/admin/data/accords", label: "Accords" },
  { to: "/admin/data/pays", label: "Pays" },
  { to: "/admin/data/types-accord", label: "Types d'accord" },
  { to: "/admin/data/types-referentiel", label: "Types référentiel" },
  { to: "/admin/data/documents-reglementation", label: "Documents réglementation" },
];

/** Parcours investissement — catalogue métier simulateur */
export const PARCOURS_ITEMS = [
  { to: "/admin/parcours/sectors", label: "Secteurs" },
  { to: "/admin/parcours/activities", label: "Activités" },
  { to: "/admin/parcours/projects", label: "Projets" },
  { to: "/admin/parcours/land-types", label: "Types de foncier" },
  { to: "/admin/parcours/nationalities", label: "Nationalités" },
  { to: "/admin/parcours/documents", label: "Documents" },
  { to: "/admin/parcours/administrations", label: "Administrations" },
  { to: "/admin/parcours/authorizations", label: "Autorisations" },
  { to: "/admin/parcours/scenarios", label: "Scénarios" },
];

export const ADMIN_ITEMS = [
  { to: "/admin/users", label: "Utilisateurs", need: (u) => u != null },
];
