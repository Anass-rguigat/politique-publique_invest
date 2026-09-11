/**
 * Styles globaux pour la page Opportunités (injectés via <style>)
 */
export const OPPORTUNITES_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes op-shimmer {
  from { background-position: 0% center; }
  to   { background-position: 300% center; }
}
.op-gold {
  background: linear-gradient(110deg,#004d20 0%,#006233 20%,#00a050 38%,#008844 52%,#006233 70%,#00b859 84%,#004d20 100%);
  background-size: 300% auto;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: op-shimmer 9s linear infinite;
}
@keyframes op-scan {
  from { top: -2px; } to { top: calc(100% + 2px); }
}
.op-scan { animation: op-scan 3.2s ease-in-out infinite; }

.op-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.op-card {
  position: relative; background: #ffffff;
  border: 1px solid rgba(0,0,0,0.07); border-radius: 20px; overflow: hidden;
  transition: transform .32s cubic-bezier(.16,1,.3,1), box-shadow .32s ease, border-color .28s ease;
}
.op-card::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(to right, transparent, rgba(0,98,51,.5) 40%, rgba(0,180,90,.7) 60%, transparent);
  opacity: 0; transition: opacity .3s;
}
.op-card:hover { transform: translateY(-6px); box-shadow: 0 24px 64px rgba(0,0,0,.09), 0 0 0 1px rgba(0,98,51,.15); border-color: rgba(0,98,51,.2); }
.op-card:hover::before { opacity: 1; }

.op-adv { background:#fff; border:1px solid rgba(0,0,0,.07); border-radius:18px; transition:border-color .28s,box-shadow .28s,transform .28s; }
.op-adv:hover { border-color:rgba(0,98,51,.28); box-shadow:0 16px 48px rgba(0,0,0,.07); transform:translateY(-4px); }
.op-step { background:#fff; border:1px solid rgba(0,0,0,.07); border-radius:18px; transition:border-color .28s,background .28s,transform .28s; }
.op-step:hover { border-color:rgba(0,98,51,.28); background:rgba(0,98,51,.03); transform:translateY(-4px); }

.op-input {
  background:#fff; border:1px solid rgba(0,0,0,.10); color:#0f172a;
  font-family:'DM Sans',sans-serif;
  transition:border-color .2s,box-shadow .2s;
}
.op-input:focus { border-color:rgba(0,98,51,.45); box-shadow:0 0 0 3px rgba(0,98,51,.08); outline:none; }
.op-input::placeholder { color:#0f172a; }
.op-select {
  background:#fff; border:1px solid rgba(0,0,0,.10); color:#0f172a;
  appearance:none; font-family:'DM Sans',sans-serif;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='#0f172a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:right 12px center;
  transition:border-color .2s,box-shadow .2s; cursor:pointer;
}
.op-select:focus { border-color:rgba(0,98,51,.45); box-shadow:0 0 0 3px rgba(0,98,51,.08); outline:none; }

.op-s-open  { background:rgba(16,185,129,.08);  color:#059669; border:1px solid rgba(16,185,129,.22); }
.op-s-close { background:rgba(245,158,11,.08);  color:#d97706; border:1px solid rgba(245,158,11,.22); }
.op-s-study { background:rgba(139,92,246,.08);  color:#7c3aed; border:1px solid rgba(139,92,246,.22); }

.op-pg {
  border:1px solid rgba(0,0,0,.09); background:#fff; color:#0f172a;
  cursor:pointer; transition:all .18s; border-radius:10px; font-family:'DM Sans',sans-serif;
}
.op-pg:hover:not(:disabled):not(.on) { border-color:rgba(0,98,51,.3); color:#006233; background:rgba(0,98,51,.05); }
.op-pg.on  { border-color:rgba(0,98,51,.4); background:rgba(0,98,51,.07); color:#006233; font-weight:700; }
.op-pg:disabled { opacity:.35; cursor:not-allowed; }

.op-chip {
  display:inline-flex; align-items:center; gap:5px;
  font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600;
  padding:4px 10px; border-radius:100px;
  background:rgba(0,98,51,.07); border:1px solid rgba(0,98,51,.22); color:#006233;
  cursor:pointer; transition:background .2s;
}
.op-chip:hover { background:rgba(0,98,51,.13); }

.op-modal-ov {
  position:fixed; inset:0; z-index:99999;
  display:flex; align-items:center; justify-content:center;
  padding:clamp(16px,4vw,40px);
  background:rgba(15,23,42,.52); backdrop-filter:blur(14px);
}
.op-modal-box {
  width:100%; max-width:960px; height:92vh; max-height:92vh;
  border-radius:26px; background:#fff;
  border:1px solid rgba(0,0,0,.09);
  box-shadow:0 48px 120px rgba(0,0,0,.15), 0 0 0 1px rgba(0,98,51,.07);
  overflow:hidden; display:flex; flex-direction:column; position:relative;
}
.op-modal-scroll { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; }
@media(min-width:720px){ .op-modal-2col { grid-template-columns:1fr 300px !important; } }

.op-mv {
  font-family:'DM Sans',sans-serif; font-size:1.02rem; font-weight:700; font-style: normal;
  background:linear-gradient(135deg,#00a050 0%,#006233 50%,#008844 100%);
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
}

/* Grille projets — mobile first (page Opportunités + FilteredProjectsSection) */
.op-proj-grid {
  display: grid;
  width: 100%;
  box-sizing: border-box;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(12px, 2.2vw, 22px);
}
@media (min-width: 480px) and (max-width: 639px) {
  .op-proj-grid { gap: clamp(14px, 3vw, 18px); }
}
@media (min-width: 640px) {
  .op-proj-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1024px) {
  .op-proj-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 1440px) {
  .op-proj-grid { gap: clamp(18px, 1.8vw, 26px); }
}

.op-proj-grid > * { min-width: 0; }

@media(max-width:1024px){ .op-hero-grid { grid-template-columns:1fr !important; } }
@media(max-width:640px) {
  .op-stats-grid { grid-template-columns:1fr 1fr !important; }
  .op-proc-grid  { grid-template-columns:1fr !important; }
  .op-adv-grid   { grid-template-columns:1fr 1fr !important; }
}
@media(max-width:480px){
  .op-adv-grid  { grid-template-columns:1fr !important; }
}
`;
