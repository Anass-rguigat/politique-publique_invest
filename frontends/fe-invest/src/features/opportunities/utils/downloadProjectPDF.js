/**
 * downloadProjectPDF.js — Landscape A4 · GUARANTEED ONE PAGE · Professional Design
 * ─────────────────────────────────────────────────────────────────────────────────
 * - Cards have natural height (sized to content)
 * - Two-column layout: Description/Details (left), Info/Metrics/Appui (right)
 * - White header: logos (public/ministreinvestissement.jpg, public/cri.png), title centered,
 *   green rule under header
 * - "Appui & Incitations" card uses same green header as other cards
 * ─────────────────────────────────────────────────────────────────────────────────
 */

import { jsPDF } from 'jspdf';
import { drawBrandedPdfHeader } from '../../../utils/pdfHeaderLogos';

// ─── DIMENSIONS ───────────────────────────────────────────────────────────────
const PW = 297, PH = 210;
const PM = 12;
const CGAP = 6;
const LW = (PW - 2 * PM) * 0.55;
const RW = (PW - 2 * PM) * 0.45 - CGAP;
const LX = PM;
const RX = PM + LW + CGAP;

// ─── COLORS (RGB arrays) ──────────────────────────────────────────────────────
const RGB_GREEN  = [11, 107, 58];
const RGB_DARK   = [7,  61,  33];
const RGB_PALE   = [242, 248, 244];
const RGB_BORDER = [189, 216, 200];
const RGB_TXT    = [28,  43,  34];
const RGB_MID    = [61,  82,  70];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const vl = (x, n) => {
  const s = x != null ? String(x).trim() : '';
  if (!s || ['nan', '-', 'N/A', 'null', 'undefined'].includes(s.toLowerCase())) return null;
  const clean = s.replace(/\s+/g, ' ');
  return n && clean.length > n ? clean.slice(0, n) + '…' : clean;
};

const fl = (x) => {
  const v = vl(x);
  return v ? v.split('  ')[0].replace(/^-\s*/, '').trim() : null;
};

function lh(doc, size) {
  return (size / 2.835) * 1.45;
}

function addFooter(doc) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(160, 160, 160);
    doc.text(`${i} / ${pages}`, PW / 2, PH - 3, { align: 'center' });
  }
}

// ─── CARD DRAWING ─────────────────────────────────────────────────────────────
function drawCard(doc, x, y, w, title, drawBody) {
  const HDR_H = 5.5;
  const PAD = 2.5;

  const bodyH = drawBody(doc, x + PAD, y + HDR_H + PAD, w - PAD * 2, true);
  const cardH = HDR_H + PAD + bodyH + PAD;

  doc.setFillColor(...RGB_GREEN);
  doc.rect(x, y, w, HDR_H, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.5);
  doc.setTextColor(255, 255, 255);
  doc.text(title.toUpperCase(), x + PAD, y + HDR_H - 1.5);

  doc.setFillColor(...RGB_PALE);
  doc.rect(x, y + HDR_H, w, cardH - HDR_H, 'F');

  doc.setDrawColor(...RGB_BORDER);
  doc.setLineWidth(0.2);
  doc.rect(x, y, w, cardH, 'S');

  drawBody(doc, x + PAD, y + HDR_H + PAD, w - PAD * 2, false);

  return y + cardH;
}

// ─── CONTENT RENDERERS ────────────────────────────────────────────────────────
function drawParagraph(doc, x, y, w, text, dryRun) {
  const SIZE = 6.5;
  doc.setFontSize(SIZE);
  const lines = doc.splitTextToSize(String(text), w);
  const h = lines.length * lh(doc, SIZE);
  if (!dryRun) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...RGB_MID);
    doc.text(lines, x, y);
  }
  return h;
}

function drawInfoRows(doc, x, y, w, rows, dryRun) {
  const LSIZE = 4.5, VSIZE = 6;
  let cy = y;
  rows.forEach(([label, value]) => {
    doc.setFontSize(VSIZE);
    const vLines = doc.splitTextToSize(String(value), w);
    const rowH = lh(doc, LSIZE) + vLines.length * lh(doc, VSIZE) + 1.5;
    if (!dryRun) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(LSIZE);
      doc.setTextColor(...RGB_GREEN);
      doc.text(label.toUpperCase(), x, cy + lh(doc, LSIZE));

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(VSIZE);
      doc.setTextColor(...RGB_TXT);
      doc.text(vLines, x, cy + lh(doc, LSIZE) + lh(doc, VSIZE));

      doc.setDrawColor(...RGB_BORDER);
      doc.setLineWidth(0.15);
      doc.line(x, cy + rowH + 0.3, x + w, cy + rowH + 0.3);
    }
    cy += rowH + 0.8;
  });
  return cy - y;
}

function drawChips(doc, x, y, w, chips, dryRun) {
  const LSIZE = 4.2, VSIZE = 7;
  const GAP = 2;
  const PAD = 2.5;
  const cw = (w - GAP) / 2;

  const chipHeights = chips.map(([label, value]) => {
    doc.setFontSize(VSIZE);
    const vLines = doc.splitTextToSize(String(value), cw - PAD * 2 - 1.2);
    return lh(doc, LSIZE) + 1 + vLines.length * lh(doc, VSIZE) + PAD * 2;
  });

  let cy = y;
  const rowCount = Math.ceil(chips.length / 2);

  for (let row = 0; row < rowCount; row++) {
    const li = row * 2;
    const ri = row * 2 + 1;
    const rowH = Math.max(
      chipHeights[li] || 0,
      ri < chips.length ? chipHeights[ri] : 0
    );

    [li, ri].forEach((i) => {
      if (i >= chips.length) return;
      const [label, value] = chips[i];
      const col = i % 2;
      const cx = x + col * (cw + GAP);

      doc.setFontSize(VSIZE);
      const vLines = doc.splitTextToSize(String(value), cw - PAD * 2 - 1.2);

      if (!dryRun) {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...RGB_BORDER);
        doc.setLineWidth(0.2);
        doc.rect(cx, cy, cw, rowH, 'FD');
        doc.setFillColor(...RGB_GREEN);
        doc.rect(cx, cy, 1.2, rowH, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(LSIZE);
        doc.setTextColor(...RGB_GREEN);
        doc.text(label.toUpperCase(), cx + PAD + 1.2, cy + PAD + lh(doc, LSIZE));
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(VSIZE);
        doc.setTextColor(...RGB_DARK);
        doc.text(vLines, cx + PAD + 1.2, cy + PAD + lh(doc, LSIZE) + 1 + lh(doc, VSIZE));
      }
    });

    cy += rowH + GAP;
  }

  return cy - y;
}

function drawFieldGrid(doc, x, y, w, fields, dryRun) {
  const LSIZE = 4.5, VSIZE = 5.5;
  const cw = (w - 3) / 2;
  let leftY = y, rightY = y;

  fields.forEach(([label, value]) => {
    const isLeft = leftY <= rightY;
    const cx = isLeft ? x : x + cw + 3;
    let cy = isLeft ? leftY : rightY;

    doc.setFontSize(VSIZE);
    const vLines = doc.splitTextToSize(String(value), cw);
    const fldH = lh(doc, LSIZE) + vLines.length * lh(doc, VSIZE) + 1.5;

    if (!dryRun) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(LSIZE);
      doc.setTextColor(...RGB_GREEN);
      doc.text(label.toUpperCase(), cx, cy + lh(doc, LSIZE));

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(VSIZE);
      doc.setTextColor(...RGB_MID);
      doc.text(vLines, cx, cy + lh(doc, LSIZE) + lh(doc, VSIZE));

      doc.setDrawColor(...RGB_BORDER);
      doc.setLineWidth(0.15);
      doc.line(cx, cy + fldH + 0.2, cx + cw, cy + fldH + 0.2);
    }

    if (isLeft) leftY += fldH + 1;
    else rightY += fldH + 1;
  });

  return Math.max(leftY, rightY) - y;
}

function drawFieldStack(doc, x, y, w, fields, dryRun) {
  const LSIZE = 4.5, VSIZE = 5.5;
  let cy = y;
  fields.forEach(([label, value]) => {
    doc.setFontSize(VSIZE);
    const vLines = doc.splitTextToSize(String(value), w);
    const fldH = lh(doc, LSIZE) + vLines.length * lh(doc, VSIZE) + 1.5;
    if (!dryRun) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(LSIZE);
      doc.setTextColor(...RGB_GREEN);
      doc.text(label.toUpperCase(), x, cy + lh(doc, LSIZE));

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(VSIZE);
      doc.setTextColor(...RGB_MID);
      doc.text(vLines, x, cy + lh(doc, LSIZE) + lh(doc, VSIZE));

      doc.setDrawColor(...RGB_BORDER);
      doc.setLineWidth(0.15);
      doc.line(x, cy + fldH + 0.2, x + w, cy + fldH + 0.2);
    }
    cy += fldH + 1;
  });
  return cy - y;
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
export async function downloadPDF(project) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });

  const get = (k) => vl(project[k]);
  const getf = (k) => fl(project[k]);

  const title = project.intitule_projet || project.title || 'Fiche Projet';
  const headerH = await drawBrandedPdfHeader(doc, {
    pageWidth: PW,
    title,
    rgbGreen: RGB_GREEN,
  });

  let LY = headerH + 4;
  let RY = headerH + 4;
  const GAP = 3;

  // ────── LEFT COLUMN ──────

  // Description
  const desc = get('description');
  if (desc) {
    LY = drawCard(doc, LX, LY, LW, 'Description du Projet',
      (d, x, y, w, dry) => drawParagraph(d, x, y, w, desc, dry)
    ) + GAP;
  }

  // Opportunité
  const opp = get('opportunite');
  if (opp) {
    LY = drawCard(doc, LX, LY, LW, "Opportunité d'Investissement",
      (d, x, y, w, dry) => drawParagraph(d, x, y, w, opp, dry)
    ) + GAP;
  }

  // Analyse sectorielle
  const analyse = get('analyse_sectorielle');
  if (analyse) {
    LY = drawCard(doc, LX, LY, LW, 'Analyse Sectorielle & Marché',
      (d, x, y, w, dry) => drawParagraph(d, x, y, w, analyse, dry)
    ) + GAP;
  }

  // Détails Complémentaires
  const detFields = [
    ['Marché Visé', get('marche_vise')],
    ['Clients Cibles', get('clients_cible')],
    ['Équipements', get('equipements_necessaires')],
    ['Principaux Intrants', get('principaux_intrants')],
    ['Norme / Certificat', get('norme_certificat_savoir_faire')],
    ['Superficie', get('superficie_m2_ha')],
    ['Disponib. Foncier', get('disponibilite_foncier')],
    ['Capacité Prod.', get('capacite_production_annuelle')],
  ].filter(([, v]) => v);
  if (detFields.length) {
    LY = drawCard(doc, LX, LY, LW, 'Détails Complémentaires',
      (d, x, y, w, dry) => drawFieldGrid(d, x, y, w, detFields, dry)
    ) + GAP;
  }

  // ────── RIGHT COLUMN ──────

  // Informations Générales
  const infoRows = [
    ['Secteur', get('secteur') || get('secteur_unifie')],
    ['Sous-Secteur', get('sous_secteur')],
    ['Région', get('region')],
    ['Province', get('province_prefecture')],
    ['Organisme', get('organisme_source')],
    ['Produit / Service', get('produit_service')],
  ].filter(([, v]) => v);
  if (infoRows.length) {
    RY = drawCard(doc, RX, RY, RW, 'Informations Générales',
      (d, x, y, w, dry) => drawInfoRows(d, x, y, w, infoRows, dry)
    ) + GAP;
  }

  // Indicateurs Clés
  const chips = [
    ['Montant Invest.', getf('montant_investissement')],
    ['TRI Moyen', get('estimation_tri_moyen_pct')],
    ['Délai ROI', get('delai_roi')],
    ['CA (MDH)', get('ca_investissement')],
    ['Marge Brute', get('marge_brute')],
    ['EBE', get('ebe')],
    ['EBITDA', get('ebitda')],
    ['Emplois Directs', getf('emplois_directs')],
    ['Palier Invest.', get('palier_investissement')],
    ['Palier Emplois', get('palier_emplois')],
  ].filter(([, v]) => v);
  if (chips.length) {
    RY = drawCard(doc, RX, RY, RW, 'Indicateurs Clés',
      (d, x, y, w, dry) => drawChips(d, x, y, w, chips, dry)
    ) + GAP;
  }

  // Appui & Incitations
  const appFields = [
    ['Subventions & Financement', get('subventions')],
    ['Aide à la Formation', get('aide_formation')],
    ['Programme Financement', get('programme_financement')],
  ].filter(([, v]) => v);
  if (appFields.length) {
    RY = drawCard(doc, RX, RY, RW, 'Appui & Incitations',
      (d, x, y, w, dry) => drawFieldStack(d, x, y, w, appFields, dry)
    ) + GAP;
  }

  // ── FOOTER ──
  addFooter(doc);

  doc.save(`fiche_${project.reference_projet || 'projet'}.pdf`);
}

// ─── ALIAS FOR BACKWARD COMPATIBILITY ─────────────────────────────────────────
export { downloadPDF as downloadProjectPDF };
