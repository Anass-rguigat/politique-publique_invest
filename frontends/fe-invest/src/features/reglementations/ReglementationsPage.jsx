import { useRef } from 'react';
import { useInView } from 'framer-motion';
import SimulateurJuridiqueSection from './Simulateurjuridiquesection';
import HeroSection from './components/HeroSection';
import DocumentationRapportsSection from './components/DocumentationRapportsSection';
import ProceduresAdministrativesSection from './components/ProceduresAdministrativesSection';
import { useReglementationsDocuments } from './hooks/useReglementationsDocuments';

const GREEN      = '#006233';
const GREEN_DIM  = 'rgba(0,98,51,0.18)';
const GREEN_SOFT = 'rgba(0,98,51,0.08)';
const DARK       = '#0f172a';
const BG         = '#ffffff';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes rgl-shimmer { from{background-position:0% center} to{background-position:300% center} }
@keyframes rgl-scan { from{top:-2px} to{top:calc(100% + 2px)} }
.rgl-scan { animation:rgl-scan 3.2s ease-in-out infinite; }
.rgl-noise {
  position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.025;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:128px;
}
.rgl-arrow-btn {
  width:clamp(32px,5vw,40px);height:clamp(32px,5vw,40px);border-radius:50%;
  border:1px solid rgba(0,0,0,0.1);background:#ffffff;
  display:flex;align-items:center;justify-content:center;
  color:#0f172a;cursor:pointer;
  transition:background .2s,border-color .2s,transform .15s;
  flex-shrink:0;
}
.rgl-arrow-btn:hover{background:rgba(0,0,0,.06);border-color:rgba(0,0,0,.2);transform:scale(1.08)}
.rgl-arrow-btn:active{transform:scale(0.96)}
.rgl-law-pill {
  display:flex;align-items:flex-start;gap:12px;
  padding:clamp(12px,1.5vw,16px) clamp(14px,2vw,18px);
  border-radius:14px;
  border:1px solid rgba(0,0,0,0.07);background:#ffffff;
  transition:border-color .22s,background .22s,transform .18s;cursor:default;
  width:100%;box-sizing:border-box;
}
.rgl-law-pill:hover{border-color:rgba(0,98,51,0.3);background:rgba(0,98,51,0.03);transform:translateX(3px);}
.rgl-sim-card {
  border:1px solid rgba(0,98,51,0.18);border-radius:20px;background:#ffffff;
  transition:border-color .25s,box-shadow .25s;overflow:hidden;
  width:100%;box-sizing:border-box;
}
.rgl-sim-card:hover{border-color:rgba(0,98,51,0.38);box-shadow:0 8px 32px rgba(0,98,51,0.08)}
.rgl-tab {
  padding:clamp(6px,1vw,8px) clamp(12px,1.5vw,18px);
  border-radius:8px;
  border:1px solid rgba(0,0,0,0.1);background:transparent;
  font-family:'DM Sans',sans-serif;font-size:clamp(9px,1vw,11px);font-weight:600;
  letter-spacing:.12em;text-transform:uppercase;color:#0f172a;
  cursor:pointer;transition:all .2s;white-space:nowrap;
}
.rgl-tab.active{background:rgba(0,98,51,0.07);border-color:rgba(0,98,51,0.28);color:#006233}
.rgl-tab:hover:not(.active){background:rgba(0,0,0,0.04);color:#0f172a}
.rgl-stat {
  display:flex;flex-direction:column;gap:4px;
  padding:clamp(10px,1.5vw,14px) clamp(12px,1.8vw,16px);
  border-radius:12px;
  border:1px solid rgba(0,98,51,0.12);background:rgba(0,98,51,0.03);
}
@keyframes rgl-pulse {
  0%{box-shadow:0 0 0 0 rgba(0,98,51,0.4)}
  70%{box-shadow:0 0 0 8px rgba(0,98,51,0)}
  100%{box-shadow:0 0 0 0 rgba(0,98,51,0)}
}
.rgl-pulse{animation:rgl-pulse 2.4s ease-out infinite}
.rgl-divider{height:1px;background:linear-gradient(to right,transparent,rgba(0,98,51,0.15),transparent);margin:0;}

/* ── Procédures administratives / documents CMS (ds-*) ── */
.ds-tabs{
  display:grid;
  grid-template-columns:1fr 1fr;
  align-items:stretch;
  border:1px solid rgba(0,0,0,0.09);border-bottom:none;
  border-radius:14px 14px 0 0;overflow:hidden;background:#f8fafc;
  min-height:clamp(56px,8vw,72px);
}
.ds-tab{
  position:relative;height:100%;min-height:clamp(56px,8vw,72px);
  padding:0 clamp(12px,2.5vw,36px);
  background:transparent;border:none;border-right:1px solid rgba(0,0,0,0.07);
  cursor:pointer;text-align:left;display:flex;align-items:center;justify-content:center;
  gap:clamp(10px,1.5vw,20px);transition:background 0.22s;
}
.ds-tab:last-child{border-right:none;}
.ds-tab:hover:not(.ds-on){background:#f1f5f9;}
.ds-tab.ds-on{background:#ffffff;}
.ds-tab.ds-on::after{
  content:'';position:absolute;
  top:0;left:0;right:0;bottom:auto;
  width:auto;height:3px;
  background:linear-gradient(to right,#006233,#00a050);
}
.ds-tab-info{display:flex;flex-direction:column;justify-content:center;gap:2px;}
.ds-tab-label{font-family:'DM Sans',sans-serif;font-size:clamp(7px,0.7vw,9px);font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#0f172a;transition:color 0.22s;}
.ds-tab.ds-on .ds-tab-label{color:#006233;}
.ds-tab-title{font-family:'DM Sans',sans-serif;font-size:clamp(11px,1.05vw,14.5px);font-weight:600;line-height:1.3;letter-spacing:-0.01em;color:#0f172a;transition:color 0.22s;}
.ds-tab.ds-on .ds-tab-title{color:#0f172a;}
.ds-tab-badge{
  margin-top:4px;display:inline-flex;align-items:center;
  padding:3px 10px;border-radius:100px;
  font-family:'DM Sans',sans-serif;font-size:clamp(7px,0.7vw,9px);font-weight:700;
  letter-spacing:0.08em;text-transform:uppercase;
  background:rgba(0,98,51,0.07);color:#006233;border:1px solid rgba(0,98,51,0.14);
  opacity:0;transition:opacity 0.22s;
}
.ds-tab.ds-on .ds-tab-badge{opacity:1;}
.ds-panel-outer{border:1px solid rgba(0,0,0,0.09);border-top:none;border-radius:0 0 14px 14px;background:#ffffff;overflow:hidden;position:relative;}
.ds-scroll{max-height:420px;overflow-y:auto;overscroll-behavior:contain;}
.ds-scroll::-webkit-scrollbar{width:5px;}
.ds-scroll::-webkit-scrollbar-track{background:transparent;}
.ds-scroll::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.18);border-radius:10px;}
.ds-scroll::-webkit-scrollbar-thumb:hover{background:rgba(0,98,51,0.35);}
.ds-row{display:flex;align-items:center;padding:clamp(10px,1.4vw,18px) clamp(14px,2.5vw,32px);border-bottom:1px solid rgba(0,0,0,0.055);gap:clamp(10px,1.5vw,18px);transition:background 0.16s;}
.ds-row:last-child{border-bottom:none;}
.ds-row:hover{background:#f8fafc;}
.ds-dot{width:5px;height:5px;border-radius:50%;background:#006233;flex-shrink:0;}
.ds-title{font-family:'DM Sans',sans-serif;font-size:clamp(11px,1vw,13.5px);font-weight:600;line-height:1.52;color:#0f172a;margin:0;flex:1;min-width:0;text-align:justify;text-wrap:pretty;overflow-wrap:anywhere;hyphens:auto;-webkit-font-smoothing:antialiased;}
.ds-meta{display:flex;align-items:center;gap:clamp(6px,1vw,12px);flex-shrink:0;margin-left:auto;min-width:0;justify-content:flex-end;}
.ds-badge{display:inline-block;padding:3px 10px;border-radius:4px;font-family:'DM Sans',sans-serif;font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;white-space:nowrap;}
.ds-badge-free{background:rgba(0,98,51,0.07);color:#006233;border:1px solid rgba(0,98,51,0.16);}
.ds-badge-paid{background:rgba(180,83,9,0.07);color:#92400e;border:1px solid rgba(180,83,9,0.18);}
.ds-link{display:inline-flex;align-items:center;gap:6px;font-family:'DM Sans',sans-serif;font-size:clamp(11px,1vw,13.5px);font-weight:500;color:#006233;text-decoration:none;white-space:nowrap;transition:gap 0.18s,color 0.18s;background:none;line-height:1.45;}
.ds-link:hover{gap:9px;color:#004d26;}
.ds-link svg{filter:none;}

.pa-doc-count{
  padding:14px clamp(14px,2.5vw,32px);
  border-bottom:1px solid rgba(0,0,0,0.055);
  background:rgba(248,250,252,0.85);
}
.pa-doc-count span{
  display:inline-flex;
  align-items:center;
  padding:6px 14px;
  border-radius:100px;
  font-family:'DM Sans',sans-serif;
  font-size:clamp(9px,0.85vw,11px);
  font-weight:700;
  letter-spacing:0.14em;
  text-transform:uppercase;
  background:rgba(0,98,51,0.07);
  color:#006233;
  border:1px solid rgba(0,98,51,0.14);
}

/* ── Mobile overrides ── */
@media(max-width:640px){
  .ds-tabs{
    grid-template-columns:1fr;
    min-height:auto;
    border-radius:14px 14px 0 0;
  }
  .ds-tab{
    min-height:60px;
    padding:12px 16px;
    justify-content:flex-start;
    text-align:left;
    border-right:none !important;
    border-bottom:1px solid rgba(0,0,0,0.07);
  }
  .ds-tab:last-child{border-bottom:none;}
  .ds-tab.ds-on::after{
    top:0;bottom:0;left:0;right:auto;
    width:3px;height:auto;
    background:linear-gradient(to bottom,#006233,#00a050);
  }
  .ds-tab-badge{opacity:1 !important;display:inline-flex !important;}
  .ds-tab-title{font-size:13px;}
  .ds-tab-label{font-size:8px;}
  .ds-row{flex-wrap:wrap;padding:12px 16px;}
  .ds-meta{width:100%;padding-left:15px;margin-top:4px;}
  .ds-scroll{max-height:360px;}
  .rgl-sim-card{border-radius:14px;}
}
`;

export default function ReglementationsPage() {
  const heroRef       = useRef(null);
  const docRapportsRef = useRef(null);
  const heroIn        = useInView(heroRef, { once: true, margin: '-60px' });
  const docRapportsIn = useInView(docRapportsRef, { once: true, margin: '-60px' });
  const { tabs: reglementationsTabs, loading: reglementationsDocsLoading } = useReglementationsDocuments();

  return (
    <>
      <style>{CSS}</style>

      <HeroSection heroRef={heroRef} heroIn={heroIn} />

      <div className="rgl-divider" />

      <ProceduresAdministrativesSection tabs={reglementationsTabs} loading={reglementationsDocsLoading} />

      <div className="rgl-divider" />

      <SimulateurJuridiqueSection />

      <div className="rgl-divider" />

      <DocumentationRapportsSection sectionRef={docRapportsRef} inView={docRapportsIn} />

      <div className="rgl-divider" />
    </>
  );
}