export const GREEN = '#006233';
export const GREEN_DIM = 'rgba(0,98,51,0.18)';
export const GREEN_SOFT = 'rgba(0,98,51,0.06)';
export const GREEN_MED = 'rgba(0,98,51,0.10)';
export const GREEN_VIVID = '#008844';
export const DARK = '#0f172a';
export const DARK_18 = 'rgba(15,23,42,0.18)';
export const DARK_08 = 'rgba(15,23,42,0.08)';
export const DARK_04 = 'rgba(15,23,42,0.04)';
export const WHITE = '#ffffff';

export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes es2-scan { from { top: -2px; } to { top: calc(100% + 2px); } }
.es2-scan { animation: es2-scan 3.2s ease-in-out infinite; }

@keyframes es2-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,98,51,0.4); }
  70%  { box-shadow: 0 0 0 8px rgba(0,98,51,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,98,51,0); }
}
.es2-pulse { animation: es2-pulse 2.4s ease-out infinite; }

.es2-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: 0.025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.es2-input {
  font-family: 'DM Sans', sans-serif;
  font-size: 14px; color: #0f172a;
  background: #ffffff; border: 1px solid rgba(15,23,42,0.18);
  border-radius: 12px; padding: 12px 16px 12px 44px;
  width: 100%; outline: none;
  transition: border-color 0.22s, box-shadow 0.22s;
  height: 48px; box-sizing: border-box;
}
.es2-input::placeholder { color: #0f172a; opacity: 0.45; }
.es2-input:focus { border-color: rgba(0,98,51,0.35); box-shadow: 0 0 0 3px rgba(0,98,51,0.06); }

.es2-pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 8px 14px; border-radius: 10px; white-space: nowrap;
  font-family: 'DM Sans', sans-serif; font-size: 11.5px; font-weight: 500;
  cursor: pointer; border: 1px solid rgba(15,23,42,0.08);
  background: transparent; color: #0f172a;
  transition: all 0.2s ease;
}
.es2-pill:hover  { border-color: rgba(0,98,51,0.18); background: rgba(0,98,51,0.06); color: #006233; transform: translateY(-1px); }
.es2-pill.active { border-color: rgba(0,98,51,0.35); background: rgba(0,98,51,0.08); font-weight: 700; color: #006233; box-shadow: 0 3px 12px rgba(0,98,51,0.10); }

/* ── Service card — stacked on mobile ── */
.es2-card {
  display: flex;
  align-items: stretch;
  border-radius: 16px;
  border: 1px solid rgba(15,23,42,0.08);
  background: #ffffff;
  overflow: hidden;
  transition: border-color 0.22s, box-shadow 0.28s, transform 0.28s cubic-bezier(0.22,1,0.36,1);
}
.es2-card:hover {
  border-color: rgba(0,98,51,0.18);
  box-shadow: 0 10px 36px rgba(0,98,51,0.08), 0 3px 10px rgba(0,0,0,0.05);
  transform: translateY(-3px);
}

/* Mobile: stack card vertically */
@media (max-width: 600px) {
  .es2-card { flex-direction: column; }
  .es2-card-accent { width: 100% !important; height: 4px !important; flex-shrink: 0; }
  .es2-card-body {
    border-right: none !important;
    border-bottom: 1px solid rgba(15,23,42,0.08) !important;
  }
  .es2-card-action {
    border-left: none !important;
    padding: 14px 18px !important;
    justify-content: flex-start !important;
  }
}

.es2-step {
  padding: clamp(20px,2.5vw,28px); border-radius: 16px;
  border: 1px solid rgba(15,23,42,0.08); background: #ffffff;
  transition: border-color 0.22s, box-shadow 0.22s, transform 0.22s;
  cursor: default; height: 100%; box-sizing: border-box;
}
.es2-step:hover { border-color: rgba(0,98,51,0.18); box-shadow: 0 8px 28px rgba(0,98,51,0.07); transform: translateY(-4px); }

.es2-pills-scroll::-webkit-scrollbar { height: 2px; }
.es2-pills-scroll::-webkit-scrollbar-thumb { background: rgba(0,98,51,0.18); border-radius: 2px; }

.es2-tag {
  padding: 2px 8px; border-radius: 6px;
  background: rgba(15,23,42,0.04); border: 1px solid rgba(15,23,42,0.08);
  font-family: 'DM Sans', sans-serif; font-size: 10.5px; font-weight: 500;
  color: #0f172a;
}

.es2-arrow-btn {
  width: 40px; height: 40px; border-radius: 50%;
  border: 1px solid rgba(15,23,42,0.18); background: #ffffff;
  display: flex; align-items: center; justify-content: center;
  color: #0f172a; cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.15s;
}
.es2-arrow-btn:hover { background: rgba(0,0,0,0.05); border-color: rgba(15,23,42,0.35); transform: scale(1.08); }

/* ── Catalog filter bar ── */
.es2-filter-bar {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}
@media (max-width: 480px) {
  .es2-filter-bar { flex-direction: column; align-items: stretch; }
  .es2-filter-bar select { max-width: 100% !important; }
}

/* ── Hero responsive ── */
@media (max-width: 640px) {
  .es2-hero-inner { padding: 0 1.25rem !important; }
  .es2-hero-title { font-size: clamp(1.75rem,7vw,2.5rem) !important; }
  .es2-hero-sub   { font-size: 14px !important; }
}

/* ── Section header: stack on mobile ── */
.es2-section-hdr {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: clamp(2rem,3.5vw,3rem);
}
@media (max-width: 600px) {
  .es2-section-hdr { flex-direction: column; align-items: flex-start; gap: 12px; }
}

/* ── Load more button ── */
.es2-load-more {
  padding: 14px 32px;
  border-radius: 12px;
  font-family: 'DM Sans', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  width: auto;
}
@media (max-width: 480px) {
  .es2-load-more { width: 100%; padding: 16px 24px; font-size: 15px; }
}
`;