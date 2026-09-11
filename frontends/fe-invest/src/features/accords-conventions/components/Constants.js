export const GREEN = '#006233';
export const GREEN_L = '#00a050';
export const GREEN_M = '#008844';
export const GREEN_SOFT = 'rgba(0,98,51,0.07)';
export const SEL_COLOR = '#dc2626';
export const BG = '#ffffff';
export const BG2 = '#f8faf9';

export function injectCSS(id, css) {
  if (typeof document === 'undefined' || document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}
