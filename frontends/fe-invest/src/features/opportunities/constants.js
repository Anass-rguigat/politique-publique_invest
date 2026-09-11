/**
 * Design tokens et données partagées — page Opportunités
 */
export const GREEN = '#006233';
export const GREEN_DIM = 'rgba(0,98,51,0.18)';
export const GREEN_SOFT = 'rgba(0,98,51,0.08)';
export const DARK = '#0f172a';
export const DARK_35 = 'rgba(15,23,42,0.35)';
export const DARK_08 = 'rgba(15,23,42,0.08)';
export const DARK_05 = 'rgba(15,23,42,0.05)';
export const WHITE = '#ffffff';

export const SECTORS = ['Tous', 'Agroalimentaire', 'Énergie', 'Tourisme', 'Industrie', 'Services', 'Agriculture'];
export const REGIONS_FILTER = ['Toutes', 'Fès-Meknès', 'Béni Mellal-Khénifra', 'Casablanca-Settat', 'Rabat-Salé-Kénitra', 'Souss-Massa', 'Tanger-Tétouan', 'Marrakech-Safi'];

export const PALIERS_INV = [
  { value: '', label: 'Tous paliers' },
  { value: '0-50', label: '0-50' },
  { value: '50-250', label: '50-250' },
  { value: '250-2000', label: '250-2000' },
  { value: '2000+', label: '2000+' },
];

export const PALIERS_EMP = [
  { value: '', label: 'Tous paliers' },
  { value: '1-10', label: '1-10' },
  { value: '10-50', label: '10-50' },
  { value: '50-100', label: '50-100' },
  { value: '100-500', label: '100-500' },
  { value: '500-1000', label: '500-1000' },
  { value: '1000+', label: '1000+' },
];

export const PROJECTS_PER_PAGE = 9;

const LOGO_CRI = '/cri.png';
const LOGO_AMDIE = '/amdie.png';
const LOGO_MOROCCO_NOW = '/morocco-now.png';
const LOGO_MICEPP = '/micepp.png';

/** Navbar / opportunités organismes only (financement partners stay in CMS). */
export const PARTENAIRES = [
  { name: 'Morocco Now', abbr: 'MN', color: '#10b981', desc: "Plateforme d'accompagnement à l'investissement", logo: LOGO_MOROCCO_NOW },
  { name: 'AMDIE', abbr: 'AMDIE', color: '#0ea5e9', desc: 'Agence Marocaine de Développement des Investissements', logo: LOGO_AMDIE },
  { name: 'CRI', abbr: 'CRI', color: GREEN, desc: "Centres Régionaux d'Investissement", logo: LOGO_CRI },
  { name: 'MICEPP', abbr: 'MICEPP', color: GREEN, desc: 'Ministère du Commerce Extérieur', logo: LOGO_MICEPP },
];

export function getOrganismeAbbr(src) {
  return src ? String(src).trim().slice(0, 3).toUpperCase() || 'CRI' : 'CRI';
}
