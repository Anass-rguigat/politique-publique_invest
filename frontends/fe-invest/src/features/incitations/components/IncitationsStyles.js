/**
 * Design tokens and global CSS for incitations page.
 */
export const G = '#006233';
export const G_LIGHT = '#00a050';
export const G_05 = 'rgba(0,98,51,0.05)';
export const G_08 = 'rgba(0,98,51,0.08)';
export const G_12 = 'rgba(0,98,51,0.12)';
export const G_20 = 'rgba(0,98,51,0.20)';
export const G_32 = 'rgba(0,98,51,0.32)';
export const DARK = '#0f172a';
export const RULE = 'rgba(15,23,42,0.06)';

export const HERO_CARD_GRADIENTS = [
  'linear-gradient(148deg, #000e06 0%, #001508 25%, #001e0d 55%, #002a12 100%)',
  'linear-gradient(148deg, #001a0b 0%, #002614 28%, #003520 58%, #004428 100%)',
  'linear-gradient(148deg, #002c14 0%, #003d1e 28%, #00502a 58%, #006236 100%)',
  'linear-gradient(148deg, #00411e 0%, #005828 28%, #006e34 58%, #008040 100%)',
];
export const HERO_CARD_GLOW = [
  'rgba(0, 80, 35, 0.28)',
  'rgba(0, 110, 48, 0.28)',
  'rgba(0, 145, 60, 0.28)',
  'rgba(0, 180, 75, 0.30)',
];


export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,300;1,9..40,400&family=Bricolage+Grotesque:opsz,wght@12..96,300;12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&display=swap');
*,*::before,*::after{box-sizing:border-box;}
@keyframes ip-scan{from{top:-2px}to{top:calc(100% + 2px)}}
.ip-scan{animation:ip-scan 3.2s ease-in-out infinite}
.ip-noise{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.016;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-size:128px}
.ip-arr{width:40px;height:40px;border-radius:50%;border:1px solid rgba(0,0,0,0.10);background:#fff;display:flex;align-items:center;justify-content:center;color:#0f172a;cursor:pointer;flex-shrink:0;transition:background .18s,border-color .18s,transform .14s;}
.ip-arr:hover{background:rgba(0,0,0,.05);border-color:rgba(0,0,0,.18);transform:scale(1.08)}
.ip-cta{display:inline-flex;align-items:center;gap:9px;padding:11px 24px;border-radius:8px;border:1px solid rgba(0,98,51,0.32);background:rgba(0,98,51,0.05);font-family:'DM Sans',sans-serif;font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#006233;text-decoration:none;cursor:pointer;transition:background .2s,border-color .2s,transform .14s,box-shadow .2s;white-space:nowrap;}
.ip-cta:hover{background:rgba(0,98,51,0.08);border-color:rgba(0,98,51,0.20);transform:translateY(-1px);box-shadow:0 6px 20px rgba(0,98,51,0.12)}
.ip-track{scrollbar-width:none}
.ip-track::-webkit-scrollbar{display:none}
.ip-lift{transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s cubic-bezier(.16,1,.3,1),border-color .22s}
.ip-lift:hover{transform:translateY(-4px);box-shadow:0 16px 48px rgba(0,0,0,0.08)}
.ip-acc{border-radius:14px;border:1px solid rgba(15,23,42,0.06);background:#fff;overflow:hidden;transition:border-color .22s,box-shadow .22s,transform .22s;}
.ip-acc:hover{border-color:rgba(0,98,51,0.14)}
.ip-acc.open{border-color:rgba(0,98,51,0.20);box-shadow:0 4px 24px rgba(0,98,51,0.07)}
.ip-acc-btn{width:100%;display:flex;align-items:center;justify-content:space-between;padding:18px 22px;text-align:left;cursor:pointer;background:transparent;border:none;gap:16px;}
.ip-rap{flex-shrink:0;border-radius:16px;border:1px solid rgba(15,23,42,0.06);background:#fff;overflow:hidden;transition:border-color .22s,box-shadow .22s,transform .28s cubic-bezier(.16,1,.3,1);scroll-snap-align:start;}
.ip-rap:hover{border-color:rgba(0,98,51,0.20);box-shadow:0 12px 40px rgba(0,98,51,0.09);transform:translateY(-4px)}
.ip-tag{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:20px;background:rgba(0,98,51,0.08);border:1px solid rgba(0,98,51,0.12);font-family:'DM Sans',sans-serif;font-size:9px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#006233;}
.ip-step{display:inline-flex;align-items:center;gap:7px;padding:5px 12px 5px 6px;border-radius:20px;border:1px solid rgba(15,23,42,0.06);background:#fff;font-family:'DM Sans',sans-serif;font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#0f172a;margin-bottom:20px;}
.ip-step-dot{width:18px;height:18px;border-radius:50%;background:#006233;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.ip-para{display:flex;gap:20px;align-items:flex-start;padding:22px 24px;border-radius:16px;border:1px solid rgba(15,23,42,0.06);background:#fff;transition:border-color .2s,box-shadow .2s,transform .22s;position:relative;overflow:hidden;}
.ip-para::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(to bottom,transparent,#006233,transparent);opacity:0;transition:opacity .25s;}
.ip-para:hover{border-color:rgba(0,98,51,0.12);box-shadow:0 6px 24px rgba(0,0,0,0.05);transform:translateX(4px)}
.ip-para:hover::before{opacity:1}
.ip-callout{border-radius:16px;padding:24px 22px;background:linear-gradient(135deg,rgba(0,98,51,0.05) 0%,rgba(0,180,90,0.03) 100%);border:1px solid rgba(0,98,51,0.12);position:sticky;top:32px;}
.ip-hcard{border-radius:22px;border:none;padding:26px 22px 22px;display:flex;flex-direction:column;gap:0;position:relative;overflow:hidden;cursor:pointer;box-shadow:0 4px 28px -4px rgba(0,30,15,0.22);transition:box-shadow .42s ease,transform .42s cubic-bezier(.22,1,.36,1);}
.ip-hcard:hover{box-shadow:0 28px 56px -14px rgba(0,30,15,0.36),0 10px 24px -8px rgba(0,0,0,0.14);transform:translateY(-6px)}

/* Premium primes dropdowns */
.ip-primes-acc{border-radius:16px;border:1px solid rgba(15,23,42,0.08);background:#fff;overflow:hidden;transition:border-color .25s,box-shadow .3s;}
.ip-primes-acc:hover{border-color:rgba(0,98,51,0.12);box-shadow:0 6px 32px rgba(0,0,0,0.06)}
.ip-primes-acc.open{border-color:rgba(0,98,51,0.22);box-shadow:0 8px 40px rgba(0,98,51,0.08)}
.ip-primes-acc-btn{width:100%;display:flex;align-items:center;gap:18px;padding:20px 24px;text-align:left;cursor:pointer;background:transparent;border:none;transition:background .2s;}
.ip-primes-acc-btn:hover{background:rgba(0,98,51,0.03)}
.ip-primes-acc-num{width:40px;height:40px;border-radius:12px;background:rgba(0,98,51,0.08);border:1px solid rgba(0,98,51,0.16);display:flex;align-items:center;justify-content:center;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;color:#006233;flex-shrink:0;transition:all .25s;}
.ip-primes-acc.open .ip-primes-acc-num{background:#006233;color:#fff;border-color:#006233}

/* Stats eligibility row */
.ip-primes-stat-row{display:flex;align-items:center;gap:16px;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;}
.ip-primes-stat{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;padding:18px 24px;border-radius:14px;background:rgba(15,23,42,0.04);border:1px solid rgba(15,23,42,0.08);min-width:140px;transition:border-color .2s,background .2s;}
.ip-primes-stat:hover{border-color:rgba(0,98,51,0.18);background:rgba(0,98,51,0.05)}
.ip-primes-stat-val{font-family:'DM Sans',sans-serif;font-size:1.5rem;font-weight:800;color:#006233;letter-spacing:-.02em;line-height:1;}
.ip-primes-stat-lbl{font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;color:#0f172a;text-align:center;line-height:1.3;}

/* Primes grid - 2 cols desktop, 1 col mobile */
.ip-primes-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;}

.ip-primes-prime-row{display:flex;align-items:flex-start;gap:14px;padding:16px 18px;border-radius:14px;border:1px solid rgba(15,23,42,0.06);background:#ffffff;box-shadow:0 2px 10px rgba(15,23,42,0.03);transition:border-color .2s,background .2s,box-shadow .2s,transform .18s;min-width:0;overflow:hidden;}
.ip-primes-prime-row:hover{border-color:rgba(0,98,51,0.16);background:rgba(248,250,252,0.95);box-shadow:0 8px 24px rgba(15,23,42,0.08);transform:translateY(-2px);}
.ip-primes-prime-icon{width:40px;height:40px;border-radius:12px;background:rgba(0,98,51,0.06);border:1px solid rgba(0,98,51,0.18);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
@media(max-width:480px){
  .ip-primes-prime-row{padding:12px 14px;gap:10px;}
  .ip-primes-prime-icon{width:34px;height:34px;border-radius:10px;}
}
.ip-primes-footnote{font-family:'DM Sans',sans-serif;font-size:12px;color:#64748b;line-height:1.7;margin-top:6px;padding-left:12px;border-left:2px solid rgba(0,98,51,0.2);}

/* Hero cards grid */
.ip-hero-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;position:relative;z-index:1;align-items:stretch;}

/* Accordion padding */
.ip-acc-content-pad{padding:0 24px 28px;}

/* ── Responsive ────────────────────────────────────────────────── */

/* Tablet: ≤ 1024px */
@media (max-width:1024px){
  .ip-hero-grid{grid-template-columns:repeat(2,1fr);}
  .ip-primes-stat-row{flex-wrap:wrap;}
  .ip-primes-stat{min-width:120px;flex:1 1 120px;}
}

/* Mobile: ≤ 640px */
@media (max-width:640px){
  .ip-hero-grid{grid-template-columns:1fr;}
  .ip-hcard{min-height:140px;}
  .ip-primes-grid{grid-template-columns:1fr;}
  .ip-primes-acc-btn{padding:16px 16px;gap:12px;}
  .ip-primes-acc-num{width:34px;height:34px;border-radius:10px;font-size:12px;}
  .ip-primes-stat-row{gap:10px;}
  .ip-primes-stat{padding:14px 16px;min-width:110px;}
  .ip-primes-stat-val{font-size:1.25rem;}
  .ip-acc-content-pad{padding:0 14px 20px;}
  .ip-acc-btn{padding:14px 16px;gap:10px;}
  /* Tables: force scroll */
  .ip-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;}
  .ip-table-wrap table{min-width:480px;}
  /* Section padding tightening handled inline with clamp */
}

/* Very small: ≤ 400px */
@media (max-width:400px){
  .ip-primes-grid{grid-template-columns:1fr;}
  .ip-hero-grid{grid-template-columns:1fr;}
  .ip-primes-stat{min-width:90px;padding:12px 12px;}
  .ip-primes-stat-val{font-size:1.1rem;}
}
`;