import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../config/paths';

const PAGE_TITLES = {
  [ROUTES.GUIDE_PARCOURS]: 'Guide parcours investissement',
  [ROUTES.FONCIER]: 'Foncier',
  [ROUTES.PROCEDURES_ADMINISTRATIVES]: 'Procédures administratives',
  [ROUTES.POLITIQUES_PROGRAMMES]: 'Politiques & programmes publics',
  [ROUTES.CADRE_JURIDIQUE]: 'Cadre juridique',
  [ROUTES.NOUVELLES]: 'Nouvelles',
  [ROUTES.AGENDA_EVENEMENTS]: 'Agenda & événements',
  [ROUTES.CONTACT]: 'Contact',
};

const DEFAULT_DESCRIPTION = 'Cette page est en cours de préparation. Revenez prochainement.';

export default function ComingSoonPage() {
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'Bientôt disponible';

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-16 text-center bg-[var(--theme-bg2)]">
      <h1
        className="font-display text-4xl md:text-5xl font-semibold italic text-slate-800 mb-4"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h1>
      <p className="text-slate-600 max-w-md mb-10">{DEFAULT_DESCRIPTION}</p>
      <Link
        to={ROUTES.HOME}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white font-medium transition-colors hover:opacity-90"
        style={{ background: 'var(--accent)' }}
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
