import { Link } from "react-router-dom";

const SECTIONS = [
  {
    title: "Données métier",
    links: [
      { to: "/admin/rag-documents", label: "Documents assistant RAG" },
      { to: "/admin/projets", label: "Projets d'investissement" },
      { to: "/admin/regions", label: "Régions (taxonomie)" },
      { to: "/admin/secteurs", label: "Secteurs (taxonomie)" },
      { to: "/admin/provinces", label: "Provinces" },
      { to: "/admin/accords", label: "Accords internationaux" },
    ],
  },
  {
    title: "Pages secteur & région",
    description: "Hero, accroche, description, 4 statistiques, lien secteur.",
    links: [
      { to: "/admin/secteur-contents", label: "Pages secteurs" },
      { to: "/admin/region-contents", label: "Pages régions" },
    ],
  },
  {
    title: "Blocs de toutes les pages",
    description: "Accueil, opportunités, e-services, infrastructures, événements, région en chiffres…",
    links: [
      { to: "/admin/page-contents", label: "Tous les blocs CMS" },
    ],
  },
  {
    title: "Simulateur TPME",
    links: [
      { to: "/admin/data/secteurs", label: "Secteurs (TPME via Prime TPME)" },
      { to: "/admin/data/branches", label: "Branches" },
      { to: "/admin/data/activites", label: "Activités" },
    ],
  },
];

export default function ContentHome() {
  return (
    <div className="admin-entity-page">
      <h2>Gestion du contenu plateforme</h2>
      <p className="cms-entity-desc">
        Gérez l&apos;ensemble du contenu Invest Morocco : projets, secteurs, régions, pages publiques, accords et TPME.
      </p>
      <div className="cms-content-sections">
        {SECTIONS.map((section) => (
          <section key={section.title} className="cms-content-section">
            <h3>{section.title}</h3>
            {section.description ? <p>{section.description}</p> : null}
            <div className="cms-quick-links">
              {section.links.map((link) => (
                <Link key={link.to} to={link.to} className="cms-quick-link">{link.label}</Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
