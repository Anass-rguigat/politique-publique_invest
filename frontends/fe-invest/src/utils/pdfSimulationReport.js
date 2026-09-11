import { jsPDF } from 'jspdf';
import { drawBrandedPdfHeader } from './pdfHeaderLogos';

/* ─── Design tokens ─── */
const GREEN        = [0, 98, 51];
const GREEN_LIGHT  = [0, 168, 84];
const DARK         = [15, 23, 42];
const GRAY         = [110, 118, 130];
const GRAY_LIGHT   = [210, 215, 220];
const GRAY_BG      = [246, 248, 247];
const RED          = [196, 48, 48];

const PW = 210;
const PH = 297;
const PM = 14;
const CW = PW - PM * 2;

/* ─── Tiny helpers ─── */
function tc(doc, arr)  { doc.setTextColor(arr[0], arr[1], arr[2]); }
function dc(doc, arr)  { doc.setDrawColor(arr[0], arr[1], arr[2]); }
function fc(doc, arr)  { doc.setFillColor(arr[0], arr[1], arr[2]); }
/* formats numbers with space thousands separator: 1000000 -> "1 000 000" */
function fmtNum(n) {
  return String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/* ════════════════════════════════════════
   HEADER — même bandeau que fiche projet (logos + titre + trait vert)
════════════════════════════════════════ */
async function drawSimulationPdfHeader(doc, variant) {
  const titleByVariant = {
    charte: "RELEVÉ DE SIMULATION\nCHARTE D'INVESTISSEMENT",
    tpme: 'RELEVÉ DE SIMULATION\nPRIME TPME',
  };
  const headerH = await drawBrandedPdfHeader(doc, {
    pageWidth: PW,
    title: titleByVariant[variant] || titleByVariant.charte,
    rgbGreen: GREEN,
  });

  let y = headerH + 4;

  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
  const ref = `REF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  tc(doc, GRAY);
  doc.text(dateStr, PM, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  tc(doc, GREEN);
  doc.text(ref, PW - PM, y, { align: 'right' });

  y += 5;
  dc(doc, GRAY_LIGHT);
  doc.setLineWidth(0.3);
  doc.line(PM, y, PW - PM, y);

  return y + 5;
}

/* ════════════════════════════════════════
   SECTION TITLE — 2 px left bar, no pill background
════════════════════════════════════════ */
function sectionTitle(doc, label, y) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  tc(doc, GREEN);
  doc.text(label.toUpperCase(), PM, y);

  return y + 6;
}

/* ════════════════════════════════════════
   DATA GRID — 2 cols, NO cell backgrounds, clean dividers only
════════════════════════════════════════ */
function dataGrid(doc, items, y) {
  const gap    = 6;
  const colW   = (CW - gap) / 2;
  const rowH   = 10;
  const rows   = Math.ceil(items.length / 2);

  items.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x   = PM + col * (colW + gap);
    const iy  = y + row * rowH;

    /* LABEL */
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    tc(doc, GRAY);
    doc.text(item.label.toUpperCase(), x + 3, iy + 3.5);

    /* VALUE */
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    tc(doc, item.highlight ? GREEN : DARK);
    const val     = String(item.value ?? '-');
    const maxW    = colW - 8;
    const display = doc.getTextWidth(val) > maxW
      ? doc.splitTextToSize(val, maxW)[0] + '...'
      : val;
    doc.text(display, x + 3, iy + 8.5);
  });

  return y + rows * rowH + 4;
}

/* ════════════════════════════════════════
   KPI CARDS — equal width, anchored sub-text at bottom
════════════════════════════════════════ */
function kpiCards(doc, cards, y) {
  const n     = cards.length;
  const gap   = 4;
  const cardW = (CW - gap * (n - 1)) / n;
  const cardH = 28;

  cards.forEach((c, i) => {
    const x = PM + i * (cardW + gap);

    /* background */
    c.accent ? fc(doc, GREEN) : fc(doc, GRAY_BG);
    doc.roundedRect(x, y, cardW, cardH, 2, 2, 'F');

    /* top accent stripe on non-accent cards */
    if (!c.accent) {
      fc(doc, GREEN);
      doc.roundedRect(x, y, cardW, 1.5, 0.5, 0.5, 'F');
    }

    /* LABEL */
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    c.accent ? doc.setTextColor(190, 230, 210) : tc(doc, GRAY);
    doc.text(c.label.toUpperCase(), x + 5, y + 8);

    /* VALUE */
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(c.accent ? 16 : 13);
    c.accent ? doc.setTextColor(255, 255, 255) : tc(doc, DARK);
    doc.text(c.value, x + 5, y + 19);

    /* SUB — anchored 3 mm from bottom */
    if (c.sub) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6);
      c.accent ? doc.setTextColor(170, 220, 195) : tc(doc, GRAY);
      doc.text(c.sub, x + 5, y + cardH - 3);
    }
  });

  return y + cardH + 5;
}

/* ════════════════════════════════════════
   COMPONENTS TABLE — professional, full-width
════════════════════════════════════════ */
function componentsTable(doc, rows, y) {
  const rowH    = 8;
  const wCompo  = 70;
  const wDetail = 62;
  const wElig   = 22;
  const wPrime  = CW - wCompo - wDetail - wElig;
  const xDetail = PM + wCompo;
  const xElig   = xDetail + wDetail;
  const xPrime  = xElig + wElig;

  /* ── Header ── */
  fc(doc, GREEN);
  /* full rounded rect then fill bottom half to square off bottom edge */
  doc.roundedRect(PM, y, CW, rowH, 1.5, 1.5, 'F');
  fc(doc, GREEN);
  doc.rect(PM, y + rowH / 2, CW, rowH / 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  const hY = y + 5.5;
  doc.text('COMPOSANTE', PM + 4,      hY);
  doc.text('DETAIL',     xDetail + 3, hY);
  doc.text('ELIGIBLE',   xElig + 3,   hY);
  doc.text('PRIME',      xPrime + 3,  hY);
  y += rowH;

  /* ── Rows ── */
  rows.forEach((row, i) => {
    const iy     = y + i * rowH;
    const active = row.val > 0;

    /* alternating bg */
    if (i % 2 === 0) {
      fc(doc, GRAY_BG);
      doc.rect(PM, iy, CW, rowH, 'F');
    }

    /* row separator */
    dc(doc, GRAY_LIGHT);
    doc.setLineWidth(0.12);
    doc.line(PM, iy + rowH, PM + CW, iy + rowH);

    const textY = iy + 5.5;

    /* Composante */
    doc.setFont('helvetica', active ? 'bold' : 'normal');
    doc.setFontSize(7.5);
    tc(doc, active ? DARK : GRAY);
    doc.text(row.name, PM + 4, textY);

    /* Detail */
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    tc(doc, GRAY);
    const det    = String(row.detail || '-');
    const detTxt = doc.getTextWidth(det) > wDetail - 6
      ? doc.splitTextToSize(det, wDetail - 6)[0] + '...'
      : det;
    doc.text(detTxt, xDetail + 3, textY);

    /* Eligible — plain text, no badge */
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    tc(doc, active ? GREEN : GRAY);
    doc.text(active ? 'Oui' : 'Non', xElig + 3, textY);

    /* Prime */
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    tc(doc, active ? GREEN : GRAY_LIGHT);
    doc.text(active ? `+${row.val}%` : '-', xPrime + 3, textY);
  });

  /* outer border around table body */
  dc(doc, GRAY_LIGHT);
  doc.setLineWidth(0.25);
  doc.rect(PM, y, CW, rows.length * rowH);

  return y + rows.length * rowH + 4;
}

/* ════════════════════════════════════════
   FOOTER
════════════════════════════════════════ */
function drawFooter(doc) {
  const y = PH - 9;
  dc(doc, GRAY_LIGHT);
  doc.setLineWidth(0.25);
  doc.line(PM, y - 3, PW - PM, y - 3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  tc(doc, GRAY);
  doc.text(
    "Document a titre informatif — Ne constitue pas une decision officielle d'eligibilite.",
    PM, y + 1
  );
  doc.text('Page 1 / 1', PW - PM, y + 1, { align: 'right' });

  fc(doc, GREEN);
  doc.rect(0, PH - 1, PW, 1, 'F');
}

/* ════════════════════════════════════════════════════════
   PUBLIC — downloadChartePdf
════════════════════════════════════════════════════════ */
export async function downloadChartePdf({ inputs = {}, results }) {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'normal');

  let y = await drawSimulationPdfHeader(doc, 'charte');

  y = sectionTitle(doc, '1  Donnees du projet', y);

  const {
    capex = '', emplois = '', masseFem = '',
    secteur = {}, province = {}, metiers = [],
    critOblig = false, critsAdd = [],
    groupe = {}, achats = '', valeur = '', marge = '', ca = '',
  } = inputs;

  const inputItems = [
    { label: 'CAPEX',                 value: capex    ? `${capex} MDH`       : '-' },
    { label: 'Emplois crees',         value: emplois  ? `${emplois} postes`  : '-' },
    { label: 'Masse feminine',        value: masseFem ? `${masseFem} %`      : '-' },
    { label: 'Secteur',               value: secteur?.name  || '-' },
    { label: 'Province',              value: province?.name || '-' },
    { label: 'Categorie province',    value: province?.cat  || '-' },
    { label: "Metiers d'avenir",      value: Array.isArray(metiers) && metiers.length ? metiers.join(', ') : '-' },
    { label: 'Critere obligatoire',   value: critOblig ? 'Oui' : 'Non' },
    { label: 'Criteres add. DD',      value: Array.isArray(critsAdd) && critsAdd.length ? `${critsAdd.length} critere(s)` : '-' },
    { label: 'Groupe integration',    value: groupe?.label || groupe?.value || '-' },
    { label: 'Achats locaux',         value: achats ? `${fmtNum(achats)} MAD` : '-' },
    { label: 'Valeur ajoutee locale', value: valeur ? `${fmtNum(valeur)} MAD` : '-' },
    { label: 'Marge brute',           value: marge  ? `${fmtNum(marge)} MAD`  : '-' },
    { label: "Chiffre d'affaires",    value: ca     ? `${fmtNum(ca)} MAD`     : '-' },
  ];

  const filteredItems = inputItems.filter(item => {
    const v = String(item.value ?? '').trim();
    return v !== '' && v !== '-' && v !== 'N/A' && v !== '/';
  });

  y = dataGrid(doc, filteredItems, y);
  y += 3;

  if (!results) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    tc(doc, GRAY);
    doc.text("Resultat non disponible — veuillez lancer le calcul depuis l'application.", PM, y + 4);
    drawFooter(doc);
    doc.save('simulation-charte.pdf');
    return;
  }

  y = sectionTitle(doc, '2  Resultat de la simulation', y);

  const subMad = results.subvention_mad != null
    ? `${fmtNum(results.subvention_mad)} MAD`
    : '-';
  const subMdh = results.subvention_mdh != null ? `${results.subvention_mdh} MDH` : '-';

  y = kpiCards(doc, [
    {
      label: 'Prime totale',
      value: results.prime_total != null ? `${results.prime_total} %` : '-',
      sub:   results.plafond_applique
               ? `Brut : ${results.prime_total_raw}% (plafonne)`
               : 'Plafond 30 % inclus',
      accent: true,
    },
    { label: 'Subvention', value: subMdh, sub: subMad },
    { label: 'Statut',     value: results.eligible !== false ? 'Eligible' : 'Non eligible', sub: '' },
  ], y);

  y += 2;
  y = sectionTitle(doc, '3  Detail des composantes', y);

  const capexN   = parseFloat(capex)  || 0;
  const emploisN = parseInt(emplois)  || 0;
  const ratio    = capexN > 0 ? (emploisN / capexN).toFixed(2) : '-';

  const bkRows = [
    { name: 'Ratio Emploi / CAPEX',  detail: `ratio = ${ratio}`,                                                            val: results.prime_ratio        ?? 0 },
    { name: 'Prime genre',           detail: `masse feminine = ${masseFem || 0}%`,                                           val: results.prime_genre        ?? 0 },
    { name: "Metier d'avenir",       detail: `${results.metiers_count ?? 0} metier(s)`,                                      val: results.prime_metier       ?? 0 },
    { name: 'Developpement durable', detail: critOblig && critsAdd.length >= 2 ? `Oblig. + ${critsAdd.length} crit.` : 'Incomplet', val: results.prime_durable ?? 0 },
    { name: 'Integration locale',    detail: results.integration_ratio != null ? `ratio = ${results.integration_ratio}%` : '-', val: results.prime_integration ?? 0 },
    { name: 'Prime territoriale',    detail: `${province?.name || '-'} - Cat. ${province?.cat || '-'}`,                      val: results.prime_territoriale ?? 0 },
    { name: 'Prime sectorielle',     detail: secteur?.name || '-',                                                            val: results.prime_sectorielle  ?? 0 },
  ];

  y = componentsTable(doc, bkRows, y);

  if (results.errors?.length > 0) {
    y += 2;
    results.errors.forEach((e) => {
      fc(doc, [255, 245, 245]);
      doc.roundedRect(PM, y, CW, 7, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      tc(doc, RED);
      doc.text(`! ${e}`, PM + 3, y + 5);
      y += 8;
    });
  }

  drawFooter(doc);
  doc.save('simulation-charte.pdf');
}

/* ════════════════════════════════════════════════════════
   PUBLIC — downloadTpmePdf
════════════════════════════════════════════════════════ */
export async function downloadTpmePdf({ inputs = {}, results }) {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'normal');

  let y = await drawSimulationPdfHeader(doc, 'tpme');
  y = sectionTitle(doc, '1  Donnees du projet TPME', y);

  const {
    province = {}, apport = '', secteur = '', branche = '',
    activite = '', montant = '', emplois = '',
    entreprisePub = null, capital200 = null, capitalPct = '',
    societe3ans = null, caAnnees = [],
  } = inputs;
  const fmtBool = (v) => (v === true ? 'Oui' : v === false ? 'Non' : '-');

  const inputItems = [
    { label: 'Province',               value: province?.name || '-' },
    { label: 'Categorie province',     value: province?.cat  || '-' },
    { label: 'Apport fonds propres',   value: apport   ? `${apport} %`    : '-' },
    { label: 'Secteur',                value: secteur  || '-' },
    { label: 'Branche',                value: branche  || '-' },
    { label: 'Activite prioritaire',   value: activite || '-' },
    { label: 'Montant investissement', value: montant  ? `${montant} MDH` : '-' },
    { label: 'Emplois crees',          value: emplois  ? `${emplois} postes` : '-' },
    { label: 'Entreprise publique',    value: fmtBool(entreprisePub) },
    { label: 'Capital > 200 M MAD',   value: fmtBool(capital200) },
    { label: 'Part du capital',        value: capital200 === true ? (capitalPct ? `${capitalPct} %` : '-') : 'N/A' },
    { label: 'Societe < 3 ans',       value: fmtBool(societe3ans) },
    { label: 'CA annee 1',            value: Array.isArray(caAnnees) && caAnnees[0] != null ? String(caAnnees[0]) : '-' },
    { label: 'CA annees 2-3',         value: Array.isArray(caAnnees) ? caAnnees.slice(1).filter(v => v != null && v !== '').map(v => v).join(' / ') || '-' : '-' },
  ];

  const filteredItems = inputItems.filter(item => {
    const v = String(item.value ?? '').trim();
    return v !== '' && v !== '-' && v !== 'N/A' && v !== '/' && v !== '- / -' && v !== '/ ';
  });

  y = dataGrid(doc, filteredItems, y);
  y += 3;

  if (!results) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    tc(doc, GRAY);
    doc.text("Resultat non disponible — veuillez lancer le calcul depuis l'application.", PM, y + 4);
    drawFooter(doc);
    doc.save('simulation-tpme.pdf');
    return;
  }

  y = sectionTitle(doc, '2  Resultat de la simulation', y);

  const subMdh = results.subvention_mdh != null ? `${results.subvention_mdh} MDH` : '-';
  y = kpiCards(doc, [
    {
      label:  'Prime totale',
      value:  results.prime_total != null ? `${results.prime_total} %` : '-',
      sub:    results.plafond_applique ? `Brut : ${results.prime_total_raw}%` : '',
      accent: true,
    },
    { label: 'Subvention', value: subMdh, sub: '' },
    { label: 'Statut',     value: results.eligible !== false ? 'Eligible' : 'Non eligible', sub: '' },
  ], y);

  y += 2;
  y = sectionTitle(doc, '3  Detail des composantes', y);

  const tpmeRows = [
    { name: 'Prime emploi (ratio)',       detail: `emplois = ${emplois || '-'}`,                                          val: results.prime_ratio     ?? 0 },
    { name: 'Prime territoriale',         detail: `${province?.name || '-'} - Cat. ${province?.cat || '-'}`,              val: results.prime_categorie ?? 0 },
    { name: 'Prime activite prioritaire', detail: activite || '-',                                                         val: results.prime_activite  ?? 0 },
  ];

  y = componentsTable(doc, tpmeRows, y);

  if (results.errors?.length > 0) {
    y += 2;
    results.errors.forEach((e) => {
      fc(doc, [255, 245, 245]);
      doc.roundedRect(PM, y, CW, 7, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      tc(doc, RED);
      doc.text(`! ${e}`, PM + 3, y + 5);
      y += 8;
    });
  }

  drawFooter(doc);
  doc.save('simulation-tpme.pdf');
}