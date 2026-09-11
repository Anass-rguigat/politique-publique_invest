/**
 * Design tokens and data for Carte Interactive page.
 */
export const GREEN = '#006233';
export const GREEN_DIM = 'rgba(0,98,51,0.18)';
export const GREEN_SOFT = 'rgba(0,98,51,0.06)';
export const DARK = '#0f172a';
export const DARK_18 = 'rgba(15,23,42,0.18)';
export const DARK_08 = 'rgba(15,23,42,0.08)';
export const DARK_05 = 'rgba(15,23,42,0.04)';
export const WHITE = '#ffffff';

export const REGIONS = [
  { slug: 'tanger-tetouan-al-hoceima', name: 'Tanger-Tétouan-Al Hoceima', short: 'Tanger-Tétouan', num: '01', capital: 'Tanger', gdp: '14.2B$', pop: '3.9M', sectors: ['Port', 'Industrie', 'Offshoring'], cx: 134, cy: 68, r: 22 },
  { slug: 'oriental', name: 'Oriental', short: 'Oriental', num: '02', capital: 'Oujda', gdp: '8.4B$', pop: '2.4M', sectors: ['Mines', 'Énergie', 'Agriculture'], cx: 218, cy: 88, r: 20 },
  { slug: 'fes-meknes', name: 'Fès-Meknès', short: 'Fès-Meknès', num: '03', capital: 'Fès', gdp: '11.3B$', pop: '4.2M', sectors: ['Artisanat', 'Agri-Food', 'Culture'], cx: 178, cy: 115, r: 22 },
  { slug: 'rabat-sale-kenitra', name: 'Rabat-Salé-Kénitra', short: 'Rabat-Salé', num: '04', capital: 'Rabat', gdp: '22.1B$', pop: '4.6M', sectors: ['Admin', 'Digital', 'Automobile'], cx: 126, cy: 120, r: 21 },
  { slug: 'beni-mellal-khenifra', name: 'Béni Mellal-Khénifra', short: 'Béni Mellal', num: '05', capital: 'Béni Mellal', gdp: '7.8B$', pop: '2.5M', sectors: ['Phosphates', 'Agriculture', 'BTP'], cx: 172, cy: 164, r: 20 },
  { slug: 'casablanca-settat', name: 'Casablanca-Settat', short: 'Casablanca', num: '06', capital: 'Casablanca', gdp: '54.3B$', pop: '7.0M', sectors: ['Finance', 'Industrie', 'Tech'], cx: 117, cy: 162, r: 24 },
  { slug: 'marrakech-safi', name: 'Marrakech-Safi', short: 'Marrakech', num: '07', capital: 'Marrakech', gdp: '16.8B$', pop: '4.5M', sectors: ['Tourisme', 'Solaire', 'Artisanat'], cx: 136, cy: 218, r: 23 },
  { slug: 'draa-tafilalet', name: 'Drâa-Tafilalet', short: 'Drâa-Tafilalet', num: '08', capital: 'Errachidia', gdp: '4.2B$', pop: '1.6M', sectors: ['Tourisme', 'Mines', 'Agriculture'], cx: 205, cy: 224, r: 22 },
  { slug: 'souss-massa', name: 'Souss-Massa', short: 'Souss-Massa', num: '09', capital: 'Agadir', gdp: '10.2B$', pop: '2.7M', sectors: ['Agri-Food', 'Tourisme', 'Pêche'], cx: 116, cy: 277, r: 21 },
  { slug: 'guelmim-oued-noun', name: 'Guelmim-Oued Noun', short: 'Guelmim', num: '10', capital: 'Guelmim', gdp: '2.1B$', pop: '0.4M', sectors: ['Énergie', 'Mines', 'Pêche'], cx: 113, cy: 330, r: 18 },
  { slug: 'laayoune-sakia-el-hamra', name: 'Laâyoune-Sakia El Hamra', short: 'Laâyoune', num: '11', capital: 'Laâyoune', gdp: '3.8B$', pop: '0.4M', sectors: ['Pêche', 'Éolien', 'BTP'], cx: 108, cy: 398, r: 20 },
  { slug: 'dakhla-oued-ed-dahab', name: 'Eddakhla-Oued Eddahab', short: 'Eddakhla', num: '12', capital: 'Dakhla', gdp: '2.4B$', pop: '0.1M', sectors: ['Pêche', 'Tourisme', 'Logistique'], cx: 116, cy: 474, r: 18 },
];

export const TYPE_BADGE = {
  cri: { bg: 'rgba(59,130,246,0.08)', bdr: 'rgba(59,130,246,0.22)', txt: 'rgba(37,99,235,1)' },
  zone: { bg: 'rgba(16,185,129,0.08)', bdr: 'rgba(16,185,129,0.22)', txt: 'rgba(5,150,105,1)' },
  port: { bg: 'rgba(245,158,11,0.08)', bdr: 'rgba(245,158,11,0.22)', txt: 'rgba(217,119,6,1)' },
  airport: { bg: 'rgba(139,92,246,0.08)', bdr: 'rgba(139,92,246,0.22)', txt: 'rgba(124,58,237,1)' },
  energie: { bg: 'rgba(234,179,8,0.08)', bdr: 'rgba(234,179,8,0.22)', txt: 'rgba(161,98,7,1)' },
  agri: { bg: 'rgba(34,197,94,0.08)', bdr: 'rgba(34,197,94,0.22)', txt: 'rgba(22,163,74,1)' },
};

export function getTypeBadge(t) {
  return TYPE_BADGE[t] || { bg: DARK_05, bdr: DARK_18, txt: DARK };
}
