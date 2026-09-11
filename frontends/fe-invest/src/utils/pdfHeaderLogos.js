/**
 * En-tête PDF commun : fond blanc, logos ministère (gauche) + CRI (droite),
 * titre centré noir en majuscules, trait vert en bas.
 * Utilisé par la fiche projet opportunités et les PDF simulateurs (charte / TPME).
 */

function lh(doc, size) {
  return (size / 2.835) * 1.45;
}

function resolvePublicAssetUrl(filename) {
  if (typeof window === 'undefined') return null;
  const base = import.meta.env.BASE_URL ?? '/';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return new URL(normalized + String(filename).replace(/^\//, ''), window.location.origin).href;
}

function filenameLooksLikePng(name) {
  return String(name).toLowerCase().endsWith('.png');
}

function rasterizeImageToJpegDataUrl(img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0);
  try {
    return canvas.toDataURL('image/jpeg', 0.92);
  } catch {
    return null;
  }
}

async function loadImageForPdf(filename) {
  const url = resolvePublicAssetUrl(filename);
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onloadend = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = dataUrl;
    });
    const blobIsPng = (blob.type || '').toLowerCase().includes('png');
    const treatAsPng = filenameLooksLikePng(filename) || blobIsPng
      || (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/png'));

    if (treatAsPng) {
      const jpegUrl = rasterizeImageToJpegDataUrl(img);
      if (jpegUrl) {
        return { dataUrl: jpegUrl, width: img.naturalWidth, height: img.naturalHeight, type: 'JPEG' };
      }
      return { dataUrl, width: img.naturalWidth, height: img.naturalHeight, type: 'PNG' };
    }

    return { dataUrl, width: img.naturalWidth, height: img.naturalHeight, type: 'JPEG' };
  } catch {
    return null;
  }
}

async function loadImageForPdfFirst(filenames) {
  for (const name of filenames) {
    const hit = await loadImageForPdf(name);
    if (hit) return hit;
  }
  return null;
}

/**
 * @param {import('jspdf').jsPDF} doc
 * @param {{ pageWidth: number, title: string, rgbGreen?: [number, number, number] }} opts
 * @returns {Promise<number>} hauteur d’en-tête (mm)
 */
export async function drawBrandedPdfHeader(doc, { pageWidth, title, rgbGreen = [11, 107, 58] }) {
  const PW = pageWidth;
  const PM_H = 10;
  const LEFT_LOGO_MAX_H = 12;
  const LEFT_LOGO_MAX_W = 44;
  const RIGHT_LOGO_MAX_H = 17;
  const RIGHT_LOGO_MAX_W = 58;
  const HEADER_H = Math.max(LEFT_LOGO_MAX_H, RIGHT_LOGO_MAX_H) + 8;

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, PW, HEADER_H, 'F');

  const [leftImg, rightImg] = await Promise.all([
    loadImageForPdfFirst(['ministreinvestissement.jpg', 'Ministreinvestissement.jpg']),
    loadImageForPdfFirst(['cri.png', 'CRI.png', 'logo-cri.png', 'logo_cri.png']),
  ]);

  const placeLogo = (imgInfo, alignRight, maxH, maxW) => {
    if (!imgInfo) return;
    const { dataUrl, width: iw, height: ih, type } = imgInfo;
    let w = (iw / ih) * maxH;
    let h = maxH;
    if (w > maxW) {
      w = maxW;
      h = (ih / iw) * maxW;
    }
    const ix = alignRight ? PW - PM_H - w : PM_H;
    const iy = (HEADER_H - h) / 2;
    doc.addImage(dataUrl, type, ix, iy, w, h);
  };

  placeLogo(leftImg, false, LEFT_LOGO_MAX_H, LEFT_LOGO_MAX_W);
  placeLogo(rightImg, true, RIGHT_LOGO_MAX_H, RIGHT_LOGO_MAX_W);

  const TITLE_SIZE = 9.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(TITLE_SIZE);
  doc.setTextColor(0, 0, 0);
  const hasLogo = !!(leftImg || rightImg);
  const widestSide = Math.max(LEFT_LOGO_MAX_W, RIGHT_LOGO_MAX_W);
  const sideBand = hasLogo ? widestSide + PM_H + 6 : PM_H + 4;
  const maxTitleW = Math.max(40, PW - 2 * sideBand);

  const raw = String(title ?? '').trim();
  const chunks = raw.split(/\n+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
  let allLines = [];
  chunks.forEach((chunk) => {
    const part = doc.splitTextToSize(chunk, maxTitleW);
    allLines = allLines.concat(part);
  });
  if (!allLines.length) allLines = ['—'];

  const lineH = lh(doc, TITLE_SIZE);
  const blockH = allLines.length * lineH;
  let ty = (HEADER_H - blockH) / 2 + lineH * 0.72;
  allLines.forEach((line, i) => {
    doc.text(line, PW / 2, ty + i * lineH, { align: 'center' });
  });

  doc.setDrawColor(...rgbGreen);
  doc.setLineWidth(0.55);
  doc.line(0, HEADER_H, PW, HEADER_H);

  return HEADER_H;
}
