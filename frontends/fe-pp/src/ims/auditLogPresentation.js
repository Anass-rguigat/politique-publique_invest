/**
 * Libellés et résumés métier pour le journal d'audit (non technique).
 */

const ENTITY_TYPE_LABELS_FR = {
  department: "Service ou département",
  departments: "Service ou département",
  user: "Utilisateur",
  role: "Rôle",
  notification: "Notification",
  auth: "Session de connexion",
  politique_publique: "Politique publique",
  "phase1:interdependances": "Interdépendances (Phase 1)",
  "phase1:parties-prenantes": "Parties prenantes (Phase 1)",
  "phase1:risques": "Risques (Phase 1)",
  "phase1:validation-cadrage": "Validation cadrage (Phase 1)",
  "phase1:problematiques": "Problématiques et objectifs (Phase 1)",
  "phase2:evaluation-note": "Évaluation ex ante (Phase 2)",
  "phase2:formalisation-ex-ante": "Formalisation ex ante (Phase 2)",
  "phase3:checklist-adoption": "Checklist adoption (Phase 3)",
  obs_seed_pne: "Données de démonstration Observatoire",
  obs_cartography: "Cartographie des politiques publiques",
  obs_interdependence: "Matrice des interdépendances",
  obs_stakeholder: "Matrice des parties prenantes",
  obs_risk: "Matrice des risques",
  obs_domain: "Domaine d'action",
  obs_ministry: "Ministère",
  obs_policy: "Fiche politique publique",
  obs_policy_document_file: "Document joint (fiche politique)",
  obs_reference_year: "Année de référence",
  obs_portal_news: "Actualité ou ressource portail",
  obs_portal_page_content: "Contenu de page portail (CMS)",
  obs_portal_page_content_asset: "Média de page portail (CMS)",
  obs_navbar: "Barre de navigation",
  obs_home: "Page d'accueil",
};

const ACTION_LABELS_FR = {
  create: "Création",
  update: "Modification",
  delete: "Suppression",
  archive: "Archivage",
  restore: "Réactivation",
  login: "Connexion au système",
  login_failed: "Tentative de connexion échouée",
  logout: "Déconnexion",
  password_change: "Changement de mot de passe",
  token_rotation: "Renouvellement sécurisé de la session",
  refresh_token_replay:
    "Blocage : réutilisation d’un jeton de session déjà remplacé (toutes sessions invalidées)",
  accepted: "Validation acceptée",
  rejected: "Validation refusée",
  pending: "Mise en attente de validation",
  submitted: "Soumission pour validation",
  published: "Publication sur le portail",
  unpublished: "Retrait de publication",
  notification_read: "Notification consultée",
  notifications_read_all: "Toutes les notifications marquées comme lues",
  notification_created: "Notification envoyée",
  notification_resolved: "Notification traitée / clôturée",
};

const META_KEY_LABELS_FR = {
  actor_id: "Identifiant interne de l’utilisateur",
  actor_username: "Identifiant de connexion",
  actor_full_name: "Nom complet",
  actor_email: "Adresse e-mail",
  actor_active: "Compte actif",
  actor_role: "Rôle",
  actor_role_label: "Libellé du rôle",
  actor_roles: "Rôles Keycloak",
  actor_department_id: "Identifiant du département",
  actor_department: "Département / ministère",
  actor_department_abbr: "Sigle du département",
  actor_given_name: "Prénom",
  actor_family_name: "Nom de famille",
  source_service: "Service d’origine",
  request_method: "Méthode HTTP",
  request_path: "Chemin de la requête",
  target_username: "Compte cible",
  target_full_name: "Nom complet du compte cible",
  target_email: "E-mail du compte cible",
  target_role: "Rôle du compte cible",
  target_department: "Département du compte cible",
  password_reset: "Réinitialisation du mot de passe",
  temporary: "Mot de passe temporaire (changement obligatoire)",
  keycloak_sub: "Identifiant Keycloak",
  kafka_event_id: "Identifiant de l’événement (journal unifié)",
  page_key: "Page du portail",
  asset_key: "Média / ressource",
  policy_id: "Fiche indicateur",
  obs_domain_id: "Domaine d’action",
  politique_publique_id: "Politique publique",
  activity_type: "Activité CNCPP",
  activity_label: "Libellé de l’activité",
  decision_status: "Décision de validation",
  rejection_reason: "Motif de refus",
  department: "Département",
  department_id: "Identifiant du département",
  role_id: "Identifiant du rôle",
  full_name: "Nom complet",
  email: "Adresse e-mail",
  keycloak: "Synchronisé avec Keycloak",
  is_archived: "Archivé",
  abbr: "Sigle",
  name: "Nom",
  username: "Identifiant de connexion",
  is_active: "Compte actif",
  status: "Décision ou statut",
  reset: "Effet sur le cycle de validation",
  kind: "Type de notification",
  payload: "Informations jointes",
  title: "Titre",
  label: "Libellé",
  slug: "Identifiant",
  year: "Année",
  reason: "Motif",
  documents_updated: "Documents mis à jour",
  action: "Nature de l'opération",
  message: "Message",
  id: "Identifiant interne",
  ip_address: "Adresse IP (vue par le serveur)",
  user_agent: "Filtre navigateur (User-Agent, technique)",
  navigateur_resume: "Navigateur détecté",
  systeme_resume: "Système d’exploitation détecté",
  accept_language: "Langues préférées du navigateur",
  referer_header: "Page d’origine (en-tête Referer)",
  referrer_client: "Page d’origine (côté navigateur)",
  x_forwarded_for: "Chaîne d’adresses proxy (X-Forwarded-For)",
  timezone: "Fuseau horaire du poste",
  languages: "Langues configurées sur l’appareil",
  screen_width: "Largeur écran (pixels)",
  screen_height: "Hauteur écran (pixels)",
  viewport_width: "Largeur fenêtre (pixels)",
  viewport_height: "Hauteur fenêtre (pixels)",
  color_depth: "Profondeur de couleur",
  hardware_concurrency: "Nombre de cœurs logiques (processeur)",
  device_memory: "Mémoire appareil estimée (Go)",
  platform: "Plateforme déclarée par le navigateur",
  connection_effective_type: "Type de liaison réseau (4g, wifi…)",
  adresse_mac_note: "Adresse matérielle (MAC)",
  geo_country: "Pays (indicatif IP)",
  geo_country_code: "Code pays",
  geo_region: "Région / province (indicatif IP)",
  geo_city: "Ville (indicatif IP)",
  geo_postal_code: "Code postal (indicatif IP)",
  geo_latitude: "Latitude (indicatif IP)",
  geo_longitude: "Longitude (indicatif IP)",
  geo_isp: "Fournisseur d’accès (FAI)",
  geo_org: "Organisation associée à l’IP",
  geo_note: "Précision sur la localisation",
};

const ROLE_LABELS_FR = {
  SUPERADMIN: "Super-administrateur",
  ADMIN: "Administrateur",
  CREATOR: "Créateur",
  VALIDATOR: "Validateur",
};

function boolFr(v) {
  if (v === true || v === "true" || v === 1 || v === "1") return "Oui";
  if (v === false || v === "false" || v === 0 || v === "0") return "Non";
  return String(v);
}

function statusMetaFr(v) {
  if (v === "accepted") return "Accepté";
  if (v === "rejected") return "Refusé";
  if (v === "pending") return "En attente";
  return String(v);
}

export function entityTypeLabelFr(entityType) {
  if (!entityType) return "Élément du système";
  return ENTITY_TYPE_LABELS_FR[entityType] || humanizeSlug(entityType);
}

export function actionLabelFr(action) {
  if (!action) return "Action";
  const key = String(action).toLowerCase();
  return ACTION_LABELS_FR[key] || humanizeSlug(action);
}

export function roleLabelFr(roleName) {
  if (!roleName) return "—";
  return ROLE_LABELS_FR[roleName] || String(roleName);
}

function humanizeSlug(raw) {
  return String(raw)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Phrase courte pour le tableau principal.
 */
export function professionalActionSummary(entry) {
  const { action, meta } = entry;
  const entityType = entry.entity_type || entry.entityType;
  const typeLabel = entityTypeLabelFr(entityType);
  const act = String(action || "").toLowerCase();
  const pageLabel = meta && typeof meta === "object" ? meta.label || meta.page_key : null;
  const activityLabel = meta && typeof meta === "object" ? meta.activity_label : null;

  if (entityType === "obs_portal_page_content" && pageLabel) {
    if (act === "update") return `Modification CMS : ${pageLabel}`;
    if (act === "create") return `Création CMS : ${pageLabel}`;
    return `${actionLabelFr(action)} — ${pageLabel}`;
  }
  if (entityType === "obs_portal_page_content_asset" && pageLabel) {
    return `Média CMS ajouté : ${pageLabel}`;
  }
  if (activityLabel && String(entityType || "").startsWith("phase")) {
    if (act === "create") return `Création : ${activityLabel}`;
    if (act === "update") return `Modification : ${activityLabel}`;
    if (act === "submitted") return `Soumission : ${activityLabel}`;
    if (act === "accepted") return `Validation acceptée : ${activityLabel}`;
    if (act === "rejected") return `Validation refusée : ${activityLabel}`;
    if (act === "published") return `Publication : ${activityLabel}`;
    if (act === "unpublished") return `Retrait de publication : ${activityLabel}`;
    if (act === "archive") return `Archivage : ${activityLabel}`;
    if (act === "restore") return `Réactivation : ${activityLabel}`;
  }

  if (act === "create") return `Création d’un élément : ${typeLabel}`;
  if (act === "update") return `Modification : ${typeLabel}`;
  if (act === "delete") return `Suppression : ${typeLabel}`;
  if (act === "archive") return `Archivage : ${typeLabel}`;
  if (act === "restore") return `Réactivation : ${typeLabel}`;
  if (act === "login") return "Connexion réussie à l’application";
  if (act === "password_change") return "Changement ou réinitialisation de mot de passe";
  if (act === "login_failed") return "Tentative de connexion refusée";
  if (act === "logout") return "Déconnexion de l’application";
  if (act === "token_rotation") return "Renouvellement automatique de la session (sécurité)";
  if (act === "refresh_token_replay")
    return "Sécurité : jeton de session obsolète utilisé — réauthentification nécessaire pour ce compte";
  if (act === "accepted")
    return `Décision de validation : acceptation — ${typeLabel}`;
  if (act === "rejected")
    return `Décision de validation : refus — ${typeLabel}`;
  if (act === "pending") return `Mise en attente de validation — ${typeLabel}`;
  if (act === "submitted") return `Soumission pour validation — ${typeLabel}`;
  if (act === "published") return `Publication sur le portail — ${typeLabel}`;
  if (act === "unpublished") return `Retrait de publication — ${typeLabel}`;
  if (act === "notification_read") return "Une notification a été marquée comme lue";
  if (act === "notifications_read_all") return "L’ensemble des notifications a été marqué comme lu";
  if (act === "notification_created") return "Envoi ou enregistrement d’une notification";
  if (act === "notification_resolved") return "Clôture ou traitement d’une notification";

  if (meta && typeof meta === "object" && meta.status != null) {
    return `${typeLabel} — statut : ${statusMetaFr(meta.status)}`;
  }

  return `${actionLabelFr(action)} — ${typeLabel}`;
}

/**
 * Description détaillée pour la fiche événement.
 */
export function professionalActionNarrative(entry) {
  const { action, meta } = entry;
  const entityType = entry.entity_type || entry.entityType;
  const entityId = entry.entity_id || entry.entityId;
  const typeLabel = entityTypeLabelFr(entityType);
  const ref =
    entityId === "new" || entityId === "all"
      ? entityId === "new"
        ? "nouvel enregistrement (brouillon)"
        : "ensemble des enregistrements concernés"
      : `référence « ${entityId} »`;

  const act = String(action || "").toLowerCase();
  const base = `L’utilisateur a effectué une opération sur ${typeLabel} (${ref}).`;

  if (act === "accepted") {
    return `Validation : le dossier « ${typeLabel} » (${ref}) a été accepté après examen. Les parties concernées peuvent poursuivre le processus conformément aux règles en vigueur.`;
  }
  if (act === "rejected") {
    return `Validation : le dossier « ${typeLabel} » (${ref}) a été refusé. Le créateur doit réviser le contenu ou apporter les corrections demandées avant une nouvelle soumission.`;
  }
  if (act === "archive") {
    return `Le dossier « ${typeLabel} » (${ref}) a été archivé. Il n’apparaît plus dans les listes actives mais reste consultable dans l’espace archives.`;
  }
  if (act === "restore") {
    return `Un élément « ${typeLabel} » (${ref}), précédemment archivé, a été réactivé et réintègre les flux de travail courants.`;
  }
  if (act === "delete") {
    return `L’élément « ${typeLabel} » (${ref}) a été supprimé de manière définitive.`;
  }
  if (act === "login_failed") {
    return "Une tentative de connexion a été refusée (identifiant inconnu, compte inactif ou mot de passe incorrect).";
  }
  if (act === "login") {
    return "L’utilisateur s’est connecté au système de gestion. Cette trace atteste de l’accès authentifié à la plateforme.";
  }
  if (act === "password_change") {
    return "Un mot de passe a été modifié ou réinitialisé. Le secret n’est jamais enregistré dans le journal.";
  }
  if (act === "logout") {
    return "L’utilisateur s’est déconnecté. La session active a été fermée.";
  }
  if (act === "submitted") {
    return `Soumission : le dossier « ${typeLabel} » (${ref}) a été transmis pour validation.`;
  }
  if (act === "published") {
    return `Publication : « ${typeLabel} » (${ref}) est désormais visible sur le portail public.`;
  }
  if (act === "unpublished") {
    return `Retrait : « ${typeLabel} » (${ref}) n’est plus publié sur le portail public.`;
  }
  if (act === "pending") {
    return `Le dossier « ${typeLabel} » (${ref}) a été remis en attente de validation.`;
  }

  return base;
}

function formatMetaValue(key, val) {
  if (val == null) return "—";
  if (typeof val === "boolean") return boolFr(val);
  if (key === "reason") {
    const reasons = {
      unknown_or_inactive_user: "Utilisateur inconnu ou compte inactif",
      missing_role: "Rôle utilisateur manquant",
      invalid_password: "Mot de passe incorrect",
    };
    return reasons[String(val)] || String(val);
  }
  if (key === "status" || key.endsWith("_status"))
    return statusMetaFr(val);
  if (key === "is_active") return boolFr(val);
  if (typeof val === "object") {
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

/**
 * Transforme meta JSON en lignes label / valeur lisibles.
 */
export function metaRowsFr(meta) {
  if (meta == null || (typeof meta === "object" && Object.keys(meta).length === 0)) {
    return [];
  }
  if (typeof meta !== "object") {
    return [{ label: "Détail", value: formatMetaValue("", meta) }];
  }
  return Object.entries(meta).map(([key, val]) => ({
    label: META_KEY_LABELS_FR[key] || humanizeSlug(key),
    value: formatMetaValue(key, val),
    rawKey: key,
    isNested: val != null && typeof val === "object",
  }));
}

/** Clés enregistrées lors des connexions / contexte réseau */
export const CONNECTION_META_KEYS = new Set([
  "ip_address",
  "user_agent",
  "navigateur_resume",
  "systeme_resume",
  "accept_language",
  "referer_header",
  "referrer_client",
  "x_forwarded_for",
  "timezone",
  "languages",
  "screen_width",
  "screen_height",
  "viewport_width",
  "viewport_height",
  "color_depth",
  "hardware_concurrency",
  "device_memory",
  "platform",
  "connection_effective_type",
  "adresse_mac_note",
  "geo_country",
  "geo_country_code",
  "geo_region",
  "geo_city",
  "geo_postal_code",
  "geo_latitude",
  "geo_longitude",
  "geo_isp",
  "geo_org",
  "geo_note",
  "request_method",
  "request_path",
]);

const CONNECTION_META_ORDER = [
  "ip_address",
  "geo_city",
  "geo_region",
  "geo_country",
  "geo_postal_code",
  "geo_country_code",
  "geo_latitude",
  "geo_longitude",
  "geo_isp",
  "geo_org",
  "geo_note",
  "navigateur_resume",
  "systeme_resume",
  "user_agent",
  "accept_language",
  "timezone",
  "languages",
  "platform",
  "screen_width",
  "screen_height",
  "viewport_width",
  "viewport_height",
  "color_depth",
  "hardware_concurrency",
  "device_memory",
  "connection_effective_type",
  "referrer_client",
  "referer_header",
  "x_forwarded_for",
  "adresse_mac_note",
];

export function partitionConnectionMeta(meta) {
  if (!meta || typeof meta !== "object") return { connection: {}, rest: {} };
  const connection = {};
  const rest = {};
  for (const [k, v] of Object.entries(meta)) {
    if (CONNECTION_META_KEYS.has(k)) connection[k] = v;
    else rest[k] = v;
  }
  return { connection, rest };
}

export function connectionContextRowsFr(meta) {
  if (!meta || typeof meta !== "object") return [];
  const keys = Object.keys(meta).filter((k) => CONNECTION_META_KEYS.has(k));
  keys.sort(
    (a, b) =>
      (CONNECTION_META_ORDER.indexOf(a) === -1 ? 999 : CONNECTION_META_ORDER.indexOf(a)) -
      (CONNECTION_META_ORDER.indexOf(b) === -1 ? 999 : CONNECTION_META_ORDER.indexOf(b))
  );
  return keys.map((key) => ({
    label: META_KEY_LABELS_FR[key] || humanizeSlug(key),
    value: formatMetaValue(key, meta[key]),
    rawKey: key,
    isLong: key === "user_agent" || key === "adresse_mac_note" || key === "geo_note",
  }));
}

export function otherMetaRowsFr(meta) {
  const { rest } = partitionConnectionMeta(meta);
  return metaRowsFr(rest);
}
