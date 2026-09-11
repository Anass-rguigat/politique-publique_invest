import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  MapPin,
  Layers,
  Building2,
  FileText,
  Handshake,
  Laptop,
  Landmark,
  Scale,
  Users,
  Banknote,
  BookOpen,
  Network,
  Tag,
  Route,
  BadgeCheck,
  Globe2,
  Map,
  Briefcase,
} from "lucide-react";
import { useAuth } from "../../admin/AuthContext";
import { roleLabelFr } from "../../admin/access";
import { apiFetch } from "../../admin/api";
import "../../styles/ims-professional-dashboard.css";

function fmt(n) {
  if (n == null || Number.isNaN(Number(n))) return "—";
  return new Intl.NumberFormat("fr-MA").format(Number(n));
}

/** Institutional green-scale palette (no decorative rainbow). */
const GOV_SCALE = [
  "#00402f",
  "#0a5c44",
  "#0e7a5a",
  "#14866a",
  "#1a9476",
  "#2a9d7c",
  "#3aa888",
  "#4ab394",
  "#5bbea0",
  "#6cc9ac",
];

function DistributionChart({ rows, activeKey, onActiveChange }) {
  const size = 248;
  const stroke = 28;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = rows.reduce((s, x) => s + x.value, 0) || 1;
  const active = rows.find((x) => x.key === activeKey) || null;

  let offset = 0;
  const arcs = rows.map((seg) => {
    const len = (seg.value / total) * c;
    const start = offset;
    offset += len;
    return { ...seg, len, start };
  });

  return (
    <div className="gov-dash-chart">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="Répartition">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#edf2ef" strokeWidth={stroke} />
        {arcs.map((arc) => {
          const isActive = activeKey === arc.key;
          const dimmed = activeKey && !isActive;
          return (
            <circle
              key={arc.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={isActive ? stroke + 4 : stroke}
              strokeDasharray={`${Math.max(arc.len - 1.2, 0)} ${c - Math.max(arc.len - 1.2, 0)}`}
              strokeDashoffset={-arc.start}
              className="gov-dash-arc"
              style={{ opacity: dimmed ? 0.22 : 1 }}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              onMouseEnter={() => onActiveChange(arc.key)}
              onMouseLeave={() => onActiveChange(null)}
              tabIndex={0}
              onFocus={() => onActiveChange(arc.key)}
              onBlur={() => onActiveChange(null)}
            />
          );
        })}
        <text x={size / 2} y={size / 2 - 6} textAnchor="middle" className="gov-dash-center-n">
          {active ? fmt(active.value) : fmt(total)}
        </text>
        <text x={size / 2} y={size / 2 + 14} textAnchor="middle" className="gov-dash-center-l">
          {active ? active.label : "Total"}
        </text>
      </svg>
    </div>
  );
}

function MetricTile({ label, value, sub, to, icon: Icon, loading }) {
  return (
    <Link to={to} className="gov-dash-tile">
      <div className="gov-dash-tile-icon" aria-hidden>
        <Icon size={18} strokeWidth={1.75} />
      </div>
      <div className="gov-dash-tile-body">
        <div className="gov-dash-tile-value">{loading ? "…" : fmt(value)}</div>
        <div className="gov-dash-tile-label">{label}</div>
        {sub ? <div className="gov-dash-tile-sub">{sub}</div> : null}
      </div>
    </Link>
  );
}

function InventoryRow({ item, max, active, onEnter, onLeave }) {
  const Icon = item.icon;
  const width = max > 0 ? Math.max(4, (item.value / max) * 100) : 0;
  return (
    <Link
      to={item.to}
      className={`gov-dash-inv-row${active ? " is-active" : ""}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <span className="gov-dash-inv-icon" aria-hidden>
        <Icon size={15} strokeWidth={1.75} />
      </span>
      <span className="gov-dash-inv-label">{item.label}</span>
      <span className="gov-dash-inv-bar" aria-hidden>
        <span style={{ width: `${width}%`, background: item.color }} />
      </span>
      <strong className="gov-dash-inv-value">{fmt(item.value)}</strong>
    </Link>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [parcours, setParcours] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeKey, setActiveKey] = useState(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, parcoursData] = await Promise.all([
        apiFetch("/admin/dashboard-overview"),
        apiFetch("/admin/parcours/dashboard").catch(() => null),
      ]);
      setOverview(data);
      setParcours(parcoursData);
    } catch {
      setOverview(null);
      setParcours(null);
      setError("Impossible de charger les indicateurs. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const primary = useMemo(() => {
    const o = overview;
    const p = parcours;
    return [
      {
        label: "Projets d'investissement",
        value: o?.projetsCount,
        sub: o ? `${fmt(o.projetsPublished)} publiés` : null,
        to: "/admin/data/projets",
        icon: FolderKanban,
      },
      {
        label: "Régions",
        value: o?.regionsCount,
        sub: o ? `${fmt(o.regionsPublished)} publiées` : null,
        to: "/admin/data/regions",
        icon: MapPin,
      },
      {
        label: "Secteurs catalogue",
        value: o?.secteursCount,
        sub: o ? `${fmt(o.secteursPublished)} publiés` : null,
        to: "/admin/data/secteurs",
        icon: Layers,
      },
      {
        label: "Scénarios parcours",
        value: p?.scenarios,
        sub: p ? `${fmt(p.journeySteps)} étapes · ${fmt(p.authorizations)} autorisations` : null,
        to: "/admin/parcours/scenarios",
        icon: Route,
      },
      {
        label: "Utilisateurs",
        value: o?.users?.active ?? o?.usersCount,
        sub: o?.users ? `${fmt(o.users.total)} comptes` : null,
        to: "/admin/users",
        icon: Users,
      },
    ];
  }, [overview, parcours]);

  const catalog = useMemo(() => {
    const o = overview;
    return [
      { key: "provinces", label: "Provinces", value: o?.provincesCount, sub: o ? `${fmt(o.provincesPublished)} publiées` : null, to: "/admin/data/provinces", icon: Building2 },
      { key: "branches", label: "Branches TPME", value: o?.branchesCount, to: "/admin/data/branches", icon: Network },
      { key: "activites", label: "Activités TPME", value: o?.activitesCount, to: "/admin/data/activites", icon: FolderKanban },
      { key: "mecanismes", label: "Mécanismes", value: o?.mecanismesCount, sub: o ? `${fmt(o.mecanismesPublished)} publiés` : null, to: "/admin/data/mecanismes", icon: Landmark },
      { key: "partenaires", label: "Partenaires", value: o?.partenairesCount, sub: o ? `${fmt(o.partenairesPublished)} publiés` : null, to: "/admin/data/partenaires", icon: Handshake },
      { key: "organisations", label: "Organisations", value: o?.organisationsCount, to: "/admin/data/organisations", icon: Building2 },
      { key: "metiers", label: "Métiers d'avenir", value: o?.metiersAvenirCount, to: "/admin/data/metiers-avenir", icon: BookOpen },
      { key: "fiches-reg", label: "Fiches régions", value: o?.fichesRegionsCount, to: "/admin/pages/region/details", icon: MapPin },
      { key: "fiches-sec", label: "Fiches secteurs", value: o?.fichesSecteursCount, to: "/admin/pages/secteur/details", icon: Tag },
    ].map((row, i) => ({
      ...row,
      value: Number(row.value) || 0,
      color: GOV_SCALE[i % GOV_SCALE.length],
    }));
  }, [overview]);

  const content = useMemo(() => {
    const o = overview;
    return [
      { key: "eservices", label: "E-services", value: o?.eservicesCount, sub: o ? `${fmt(o.eservicesPublished)} publiés` : null, to: "/admin/data/eservices", icon: Laptop },
      { key: "infras", label: "Infrastructures", value: o?.infrastructuresCount, sub: o ? `${fmt(o.infrastructuresPublished)} publiées` : null, to: "/admin/data/infrastructures", icon: Landmark },
      { key: "banque", label: "Solutions bancaires", value: o?.solutionsBancairesCount, sub: o ? `${fmt(o.solutionsBancairesPublished)} publiées` : null, to: "/admin/data/solutions-bancaires", icon: Banknote },
      { key: "procedures", label: "Procédures", value: o?.proceduresCount, to: "/admin/data/procedures", icon: Scale },
      { key: "rapports", label: "Rapports", value: o?.rapportsCount, to: "/admin/data/rapports-reglementation", icon: FileText },
      { key: "chiffres", label: "Région en chiffres", value: o?.regionEnChiffresCount, to: "/admin/pages/region/chiffres", icon: MapPin },
      { key: "accords", label: "Accords & conventions", value: o?.accordsCount, sub: o ? `${fmt(o.accordsPublished)} publiés` : null, to: "/admin/data/accords", icon: Handshake },
    ].map((row, i) => ({
      ...row,
      value: Number(row.value) || 0,
      color: GOV_SCALE[(i + 3) % GOV_SCALE.length],
    }));
  }, [overview]);

  const parcoursInventory = useMemo(() => {
    const p = parcours;
    return [
      { key: "p-sectors", label: "Secteurs parcours", value: p?.sectors, to: "/admin/parcours/sectors", icon: Layers },
      { key: "p-activities", label: "Activités parcours", value: p?.activities, to: "/admin/parcours/activities", icon: Briefcase },
      { key: "p-projects", label: "Projets parcours", value: p?.projects, to: "/admin/parcours/projects", icon: FolderKanban },
      { key: "p-scenarios", label: "Scénarios", value: p?.scenarios, to: "/admin/parcours/scenarios", icon: Route },
      { key: "p-auths", label: "Autorisations", value: p?.authorizations, to: "/admin/parcours/authorizations", icon: BadgeCheck },
      { key: "p-admins", label: "Administrations", value: p?.administrations, to: "/admin/parcours/administrations", icon: Building2 },
      { key: "p-docs", label: "Documents parcours", value: p?.documents, to: "/admin/parcours/documents", icon: FileText },
      { key: "p-lands", label: "Types de foncier", value: p?.landTypes, to: "/admin/parcours/land-types", icon: Map },
      { key: "p-nats", label: "Nationalités", value: p?.nationalities, to: "/admin/parcours/nationalities", icon: Globe2 },
      { key: "p-steps", label: "Étapes de parcours", value: p?.journeySteps, to: "/admin/parcours/scenarios", icon: Route },
    ].map((row, i) => ({
      ...row,
      value: Number(row.value) || 0,
      color: GOV_SCALE[(i + 5) % GOV_SCALE.length],
    }));
  }, [parcours]);

  const distribution = useMemo(() => {
    const o = overview;
    const p = parcours;
    return [
      { key: "provinces", label: "Provinces", value: o?.provincesCount, icon: Building2 },
      { key: "branches", label: "Branches TPME", value: o?.branchesCount, icon: Network },
      { key: "activites", label: "Activités TPME", value: o?.activitesCount, icon: FolderKanban },
      { key: "p-scenarios", label: "Scénarios parcours", value: p?.scenarios, icon: Route },
      { key: "p-auths", label: "Autorisations", value: p?.authorizations, icon: BadgeCheck },
      { key: "mecanismes", label: "Mécanismes", value: o?.mecanismesCount, icon: Landmark },
      { key: "partenaires", label: "Partenaires", value: o?.partenairesCount, icon: Handshake },
      { key: "accords", label: "Accords & conventions", value: o?.accordsCount, icon: Handshake },
      { key: "p-steps", label: "Étapes parcours", value: p?.journeySteps, icon: Route },
      { key: "organisations", label: "Organisations", value: o?.organisationsCount, icon: Building2 },
    ]
      .map((row, i) => ({
        ...row,
        value: Number(row.value) || 0,
        color: GOV_SCALE[i % GOV_SCALE.length],
      }))
      .filter((row) => row.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [overview, parcours]);

  const catalogInventory = useMemo(() => [...catalog, ...content], [catalog, content]);
  const catalogMax = Math.max(...catalogInventory.map((x) => x.value), 1);
  const parcoursMax = Math.max(...parcoursInventory.map((x) => x.value), 1);
  const greetingName = user?.fullName || user?.username || "Administrateur";

  return (
    <div className="gov-dash">
      <header className="gov-dash-header">
        <div>
          <p className="gov-dash-kicker">Espace d&apos;administration</p>
          <h1 className="gov-dash-title">
            Bonjour, <span>{greetingName}</span>
          </h1>
          <p className="gov-dash-lead">
            {roleLabelFr(user?.role)} — tableau de bord unique : catalogue plateforme et parcours d&apos;investissement.
          </p>
        </div>
      </header>

      {error ? (
        <div className="gov-dash-alert" role="alert">
          {error}
          <button type="button" onClick={loadOverview}>
            Réessayer
          </button>
        </div>
      ) : null}

      <section className="gov-dash-primary" aria-label="Indicateurs principaux">
        {primary.map((kpi) => (
          <MetricTile key={kpi.label} {...kpi} loading={loading} />
        ))}
      </section>

      <div className="gov-dash-panels">
        <section className="gov-dash-panel" aria-labelledby="gov-dash-inv-title">
          <div className="gov-dash-panel-head">
            <h2 id="gov-dash-inv-title">Catalogue &amp; contenu</h2>
            <p>Référentiels métier et modules publiables</p>
          </div>
          <div className="gov-dash-inv">
            {catalogInventory.map((item) => (
              <InventoryRow
                key={item.key}
                item={item}
                max={catalogMax}
                active={activeKey === item.key}
                onEnter={() => setActiveKey(item.key)}
                onLeave={() => setActiveKey(null)}
              />
            ))}
          </div>
        </section>

        <section className="gov-dash-panel" aria-labelledby="gov-dash-dist-title">
          <div className="gov-dash-panel-head">
            <h2 id="gov-dash-dist-title">Répartition des volumes</h2>
            <p>Catalogue plateforme et parcours</p>
          </div>

          {loading && distribution.length === 0 ? (
            <p className="gov-dash-empty">Chargement des données…</p>
          ) : distribution.length === 0 ? (
            <p className="gov-dash-empty">Aucune donnée disponible.</p>
          ) : (
            <div className="gov-dash-dist">
              <DistributionChart
                rows={distribution}
                activeKey={activeKey}
                onActiveChange={setActiveKey}
              />
              <ul className="gov-dash-legend">
                {distribution.map((row) => {
                  const Icon = row.icon;
                  return (
                    <li
                      key={row.key}
                      className={activeKey === row.key ? "is-active" : ""}
                      onMouseEnter={() => setActiveKey(row.key)}
                      onMouseLeave={() => setActiveKey(null)}
                    >
                      <span className="gov-dash-legend-swatch" style={{ background: row.color }} />
                      <span className="gov-dash-legend-icon" aria-hidden>
                        <Icon size={14} strokeWidth={1.75} />
                      </span>
                      <span className="gov-dash-legend-label">{row.label}</span>
                      <strong>{fmt(row.value)}</strong>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      <section className="gov-dash-panel gov-dash-panel--full" aria-labelledby="gov-dash-parcours-title">
        <div className="gov-dash-panel-head">
          <h2 id="gov-dash-parcours-title">Parcours d&apos;investissement</h2>
          <p>Référentiels du simulateur — accès direct aux listes d&apos;administration</p>
        </div>
        <div className="gov-dash-inv">
          {parcoursInventory.map((item) => (
            <InventoryRow
              key={item.key}
              item={item}
              max={parcoursMax}
              active={activeKey === item.key}
              onEnter={() => setActiveKey(item.key)}
              onLeave={() => setActiveKey(null)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
