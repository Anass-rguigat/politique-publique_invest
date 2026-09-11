import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, ArrowLeft, ChevronDown,
  Building2, Percent, CreditCard, Shield,
  AlertTriangle, Search,
  TrendingDown, MapPin, Zap, Globe, Download,
} from 'lucide-react';
import HeroSection from './components/HeroSection';
import { get, clearResponseCache } from '../../api/client';
import { resolveFileUrl } from '../../api/contentApi';
import {
  API_FISCALITE_SECTION,
  API_SOLUTIONS_BANCAIRES_LOOKUPS,
  API_SOLUTIONS_BANCAIRES_PRODUITS,
  API_MECANISMES_LOOKUPS,
  API_MECANISMES_ITEMS,
  API_PARTENAIRES,
} from '../../api/endpoints';

/* ═══════════════════════════════════════════════════════════════
   TOKENS
═══════════════════════════════════════════════════════════════ */
const G = '#006233';
const G_L = '#00a050';
const G_05 = 'rgba(0,98,51,0.05)';
const G_08 = 'rgba(0,98,51,0.08)';
const G_12 = 'rgba(0,98,51,0.12)';
const G_20 = 'rgba(0,98,51,0.20)';
const G_32 = 'rgba(0,98,51,0.32)';
const DARK = '#0f172a';
const RULE = 'rgba(15,23,42,0.07)';

const HERO_CARD_GRADIENTS = [
  'linear-gradient(148deg, #000e06 0%, #001508 25%, #001e0d 55%, #002a12 100%)',
  'linear-gradient(148deg, #001a0b 0%, #002614 28%, #003520 58%, #004428 100%)',
  'linear-gradient(148deg, #002c14 0%, #003d1e 28%, #00502a 58%, #006236 100%)',
];
const HERO_CARD_GLOW = [
  'rgba(0, 80, 35, 0.28)',
  'rgba(0, 110, 48, 0.28)',
  'rgba(0, 145, 60, 0.28)',
];

/* ═══════════════════════════════════════════════════════════════
   CSS — with full responsive breakpoints
═══════════════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&display=swap');
*,*::before,*::after{box-sizing:border-box;}

@keyframes ff-scan{from{left:-100%}to{left:100%}}
.ff-scan{animation:ff-scan 2.6s cubic-bezier(0.4,0,0.2,1) infinite}
.fsc-table-scroll{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-bottom:20px;scrollbar-width:thin;scrollbar-color:rgba(0,98,51,0.2) transparent}
.fsc-table-scroll::-webkit-scrollbar{height:4px}
.fsc-table-scroll::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.2);border-radius:4px}

.ff-noise{
  position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.016;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:128px;
}

.ff-arr{
  width:40px;height:40px;border-radius:50%;
  border:1px solid rgba(0,0,0,0.10);background:#fff;
  display:flex;align-items:center;justify-content:center;
  color:#0f172a;cursor:pointer;flex-shrink:0;
  transition:background .18s,border-color .18s,transform .14s;
}
.ff-arr:hover{background:rgba(0,0,0,.05);border-color:rgba(0,0,0,.18);transform:scale(1.08)}
.ff-arr:active{transform:scale(.96)}

.ff-cta{
  display:inline-flex;align-items:center;gap:8px;
  padding:10px 22px;border-radius:8px;
  border:1px solid rgba(0,98,51,0.32);background:rgba(0,98,51,0.05);
  font-family:'DM Sans',sans-serif;
  font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;
  color:#006233;text-decoration:none;cursor:pointer;
  transition:background .2s,border-color .2s,transform .14s,box-shadow .2s;white-space:nowrap;
}
.ff-cta:hover{background:rgba(0,98,51,0.08);border-color:rgba(0,98,51,0.20);transform:translateY(-1px);box-shadow:0 6px 20px rgba(0,98,51,0.12)}

.ff-select{
  width:100%;padding:10px 36px 10px 14px;
  border:1px solid rgba(15,23,42,0.07);border-radius:10px;
  background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%230f172a' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat right 12px center;
  font-family:'DM Sans',sans-serif;font-size:13px;color:#0f172a;
  cursor:pointer;appearance:none;-webkit-appearance:none;
  transition:border-color .18s,box-shadow .18s;
}
.ff-select:focus{outline:none;border-color:rgba(0,98,51,0.32);box-shadow:0 0 0 3px rgba(0,98,51,0.08)}

.ff-tag{display:inline-flex;align-items:center;padding:3px 9px;border-radius:20px;background:rgba(0,98,51,0.08);border:1px solid rgba(0,98,51,0.12);font-family:'DM Sans',sans-serif;font-size:9px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#006233}

.me-card{
  display:flex;align-items:stretch;
  border-radius:16px;border:1px solid rgba(15,23,42,0.07);
  background:#fff;overflow:hidden;
  transition:border-color .22s,box-shadow .28s,transform .28s cubic-bezier(.22,1,.36,1);
}
.me-card:hover{border-color:rgba(0,98,51,0.20);box-shadow:0 10px 36px rgba(0,98,51,0.08),0 3px 10px rgba(0,0,0,0.04);transform:translateY(-3px)}
.me-card-actions{display:flex;align-items:center;justify-content:center;padding:0 22px;border-left:1px solid rgba(15,23,42,0.07)}

/* Hero card */
.ff-hcard{
  border-radius:22px;border:none;
  padding:26px 22px 22px;
  display:flex;flex-direction:column;position:relative;overflow:hidden;cursor:pointer;
  box-shadow:0 4px 28px -4px rgba(0,30,15,0.22);
  transition:box-shadow .42s ease,transform .42s cubic-bezier(.22,1,.36,1);
}
.ff-hcard:hover{box-shadow:0 28px 56px -14px rgba(0,30,15,0.36),0 10px 24px -8px rgba(0,0,0,0.14);transform:translateY(-6px)}

/* ─── FISCAL ─── */
.fsc-strip{
  display:grid;grid-template-columns:repeat(4,1fr);
  border:1px solid rgba(15,23,42,0.07);border-radius:14px;overflow:hidden;
  margin-bottom:clamp(1.8rem,3vw,2.8rem);
}
.fsc-stat{
  padding:clamp(16px,2.5vw,22px) clamp(14px,2vw,20px);border-right:1px solid rgba(15,23,42,0.07);
  position:relative;overflow:hidden;transition:background .25s;
}
.fsc-stat:last-child{border-right:none}
.fsc-stat::after{
  content:'';position:absolute;bottom:0;left:0;right:0;height:2px;
  background:linear-gradient(90deg,#006233,transparent);
  transform:scaleX(0);transform-origin:left;transition:transform .38s ease;
}
.fsc-stat:hover::after{transform:scaleX(1)}
.fsc-stat:hover{background:rgba(0,98,51,0.05)}
.fsc-stat-val{
  font-family:'DM Sans',sans-serif;
  font-size:clamp(1.5rem,3.5vw,2.2rem);font-weight:800;
  color:#006233;line-height:1;letter-spacing:-.03em;margin-bottom:5px;
}
.fsc-stat-label{
  font-family:'DM Sans',sans-serif;font-size: clamp(8px, 0.8vw, 9px);font-weight:700;
  letter-spacing:.22em;text-transform:uppercase;color:#0f172a;
}
.fsc-bar-wrap{height:2px;background:rgba(15,23,42,0.07);border-radius:1px;overflow:hidden;margin-top:10px}
.fsc-bar{height:100%;border-radius:1px;background:linear-gradient(90deg,#006233,#00a050);transition:width .9s cubic-bezier(.16,1,.3,1)}

/* ── Fiscal split panel — DESKTOP ── */
.fsc-grid{
  display:grid;grid-template-columns:minmax(240px, 300px) 1fr;
  border:1px solid rgba(15,23,42,0.07);border-radius:18px;overflow:hidden;
  box-shadow:0 4px 32px rgba(0,0,0,0.06);min-height:500px;
}
.fsc-nav{
  background:linear-gradient(180deg,rgba(0,98,51,0.05) 0%,#fff 100%);
  border-right:1px solid rgba(15,23,42,0.07);
  display:flex;flex-direction:column;min-height:0;
}
.fsc-nav-list{
  flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;
  display: flex; flex-direction: column;
}
.fsc-nav-list::-webkit-scrollbar{width:4px}
.fsc-nav-list::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.15);border-radius:4px}
.fsc-nav-hd{padding:18px 20px 14px;border-bottom:1px solid rgba(15,23,42,0.07);flex-shrink:0}
.fsc-nav-hd-label{font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#0f172a;margin:0}
.fsc-nav-btn{
  display:flex;align-items:center;padding:14px 20px;cursor:pointer;
  border-bottom:1px solid rgba(15,23,42,0.07);
  border-left:none;border-right:none;border-top:none;
  background:transparent;width:100%;text-align:left;
  position:relative;overflow:hidden;transition:background .2s;
  font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:#0f172a;
}
.fsc-nav-name{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:#0f172a;white-space:normal;word-break:break-word;line-height:1.4;}
.fsc-nav-btn.active{background:rgba(0,98,51,0.08)}
.fsc-nav-btn.active .fsc-nav-name{color:#006233;font-weight:700;}
.fsc-nav-btn::before{
  content:'';position:absolute;left:0;top:0;bottom:0;width:3px;
  background:#006233;transform:scaleY(0);transition:transform .22s ease;
}
.fsc-nav-btn.active::before{transform:scaleY(1)}
.fsc-nav-btn:hover:not(.active){background:rgba(0,98,51,0.05)}

/* ── Fiscal mobile select ── */
.fsc-mobile-select-wrap{
  display:none;
  padding:14px 16px;
  border-bottom:1px solid rgba(15,23,42,0.07);
  background:rgba(0,98,51,0.03);
}

.fsc-panel{display:flex;flex-direction:column;background:#fff;position:relative;overflow:hidden}
.fsc-panel-body{padding:clamp(20px,4vw,40px) clamp(20px,4.5vw,44px);flex:1;position:relative;z-index:1}
.fsc-panel-title{
  font-family:'DM Sans',sans-serif;
  font-size:clamp(1.2rem,2.4vw,1.85rem);font-weight:700;
  line-height:1.25;letter-spacing:-.02em;color:#0f172a;margin:0 0 4px;
}
.fsc-panel-desc{
  font-family:'DM Sans',sans-serif;font-size:clamp(14px,1.05vw,15.5px);font-weight:400;
  line-height:1.75;letter-spacing:.01em;color:#0f172a;margin:0;width:100%;max-width:100%;
}
.fsc-kp-grid{display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:10px}
.fsc-kp{
  display:flex;align-items:flex-start;gap:10px;
  padding:12px 14px;border-radius:10px;
  border:1px solid rgba(15,23,42,0.07);background:rgba(0,98,51,0.03);
}

.fsc-panel-foot{
  padding:18px clamp(20px,4vw,44px);border-top:1px solid rgba(15,23,42,0.07);
  display:flex;align-items:center;gap:16px;flex-wrap:wrap;
  position:relative;z-index:1;background:rgba(15,23,42,0.02);
}
.fsc-rate{display:flex;align-items:baseline;gap:6px}
.fsc-rate-num{
  font-family:'DM Sans',sans-serif;
  font-size:clamp(1.8rem,3vw,2.4rem);font-weight:800;
  color:#006233;letter-spacing:-.03em;line-height:1;
}
.fsc-vr{width:1px;height:32px;background:rgba(15,23,42,0.07);flex-shrink:0}
.fsc-adv{display:flex;flex-direction:column;gap:4px}
.fsc-adv-label{
  font-family:'DM Sans',sans-serif;font-size:8.5px;font-weight:700;
  letter-spacing:.18em;text-transform:uppercase;color:#0f172a;
}
.fsc-adv-bar-wrap{height:5px;width:140px;background:rgba(15,23,42,0.07);border-radius:3px;overflow:hidden}
.fsc-adv-bar{height:100%;border-radius:3px;background:linear-gradient(90deg,#006233,#00a050)}

.fsc-zones {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

/* ── Filter grids ── */
.filter-grid-bank,
.filter-grid-mec {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 28px;
  padding: clamp(14px, 2.5vw, 20px);
  border-radius: 14px;
  border: 1px solid rgba(15,23,42,0.07);
  background: #fff;
}

.bank-card-grid {
  display: grid;
  align-items: stretch;
  border-radius: 18px;
  border: 1px solid rgba(15,23,42,0.07);
  background: #fff;
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0,0,0,0.04);
  transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s ease, border-color 0.25s;
  position: relative;
}
.bank-card-grid::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, #006233, rgba(0,98,51,0.15));
  z-index: 5;
}
.bank-card-grid:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 48px rgba(0,98,51,0.10);
  border-color: rgba(0,98,51,0.15);
}
.bank-card-grid.img-left { grid-template-columns: minmax(200px, 32%) 1fr; }
.bank-card-grid.img-right { grid-template-columns: 1fr minmax(200px, 32%); }
@media (max-width: 900px) {
  .bank-card-grid.img-left, .bank-card-grid.img-right { grid-template-columns: 1fr; }
  .bank-img-cell { height: 180px; border-right: none !important; border-left: none !important; border-bottom: 1px solid rgba(15,23,42,0.05); }
}

.bank-img-cell {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(24px, 4vw, 48px);
  border-right: 1px solid rgba(15,23,42,0.05);
  position: relative;
}
.img-right .bank-img-cell {
  border-right: none;
  border-left: 1px solid rgba(15,23,42,0.05);
}
.bank-img-cell img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 4px 12px rgba(0,0,0,0.05));
  transition: transform 0.5s ease;
}
.bank-card-grid:hover .bank-img-cell img {
  transform: scale(1.05);
}

/* ════ TABLET (≤ 1024px) ════ */
@media (max-width: 1024px) {
  .fsc-grid { grid-template-columns: 220px 1fr; }
  .fsc-zones { grid-template-columns: repeat(2, 1fr); }
  .fsc-strip { grid-template-columns: repeat(2, 1fr); }
  .fsc-stat:nth-child(2n) { border-right: none; }
  .fsc-stat:nth-child(1), .fsc-stat:nth-child(2) { border-bottom: 1px solid rgba(15,23,42,0.07); }
}

/* ════ MOBILE LARGE (≤ 768px) ════ */
@media (max-width: 768px) {
  /* Fiscal grid: stack vertically, remove side nav */
  .fsc-grid {
    grid-template-columns: 1fr;
    min-height: auto;
    border-radius: 14px;
  }
  /* Hide the desktop sidebar nav on mobile */
  .fsc-nav {
    display: none;
  }
  /* Show the mobile select instead */
  .fsc-mobile-select-wrap {
    display: block;
  }
  /* Panel takes full width */
  .fsc-panel {
    border-radius: 0 0 14px 14px;
  }
  .fsc-panel-body {
    padding: 20px 18px;
  }
  .fsc-panel-title {
    font-size: clamp(1.1rem, 4vw, 1.4rem);
  }
  .fsc-panel-desc {
    font-size: 14px;
  }

  .fsc-strip { grid-template-columns: 1fr; }
  .fsc-stat { border-right: none; border-bottom: 1px solid rgba(15,23,42,0.07); }
  .fsc-stat:last-child { border-bottom: none; }

  .bank-card-grid { grid-template-columns: 1fr !important; }
  .bank-img-cell { height: 180px; order: -1 !important; }
  .bank-content-cell { order: 1 !important; }

  .fsc-zones { grid-template-columns: 1fr; }

  .me-card { flex-direction: column; }
  .me-card-actions { border-left: none; border-top: 1px solid rgba(15,23,42,0.07); padding: 18px 22px; justify-content: flex-start; }

  .fsc-panel-foot { flex-direction: column; align-items: flex-start; gap: 14px; }
  .fsc-doc-link { margin-left: 0; width: 100%; justify-content: center; }
  .fsc-table-inner { min-width: 500px; }
}

/* ════ MOBILE SMALL (≤ 480px) ════ */
@media (max-width: 480px) {
  .section-head-flex { flex-direction: column; align-items: flex-start !important; }
  .filter-grid-bank, .filter-grid-mec { padding: 12px; }
  .tableau-select-row { flex-direction: column; align-items: stretch; }
  .tableau-select-controls { flex-direction: column; align-items: stretch; }
  .tableau-select-controls select { width: 100%; min-width: unset !important; }
  .fsc-table-inner { min-width: 400px; }
  .fsc-grid { border-radius: 12px; }
  .fsc-panel-body { padding: 16px 14px; }
  .pagination-row { gap: 6px; }
  .pagination-row button { width: 32px; height: 32px; font-size: 11px; }
}
`;

/* ═══════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════ */
const HERO_CARDS = [
  { id: 's2', icon: CreditCard, label: 'Produits bancaires', sub: 'Crédits, leasing, capital' },
  { id: 's3', icon: Building2, label: 'Institutions financières', sub: 'Banques & organismes' },
  { id: 's4', icon: Shield, label: 'Mécanismes de financement', sub: 'Garanties & soutien' },
];
const BANK_PAGE_SIZE = 3;
const MEC_PAGE_SIZE = 6;
const BANK_IMG_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect fill="#eef2f6" width="600" height="400"/><text x="300" y="200" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="14">Image</text></svg>',
  );
const PARTNER_LOGO_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80" viewBox="0 0 240 80"><rect fill="#f8fafc" width="240" height="80"/><rect x="1" y="1" width="238" height="78" fill="none" stroke="#e2e8f0"/><text x="120" y="44" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="11">Logo</text></svg>',
  );

/* Official tax tables */
const TAXE_PRO_HEADERS = ['CLASSE SELON LES PROFESSIONS', "TAUX D'IMPOSITION"];
const TAXE_PRO_ROWS = [
  { classe: 'Classe 3', taux: '10 %' },
  { classe: 'Classe 2', taux: '20 %' },
  { classe: 'Classe 1', taux: '30 %' },
];
const TSC_HEADERS = ["TAUX D'IMPOSITION", 'BIENS CONCERNÉS'];
const TSC_ROWS = [
  { taux: '10,50%', biens: 'Biens situés dans les périmètres urbains, dans les centres délimités, et dans les stations estivales, hivernales et thermales' },
  { taux: '6,50%', biens: "Biens situés dans les zones non citées ci-dessus et couvertes par un plan d'aménagement" },
];
const TVA_HEADERS = ["PRODUIT & PRESTATION / TAUX D'IMPOSITION", '2023', '2024', '2025', '2026'];
const TVA_ROWS = [
  { produit: "Eau, Prestations d'Assainissement et location de compteurs d'eau", y2023: '7%', y2024: '8%', y2025: '9%', y2026: '10%' },
  { produit: 'Energie Electrique', y2023: '14%', y2024: '16%', y2025: '18%', y2026: '20%', bold2024: true },
  { produit: "Location de compteurs d'électricité", y2023: '7%', y2024: '11%', y2025: '15%', y2026: '20%', bold2024: true },
  { produit: 'Sucre raffiné', y2023: '7%', y2024: '8%', y2025: '9%', y2026: '10%', bold2024: true },
  { produit: 'Opérations de transport de voyageurs et de marchandises', y2023: '14%', y2024: '16%', y2025: '18%', y2026: '20%', bold2024: true },
  { produit: "Production de l'énergie électrique de sources renouvelables", y2023: '14%', y2024: '12%', y2025: '10%', y2026: '10%', bold2024: true },
  { produit: 'Transports urbains, transports de voyageurs et de marchandises sur routes', y2023: '14%', y2024: '13%', y2025: '12%', y2026: '10%', bold2024: true },
  { produit: "Prestations de services rendues par tout agent démarcheur ou courtier d'assurances", y2023: '14%', y2024: '13%', y2025: '10%', y2026: '10%', bold2024: true },
];
const IR_HEADERS = ['REVENUS ANNUELS (MAD)', 'TAUX NORMAL'];
const IR_ROWS = [
  { revenus: 'Inférieur à 30 000 DH', taux: '0%' },
  { revenus: 'De 30 001 à 50 000 DH', taux: '10%' },
  { revenus: 'De 50 001 à 60 000 DH', taux: '20%' },
  { revenus: 'De 60 001 à 80 000 DH', taux: '30%' },
  { revenus: 'De 80 001 à 180 000 DH', taux: '34%' },
  { revenus: 'Plus de 180 000 DH', taux: '38%' },
];
const IS_HEADERS = ['MONTANT DU BÉNÉFICE NET', 'TAUX NORMAL'];
const IS_ROWS = [
  { montant: 'Inférieur ou égal à 100 000 000 DH *', taux: '20%' },
  { montant: 'Supérieur ou égal à 100 000 000 DH **', taux: '35%' },
  { montant: 'Etablissements de crédit et organismes assimilés ***', taux: '40%' },
];
const TABLEAUX_OFFICIELS_OPTIONS = [
  { id: 'taxe_pro', label: 'Taxe professionnelle' },
  { id: 'tsc', label: 'Taxe de services communaux' },
  { id: 'tva', label: 'Alignement TVA 2023-2026' },
  { id: 'ir', label: 'Barème proportionnel IR' },
  { id: 'is', label: 'Barème proportionnel IS' },
];

/* ═══════════════════════════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════════════════════════ */
function Kicker({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}>
      <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,.32))' }} />
        <div className="ff-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right,transparent,${G},transparent)` }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '.32em', textTransform: 'uppercase', color: DARK }}>
        {label}
      </span>
    </div>
  );
}

function SectionHead({ kicker, title, green, sub, inV }) {
  return (
    <div style={{ marginBottom: 'clamp(1.8rem,3.5vw,3rem)' }}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={inV ? { opacity: 1, y: 0 } : {}} transition={{ duration: .55, ease: [.22, 1, .36, 1] }}>
        <Kicker label={kicker} />
      </motion.div>
      <motion.h2 initial={{ opacity: 0, y: 18 }} animate={inV ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: .7, delay: .07, ease: [.16, 1, .3, 1] }}
        style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.4rem,3.2vw,2.6rem)', fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.022em', color: DARK, margin: 0 }}>
        {title} <span style={{ color: G }}>{green}</span>
      </motion.h2>
      {sub && (
        <motion.p initial={{ opacity: 0 }} animate={inV ? { opacity: 1 } : {}} transition={{ duration: .5, delay: .2 }}
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 14.5,
            fontWeight: 400,
            color: DARK,
            marginTop: 10,
            lineHeight: 1.8,
            maxWidth: 620,
            textAlign: 'justify',
            textWrap: 'pretty',
            overflowWrap: 'anywhere',
            hyphens: 'auto',
          }}>
          {sub}
        </motion.p>
      )}
      <motion.div initial={{ scaleX: 0 }} animate={inV ? { scaleX: 1 } : {}}
        transition={{ duration: .55, delay: .26, ease: [.22, 1, .36, 1] }}
        style={{ height: 1, width: 52, marginTop: 18, background: `linear-gradient(to right,${G},transparent)`, transformOrigin: 'left' }} />
    </div>
  );
}

function Section({ id, children }) {
  return (
    <section id={id} style={{ padding: 'clamp(3rem,6vw,5.5rem) 0', borderTop: `1px solid ${RULE}`, scrollMarginTop: 32, background: '#fff' }}>
      {children}
    </section>
  );
}

function FilterSelect({ label, options, value, onChange }) {
  const norm = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: DARK }}>{label}</label>
      <select className="ff-select" value={value} onChange={e => onChange(e.target.value)}>
        {norm.map((o, i) => (
          <option key={`${label}-${o.value}-${i}`} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function bankFilterLabelKey(label) {
  return String(label || '').trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function bankTermOptions(terms, allLabel) {
  const base = [{ value: '', label: allLabel }];
  if (!Array.isArray(terms)) return base;
  const seenId = new Set();
  const rows = [];
  for (const t of terms) {
    if (!t || t.id == null || t.id === '') continue;
    const id = String(t.id);
    const label = String(t.name || id).trim();
    if (!label || seenId.has(id)) continue;
    seenId.add(id);
    rows.push({ id, label });
  }
  const groups = new Map();
  for (const r of rows) {
    const k = bankFilterLabelKey(r.label);
    if (!k) continue;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  const merged = [];
  for (const [, group] of groups) {
    group.sort((a, b) => a.id.localeCompare(b.id));
    merged.push({ value: group.map((g) => g.id).join(','), label: group[0].label });
  }
  merged.sort((a, b) => a.label.localeCompare(b.label, 'fr', { sensitivity: 'base' }));
  return base.concat(merged);
}

/* Institutions carousel */
const CARD_W = 168, CARD_GAP = 16;
function InstitutionsCarousel({ items = [], loading = false, error = '' }) {
  const trackRef = useRef(null), paused = useRef(false), animRef = useRef(null), posRef = useRef(0);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !Array.isArray(items) || items.length === 0) return;
    track.style.transform = 'translateX(0px)';
    posRef.current = 0;
    const baseItems = Array.from(track.children);
    baseItems.forEach((item) => {
      const c = item.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
    const totalW = baseItems.length * (CARD_W + CARD_GAP);
    let last = null;
    function step(ts) {
      if (!last) last = ts; const dt = ts - last; last = ts;
      if (!paused.current) {
        posRef.current += dt * 0.032;
        if (posRef.current >= totalW) posRef.current -= totalW;
        track.style.transform = `translateX(-${posRef.current}px)`;
      }
      animRef.current = requestAnimationFrame(step);
    }
    animRef.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(animRef.current);
      const baseLen = baseItems.length;
      while (track.children.length > baseLen) track.removeChild(track.lastChild);
    };
  }, [items]);
  const slideManual = d => { posRef.current = Math.max(0, posRef.current + d * (CARD_W + CARD_GAP)); };

  if (loading) return <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: DARK }}>Chargement des partenaires…</p>;
  if (error) return <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#b91c1c' }}>{error}</p>;
  if (!Array.isArray(items) || items.length === 0) return <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: DARK }}>Aucun partenaire à afficher.</p>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginBottom: 18 }}>
        <button className="ff-arr" onClick={() => slideManual(-1)}><ArrowLeft size={16} strokeWidth={2.2} /></button>
        <button className="ff-arr" onClick={() => slideManual(1)}><ArrowRight size={16} strokeWidth={2.2} /></button>
      </div>
      <div style={{ position: 'relative', overflow: 'hidden' }} onMouseEnter={() => { paused.current = true }} onMouseLeave={() => { paused.current = false }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 60, background: 'linear-gradient(to right,#fff,transparent)', zIndex: 2, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 60, background: 'linear-gradient(to left,#fff,transparent)', zIndex: 2, pointerEvents: 'none' }} />
        <div ref={trackRef} style={{ display: 'flex', gap: CARD_GAP, willChange: 'transform', paddingBottom: 4 }}>
          {items.map((inst) => (
            <a key={inst.id} href={inst.linkUrl || undefined} target={inst.linkUrl ? '_blank' : undefined} rel={inst.linkUrl ? 'noopener noreferrer' : undefined}
              style={{ width: CARD_W, minWidth: CARD_W, height: 152, boxSizing: 'border-box', borderRadius: 16, border: `1px solid ${RULE}`, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', padding: '12px 10px', gap: 8, flexShrink: 0, overflow: 'hidden', cursor: 'pointer', transition: 'border-color .22s,box-shadow .25s,transform .22s', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', textDecoration: 'none' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = G_20; e.currentTarget.style.boxShadow = `0 8px 28px rgba(0,98,51,0.10)`; e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = RULE; e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              <div style={{ width: '100%', height: 44, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={(inst.logoUrl && resolveFileUrl(inst.logoUrl)) || PARTNER_LOGO_PLACEHOLDER} alt={inst.title || 'Partenaire'} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }} loading="lazy" decoding="async" />
              </div>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 600, color: DARK, textAlign: 'center', lineHeight: 1.35, margin: 0, width: '100%', flex: '1 1 auto', minHeight: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{inst.title}</p>
              {!inst.linkUrl
                ? <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: '#64748b', flexShrink: 0, lineHeight: 1.2 }}>Lien indisponible</span>
                : <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: G, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', flexShrink: 0, lineHeight: 1.2, marginTop: 'auto' }}>Visiter</span>
              }
            </a>
          ))}
        </div>
      </div>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: DARK, marginTop: 16, letterSpacing: '.03em' }}>
        Logos partenaires — cliquez sur un logo pour ouvrir le site officiel
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   FISCAL SECTION  — RESPONSIVE FIX
   • Desktop (> 768px): original two-column layout (nav sidebar + panel)
   • Mobile  (≤ 768px): <select> dropdown replaces the sidebar nav
═══════════════════════════════════════════════════════════════ */
function FiscalSection({ inV }) {
  const [fiscalItems, setFiscalItems] = useState([]);
  const [fiscalLoading, setFiscalLoading] = useState(true);
  const [active, setActive] = useState('');
  const [tableauSelect, setTableauSelect] = useState(TABLEAUX_OFFICIELS_OPTIONS[0].id);

  useEffect(() => {
    let cancelled = false;
    setFiscalLoading(true);
    get(API_FISCALITE_SECTION)
      .then((data) => {
        if (cancelled) return;
        const raw = (data && Array.isArray(data.items)) ? data.items : [];
        const mapped = raw
          .map((n) => ({ id: n.id || '', title: n.title || '', shortTitle: n.title || '', desc: n.description || '' }))
          .filter((n) => n.id && (n.title || n.desc));
        setFiscalItems(mapped);
        setActive(mapped.length ? mapped[0].id : '');
      })
      .catch(() => { if (!cancelled) { setFiscalItems([]); setActive(''); } })
      .finally(() => { if (!cancelled) setFiscalLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const item = fiscalItems.find(f => f.id === active) || fiscalItems[0];

  const tableBaseStyle = { border: `1px solid ${RULE}`, borderRadius: 14, overflow: 'hidden', marginTop: 16 };
  const thStyle = { padding: '12px 16px', fontFamily: "'DM Sans',sans-serif", fontSize: '8.5px', fontWeight: 700, letterSpacing: '.24em', textTransform: 'uppercase', color: '#fff', background: G, borderRight: '1px solid rgba(255,255,255,0.12)' };
  const tdStyle = (i) => ({ padding: '13px 16px', fontFamily: "'DM Sans',sans-serif", fontSize: '12.5px', color: DARK, background: i % 2 === 0 ? '#fff' : 'rgba(15,23,42,0.02)', borderBottom: '1px solid rgba(15,23,42,0.06)' });

  return (
    <Section id="s5">
      <SectionHead
        kicker="Fiscalité"
        title="Un cadre fiscal"
        green="attrayant pour l'investissement"
        sub="Explorez les principaux dispositifs fiscaux applicables à l'investissement au Maroc, incluant les régimes d'imposition, exonérations, avantages et mécanismes spécifiques selon la nature du projet."
        inV={inV}
      />

      <motion.div
        className="fsc-grid"
        initial={{ opacity: 0, y: 18 }}
        animate={inV ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: .7, delay: .18, ease: [.16, 1, .3, 1] }}
      >
        {/* ── Desktop sidebar nav (hidden on mobile via CSS) ── */}
        <nav className="fsc-nav">
          <div className="fsc-nav-hd">
            <p className="fsc-nav-hd-label">
              {fiscalLoading ? 'Chargement…' : `${fiscalItems.length} dispositifs fiscaux`}
            </p>
          </div>
          <div className="fsc-nav-list">
            {fiscalItems.map(f => (
              <button
                key={f.id}
                className={`fsc-nav-btn${active === f.id ? ' active' : ''}`}
                onClick={() => setActive(f.id)}
              >
                <span className="fsc-nav-name">{f.shortTitle || f.title}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* ── Panel (with mobile select injected at the top) ── */}
        {fiscalLoading ? (
          <div className="fsc-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK }}>Chargement des dispositifs fiscaux…</p>
          </div>
        ) : fiscalItems.length === 0 ? (
          <div className="fsc-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK }}>Aucun dispositif fiscal disponible.</p>
          </div>
        ) : (
          <div className="fsc-panel">
            {/* Mobile-only select dropdown (shown via CSS on ≤768px) */}
            <div className="fsc-mobile-select-wrap">
              <label style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: '.2em',
                textTransform: 'uppercase',
                color: DARK,
                display: 'block',
                marginBottom: 6,
              }}>
                {fiscalItems.length} dispositifs fiscaux
              </label>
              <select
                className="ff-select"
                value={active}
                onChange={e => setActive(e.target.value)}
              >
                {fiscalItems.map(f => (
                  <option key={f.id} value={f.id}>{f.shortTitle || f.title}</option>
                ))}
              </select>
            </div>

            {/* Panel body with animated content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: .3, ease: [.16, 1, .3, 1] }}
                style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
              >
                <div className="fsc-panel-body">
                  <h3 className="fsc-panel-title">{item?.title}</h3>
                  <div style={{ height: 1, width: 36, background: `linear-gradient(to right,${G},transparent)`, margin: '10px 0 14px' }} />
                  <p className="fsc-panel-desc">{item?.desc}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Official tables */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={inV ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: .6, delay: .36, ease: [.16, 1, .3, 1] }}
        style={{ marginTop: 'clamp(1.8rem,3vw,2.8rem)' }}
      >
        <div className="tableau-select-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
          <div><Kicker label="Barèmes et taux officiels" /></div>
          <div className="tableau-select-controls" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: DARK, whiteSpace: 'nowrap' }}>Choisir un tableau</label>
            <select className="ff-select" value={tableauSelect} onChange={e => setTableauSelect(e.target.value)} style={{ minWidth: 260 }}>
              {TABLEAUX_OFFICIELS_OPTIONS.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {tableauSelect === 'taxe_pro' && (
            <motion.div key="taxe_pro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.1rem,2.2vw,1.6rem)', fontWeight: 600, color: DARK, margin: '0 0 14px' }}>Taxe professionnelle</h3>
              <div className="fsc-table-scroll">
                <div className="fsc-table-inner" style={tableBaseStyle}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', background: G }}>
                    {TAXE_PRO_HEADERS.map((h, i) => <div key={i} style={{ ...thStyle, borderRight: i === 0 ? '1px solid rgba(255,255,255,0.12)' : 'none' }}>{h}</div>)}
                  </div>
                  {TAXE_PRO_ROWS.map((r, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr' }}>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)' }}>{r.classe}</div>
                      <div style={tdStyle(i)}>{r.taux}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          {tableauSelect === 'tsc' && (
            <motion.div key="tsc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.1rem,2.2vw,1.6rem)', fontWeight: 600, color: DARK, margin: '0 0 14px' }}>Taxe de services communaux</h3>
              <div className="fsc-table-scroll">
                <div className="fsc-table-inner" style={tableBaseStyle}>
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', background: G }}>
                    {TSC_HEADERS.map((h, i) => <div key={i} style={{ ...thStyle, borderRight: i === 0 ? '1px solid rgba(255,255,255,0.12)' : 'none' }}>{h}</div>)}
                  </div>
                  {TSC_ROWS.map((r, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '120px 1fr' }}>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)' }}>{r.taux}</div>
                      <div style={tdStyle(i)}>{r.biens}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          {tableauSelect === 'tva' && (
            <motion.div key="tva" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.1rem,2.2vw,1.6rem)', fontWeight: 600, color: DARK, margin: '0 0 14px' }}>Alignement des taux actuels de la TVA en deux taux normaux d'ici 2026</h3>
              <div className="fsc-table-scroll">
                <div className="fsc-tva-inner" style={tableBaseStyle}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', background: '#1e3a5f' }}>
                    {TVA_HEADERS.map((h, i) => <div key={i} style={{ ...thStyle, background: '#1e3a5f', borderRight: i < TVA_HEADERS.length - 1 ? '1px solid rgba(255,255,255,0.12)' : 'none' }}>{h}</div>)}
                  </div>
                  {TVA_ROWS.map((r, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)' }}>{r.produit}</div>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)', textAlign: 'right' }}>{r.y2023}</div>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)', textAlign: 'right', fontWeight: r.bold2024 ? 700 : 400 }}>{r.y2024}</div>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)', textAlign: 'right' }}>{r.y2025}</div>
                      <div style={{ ...tdStyle(i), textAlign: 'right' }}>{r.y2026}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          {tableauSelect === 'ir' && (
            <motion.div key="ir" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.1rem,2.2vw,1.6rem)', fontWeight: 600, color: DARK, margin: '0 0 14px' }}>Barème proportionnel relatif à l'IR</h3>
              <div className="fsc-table-scroll">
                <div className="fsc-table-inner" style={tableBaseStyle}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', background: '#1e3a5f' }}>
                    {IR_HEADERS.map((h, i) => <div key={i} style={{ ...thStyle, background: '#1e3a5f', borderRight: i === 0 ? '1px solid rgba(255,255,255,0.12)' : 'none', textAlign: i === 1 ? 'right' : 'left' }}>{h}</div>)}
                  </div>
                  {IR_ROWS.map((r, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr' }}>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)' }}>{r.revenus}</div>
                      <div style={{ ...tdStyle(i), textAlign: 'right' }}>{r.taux}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          {tableauSelect === 'is' && (
            <motion.div key="is" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.1rem,2.2vw,1.6rem)', fontWeight: 600, color: DARK, margin: '0 0 14px' }}>Barème proportionnel relatif à l'IS</h3>
              <div className="fsc-table-scroll">
                <div className="fsc-table-inner" style={tableBaseStyle}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', background: '#1e3a5f' }}>
                    {IS_HEADERS.map((h, i) => <div key={i} style={{ ...thStyle, background: '#1e3a5f', borderRight: i === 0 ? '1px solid rgba(255,255,255,0.12)' : 'none', textAlign: i === 1 ? 'right' : 'left' }}>{h}</div>)}
                  </div>
                  {IS_ROWS.map((r, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr' }}>
                      <div style={{ ...tdStyle(i), borderRight: '1px solid rgba(15,23,42,0.06)' }}>{r.montant}</div>
                      <div style={{ ...tdStyle(i), textAlign: 'right' }}>{r.taux}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </Section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════════ */
function FinancementFiscalitePage() {
  const heroRef = useRef(null), s2Ref = useRef(null), s3Ref = useRef(null),
    s4Ref = useRef(null), s5Ref = useRef(null);
  const heroIn = useInView(heroRef, { once: true, margin: '-60px' });
  const s2In = useInView(s2Ref, { once: true, margin: '-60px' });
  const s3In = useInView(s3Ref, { once: true, margin: '-60px' });
  const s4In = useInView(s4Ref, { once: true, margin: '-60px' });
  const s5In = useInView(s5Ref, { once: true, margin: '-60px' });

  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const [bankTaxonomies, setBankTaxonomies] = useState({});
  const [bankTaxonomiesErr, setBankTaxonomiesErr] = useState(null);
  const [fInstitution, setFInstitution] = useState('');
  const [fProduit, setFProduit] = useState('');
  const [fTypeBanque, setFTypeBanque] = useState('');
  const [fTypeProduit, setFTypeProduit] = useState('');
  const [bankPage, setBankPage] = useState(1);
  const [bankLoading, setBankLoading] = useState(true);
  const [bankErr, setBankErr] = useState(null);
  const [bankItems, setBankItems] = useState([]);
  const [bankTotal, setBankTotal] = useState(null);
  const [bankTotalPages, setBankTotalPages] = useState(null);
  const [bankHasNext, setBankHasNext] = useState(false);
  const [partnersItems, setPartnersItems] = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [partnersErr, setPartnersErr] = useState(null);
  const bankCardsAnchorRef = useRef(null);
  const bankPageSeenRef = useRef(bankPage);

  const fetchBankTaxonomies = useCallback(() => {
    get(API_SOLUTIONS_BANCAIRES_LOOKUPS, {}, { cache: { enabled: false } })
      .then((data) => { setBankTaxonomies(data && typeof data === 'object' ? data : {}); setBankTaxonomiesErr(null); })
      .catch((e) => { setBankTaxonomies({}); setBankTaxonomiesErr(e?.message || 'Erreur'); });
  }, []);

  const fetchBankProduits = useCallback(() => {
    setBankLoading(true); setBankErr(null);
    const q = { page: bankPage, limit: BANK_PAGE_SIZE };
    if (fInstitution) q.institution = fInstitution;
    if (fProduit) q.produit = fProduit;
    if (fTypeBanque) q.type_banque = fTypeBanque;
    if (fTypeProduit) q.type_produit = fTypeProduit;
    get(API_SOLUTIONS_BANCAIRES_PRODUITS, q, { cache: { enabled: false } })
      .then((data) => {
        setBankItems((data && Array.isArray(data.items)) ? data.items : []);
        setBankTotal(typeof data?.total === 'number' ? data.total : null);
        setBankTotalPages(typeof data?.totalPages === 'number' ? data.totalPages : null);
        setBankHasNext(Boolean(data?.hasNext));
      })
      .catch((e) => { setBankItems([]); setBankTotal(null); setBankTotalPages(null); setBankHasNext(false); setBankErr(e?.message || 'Impossible de charger les produits.'); })
      .finally(() => setBankLoading(false));
  }, [bankPage, fInstitution, fProduit, fTypeBanque, fTypeProduit]);

  const fetchPartenaires = useCallback(() => {
    setPartnersLoading(true); setPartnersErr(null);
    get(API_PARTENAIRES, {}, { cache: { enabled: true, ttlMs: 120_000 } })
      .then((data) => { setPartnersItems(((data && Array.isArray(data.items)) ? data.items : []).filter((p) => p && p.id && p.title)); })
      .catch((e) => { setPartnersItems([]); setPartnersErr(e?.message || 'Impossible de charger les partenaires.'); })
      .finally(() => setPartnersLoading(false));
  }, []);

  useEffect(() => {
    clearResponseCache((k) => typeof k === 'string' && (k.includes('/api/portail/bank-solutions/') || k.includes('/api/portail/mecanismes-financement/') || k.includes('/api/portail/partenaires')));
    fetchBankTaxonomies();
    fetchPartenaires();
  }, [fetchBankTaxonomies, fetchPartenaires]);

  useEffect(() => { fetchBankProduits(); }, [fetchBankProduits]);

  useEffect(() => {
    if (bankLoading || bankPageSeenRef.current === bankPage) return;
    bankPageSeenRef.current = bankPage;
    requestAnimationFrame(() => { bankCardsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }, [bankPage, bankLoading]);

  const [mecTaxonomies, setMecTaxonomies] = useState({});
  const [mecTaxonomiesErr, setMecTaxonomiesErr] = useState(null);
  const [fMecTypeSoutien, setFMecTypeSoutien] = useState('');
  const [fMecTypeOrganisme, setFMecTypeOrganisme] = useState('');
  const [fMecCible, setFMecCible] = useState('');
  const [fMecOrganisme, setFMecOrganisme] = useState('');
  const [mecPage, setMecPage] = useState(1);
  const [mecLoading, setMecLoading] = useState(true);
  const [mecErr, setMecErr] = useState(null);
  const [mecItems, setMecItems] = useState([]);
  const [mecTotal, setMecTotal] = useState(null);
  const [mecTotalPages, setMecTotalPages] = useState(null);
  const [mecHasNext, setMecHasNext] = useState(false);
  const mecCardsAnchorRef = useRef(null);
  const mecPageSeenRef = useRef(mecPage);

  const fetchMecTaxonomies = useCallback(() => {
    get(API_MECANISMES_LOOKUPS, {}, { cache: { enabled: false } })
      .then((data) => { setMecTaxonomies(data && typeof data === 'object' ? data : {}); setMecTaxonomiesErr(null); })
      .catch((e) => { setMecTaxonomies({}); setMecTaxonomiesErr(e?.message || 'Erreur'); });
  }, []);

  const fetchMecItems = useCallback(() => {
    setMecLoading(true); setMecErr(null);
    const q = { page: mecPage, limit: MEC_PAGE_SIZE };
    if (fMecTypeSoutien) q.type_soutien = fMecTypeSoutien;
    if (fMecTypeOrganisme) q.type_organisme = fMecTypeOrganisme;
    if (fMecCible) q.cible_normalise = fMecCible;
    if (fMecOrganisme) q.organisme = fMecOrganisme;
    get(API_MECANISMES_ITEMS, q, { cache: { enabled: false } })
      .then((data) => {
        setMecItems((data && Array.isArray(data.items)) ? data.items : []);
        setMecTotal(typeof data?.total === 'number' ? data.total : null);
        setMecTotalPages(typeof data?.totalPages === 'number' ? data.totalPages : null);
        setMecHasNext(Boolean(data?.hasNext));
      })
      .catch((e) => { setMecItems([]); setMecTotal(null); setMecTotalPages(null); setMecHasNext(false); setMecErr(e?.message || 'Impossible de charger les mécanismes.'); })
      .finally(() => setMecLoading(false));
  }, [mecPage, fMecTypeSoutien, fMecTypeOrganisme, fMecCible, fMecOrganisme]);

  useEffect(() => { fetchMecTaxonomies(); }, [fetchMecTaxonomies]);
  useEffect(() => { fetchMecItems(); }, [fetchMecItems]);

  useEffect(() => {
    if (mecLoading || mecPageSeenRef.current === mecPage) return;
    mecPageSeenRef.current = mecPage;
    requestAnimationFrame(() => { mecCardsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }, [mecPage, mecLoading]);

  const refreshBankSolutions = useCallback(() => { fetchBankTaxonomies(); fetchBankProduits(); }, [fetchBankTaxonomies, fetchBankProduits]);
  const refreshMecanismes = useCallback(() => { fetchMecTaxonomies(); fetchMecItems(); }, [fetchMecTaxonomies, fetchMecItems]);
  const refreshFinancementCms = useCallback(() => { refreshBankSolutions(); refreshMecanismes(); fetchPartenaires(); }, [refreshBankSolutions, refreshMecanismes, fetchPartenaires]);

  const resetBankFilters = () => { setFInstitution(''); setFProduit(''); setFTypeBanque(''); setFTypeProduit(''); setBankPage(1); };
  const resetMecFilters = () => { setFMecTypeSoutien(''); setFMecTypeOrganisme(''); setFMecCible(''); setFMecOrganisme(''); setMecPage(1); };

  const optInstitution = bankTermOptions(bankTaxonomies.institution_bancaire, 'Toutes les institutions');
  const optProduit = bankTermOptions(bankTaxonomies.produit_bancaire, 'Tous les produits');
  const optTypeBanque = bankTermOptions(bankTaxonomies.type_banque, 'Tous les types de banque');
  const optTypeProduit = bankTermOptions(bankTaxonomies.type_produit_bancaire, 'Tous les types de produit');
  const optMecTypeSoutien = bankTermOptions(mecTaxonomies.type_soutien, 'Tous les types de soutien');
  const optMecTypeOrganisme = bankTermOptions(mecTaxonomies.type_organisme, "Tous les types d'organisme");
  const optMecCible = bankTermOptions(mecTaxonomies.cible_normalise, 'Toutes les cibles');
  const optMecOrganisme = bankTermOptions(mecTaxonomies.organisme, 'Tous les organismes');

  const bankCountLabel = bankTotal != null ? `${bankTotal} produit${bankTotal !== 1 ? 's' : ''} disponible${bankTotal !== 1 ? 's' : ''}` : (bankLoading ? 'Chargement…' : '');
  const bankPaginationMode = bankTotalPages != null && bankTotalPages > 1;
  const bankPrevDisabled = bankPage <= 1;
  const bankNextDisabled = bankPaginationMode ? bankPage >= bankTotalPages : !bankHasNext;

  const mecCountLabel = mecTotal != null ? `${mecTotal} mécanisme${mecTotal !== 1 ? 's' : ''}` : (mecLoading ? 'Chargement…' : '');
  const mecPaginationMode = mecTotalPages != null && mecTotalPages > 1;
  const mecPrevDisabled = mecPage <= 1;
  const mecNextDisabled = mecPaginationMode ? mecPage >= mecTotalPages : !mecHasNext;

  const partnersCountLabel = partnersItems.length > 0 ? `${partnersItems.length} partenaire${partnersItems.length !== 1 ? 's' : ''} de financement` : (partnersLoading ? 'Chargement…' : '');

  return (
    <>
      <style>{CSS}</style>
      <div style={{ background: '#fff', color: DARK, fontFamily: "'DM Sans',sans-serif", position: 'relative', overflow: 'hidden' }}>
        <div className="ff-noise" />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1rem,5vw,3.5rem)' }}>

          <HeroSection heroRef={heroRef} heroIn={heroIn} go={go} />

          {/* ════ S2 — Produits bancaires ════ */}
          <Section id="s2">
            <div ref={s2Ref}>
              <div className="section-head-flex" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 'clamp(1.2rem,2.5vw,2rem)' }}>
                <div style={{ flex: 1 }}>
                  <SectionHead kicker="Solutions bancaires" title="Des solutions bancaires adaptées à " green="votre investissement"
                    sub="Identifiez les produits bancaires les plus adaptés à votre projet d'investissement en filtrant par banque, type de produit bancaire et besoin de financement." inV={s2In} />
                </div>
                {!bankLoading && bankCountLabel && (
                  <motion.span initial={{ opacity: 0 }} animate={s4In ? { opacity: 1 } : {}} transition={{ delay: .25 }}
                    style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: G, background: G_05, padding: '6px 14px', borderRadius: 100, border: `1px solid ${G_12}`, marginBottom: 'clamp(1rem, 2vw, 2rem)' }}>
                    {bankCountLabel}
                  </motion.span>
                )}
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={s2In ? { opacity: 1, y: 0 } : {}} transition={{ duration: .5, delay: .15 }}
                className="filter-grid-bank">
                <FilterSelect label="Institution bancaire" options={optInstitution} value={fInstitution} onChange={v => { setFInstitution(v); setBankPage(1); }} />
                <FilterSelect label="Produit bancaire" options={optProduit} value={fProduit} onChange={v => { setFProduit(v); setBankPage(1); }} />
                <FilterSelect label="Type de banque" options={optTypeBanque} value={fTypeBanque} onChange={v => { setFTypeBanque(v); setBankPage(1); }} />
                <FilterSelect label="Type de produit bancaire" options={optTypeProduit} value={fTypeProduit} onChange={v => { setFTypeProduit(v); setBankPage(1); }} />
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button type="button" className="ff-cta" onClick={resetBankFilters} style={{ height: 40, padding: '0 18px' }}><Search size={12} /> Réinitialiser</button>
                </div>
              </motion.div>
              {bankTaxonomiesErr && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#b45309', margin: '0 0 12px' }}>Filtres : {bankTaxonomiesErr}</p>}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                {bankErr && <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#b91c1c' }}>{bankErr}</span>}
              </div>
              <div ref={bankCardsAnchorRef} style={{ scrollMarginTop: '88px' }} />
              <AnimatePresence mode="wait">
                <motion.div key={`${fInstitution}-${fProduit}-${fTypeBanque}-${fTypeProduit}-${bankPage}`}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: .35, ease: [.16, 1, .3, 1] }} style={{ position: 'relative', minHeight: 200 }}>

                  {bankLoading && bankItems.length > 0 && (
                    <div style={{ position: 'absolute', inset: -8, zIndex: 10, background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(1px)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ background: '#fff', padding: '10px 20px', borderRadius: 30, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${G_12}` }}>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          style={{ width: 14, height: 14, border: `2px solid ${G}`, borderTopColor: 'transparent', borderRadius: '50%' }} />
                        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: DARK }}>Mise à jour…</span>
                      </div>
                    </div>
                  )}

                  {bankLoading && bankItems.length === 0 ? (
                    <div style={{ padding: '48px 24px', textAlign: 'center', borderRadius: 16, border: `1px solid ${RULE}`, background: '#fff' }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK, margin: 0 }}>Chargement des offres…</p>
                    </div>
                  ) : (bankItems.length === 0 && !bankLoading) ? (
                    <div style={{ padding: '48px 24px', textAlign: 'center', borderRadius: 16, border: `1px solid ${RULE}`, background: '#fff' }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK, margin: 0 }}>Aucun produit ne correspond aux critères sélectionnés.</p>
                      <button type="button" className="ff-cta" onClick={resetBankFilters} style={{ marginTop: 16 }}>Réinitialiser les filtres</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {(bankItems.length > 0 ? bankItems : []).map((b, i) => {
                        const imgLeft = i % 2 === 0;
                        const href = (b.linkUrl && b.linkUrl !== '#') ? b.linkUrl : '#';
                        const imgSrc = (b.imageUrl && resolveFileUrl(b.imageUrl)) || BANK_IMG_PLACEHOLDER;
                        const sub = b.institutionName || b.produitName || '';
                        const tag1 = b.typeBanqueName || '—';
                        const tag2 = b.typeProduitName || b.produitName || '—';
                        return (
                          <motion.div
                            key={b.id || i}
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * .08, duration: .5, ease: [.16, 1, .3, 1] }}
                            className={`bank-card-grid ${imgLeft ? 'img-left' : 'img-right'}`}>

                            {imgLeft ? (
                              <a href={href} target="_blank" rel="noopener noreferrer" className="bank-img-cell" style={{ textDecoration: 'none' }}>
                                <img src={imgSrc} alt="" />
                              </a>
                            ) : null}

                            <div className="bank-content-cell" style={{ padding: 'clamp(24px, 4vw, 36px)', display: 'flex', flexDirection: 'column', flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14, flexWrap: 'wrap' }}>
                                <span className="ff-tag">{tag1}</span>
                                <span className="ff-tag" style={{ background: 'rgba(3,105,161,0.07)', borderColor: 'rgba(3,105,161,0.15)', color: '#0369a1' }}>{tag2}</span>
                              </div>
                              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.15rem, 2.4vw, 1.6rem)', fontWeight: 700, color: DARK, margin: '0 0 6px', lineHeight: 1.25, letterSpacing: '-.025em' }}>{b.title}</h3>
                              {sub && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, fontWeight: 700, color: G, margin: '0 0 18px', letterSpacing: '.06em', textTransform: 'uppercase' }}>{sub}</p>}
                              <p style={{
                                fontFamily: "'DM Sans',sans-serif",
                                fontSize: 14,
                                fontWeight: 400,
                                lineHeight: 1.8,
                                color: DARK,
                                margin: '0 0 28px',
                                flex: 1,
                                textAlign: 'justify',
                                textWrap: 'pretty',
                                overflowWrap: 'anywhere',
                                hyphens: 'auto',
                                opacity: 0.85
                              }}>{b.description}</p>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <a href={href} target="_blank" rel="noopener noreferrer" className="ff-cta">
                                  En savoir plus <ArrowUpRight size={13} />
                                </a>
                              </div>
                            </div>

                            {!imgLeft ? (
                              <a href={href} target="_blank" rel="noopener noreferrer" className="bank-img-cell" style={{ textDecoration: 'none' }}>
                                <img src={imgSrc} alt="" />
                              </a>
                            ) : null}
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              {(!bankLoading && (bankPaginationMode || (bankPage > 1 || bankHasNext))) && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }}
                  className="pagination-row"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, flexWrap: 'wrap' }}>
                  <button type="button" className="ff-arr" onClick={() => setBankPage(p => Math.max(1, p - 1))} disabled={bankPrevDisabled} style={{ opacity: bankPrevDisabled ? .35 : 1, cursor: bankPrevDisabled ? 'default' : 'pointer' }}><ArrowLeft size={16} strokeWidth={2.2} /></button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px' }}>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, color: G }}>{bankPage}</span>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 400, color: '#94a3b8' }}>/</span>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, color: DARK }}>{bankTotalPages || '?'}</span>
                  </div>
                  <button type="button" className="ff-arr" onClick={() => setBankPage(p => p + 1)} disabled={bankNextDisabled} style={{ opacity: bankNextDisabled ? .35 : 1, cursor: bankNextDisabled ? 'default' : 'pointer' }}><ArrowRight size={16} strokeWidth={2.2} /></button>
                </motion.div>
              )}
            </div>
          </Section>

          {/* ════ S3 — Institutions financières ════ */}
          <Section id="s3">
            <div ref={s3Ref}>
              <div className="section-head-flex" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 'clamp(1.2rem,2.5vw,2rem)' }}>
                <div style={{ flex: 1 }}>
                  <SectionHead kicker="Partenaires" title="Institutions financières et" green="partenaires de financement"
                    sub="Retrouvez les principales institutions financières et organismes partenaires intervenant dans le financement de vos projets d'investissement au Maroc." inV={s3In} />
                </div>
                {!partnersLoading && partnersCountLabel && (
                  <motion.span initial={{ opacity: 0 }} animate={s4In ? { opacity: 1 } : {}} transition={{ delay: .25 }}
                    style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: G, background: G_05, padding: '6px 14px', borderRadius: 100, border: `1px solid ${G_12}`, marginBottom: 'clamp(1rem, 2vw, 2rem)' }}>
                    {partnersCountLabel}
                  </motion.span>
                )}
              </div>
              <InstitutionsCarousel items={partnersItems} loading={partnersLoading} error={partnersErr} />
            </div>
          </Section>

          {/* ════ S4 — Mécanismes de financement ════ */}
          <Section id="s4">
            <div ref={s4Ref}>
              <div className="section-head-flex" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 'clamp(1.2rem,2.5vw,2rem)' }}>
                <motion.div initial={{ opacity: 0, y: 22 }} animate={s4In ? { opacity: 1, y: 0 } : {}} transition={{ duration: .7 }}>
                  <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.4rem,3.2vw,2.5rem)', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-.02em', color: DARK, margin: 0 }}>
                    Mécanismes de <span style={{ color: G }}>financement</span>
                  </h2>
                  <div style={{ height: 1, width: 52, marginTop: 16, background: `linear-gradient(to right,${G},transparent)` }} />
                </motion.div>
                {!mecLoading && mecCountLabel && (
                  <motion.span initial={{ opacity: 0 }} animate={s4In ? { opacity: 1 } : {}} transition={{ delay: .25 }}
                    style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: G, background: G_05, padding: '6px 14px', borderRadius: 100, border: `1px solid ${G_12}`, marginBottom: 'clamp(1rem, 2vw, 2rem)' }}>
                    {mecCountLabel}
                  </motion.span>
                )}
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={s4In ? { opacity: 1, y: 0 } : {}} transition={{ duration: .5, delay: .1 }}
                className="filter-grid-mec">
                <FilterSelect label="Type de soutien" options={optMecTypeSoutien} value={fMecTypeSoutien} onChange={v => { setFMecTypeSoutien(v); setMecPage(1); }} />
                <FilterSelect label="Type d'organisme" options={optMecTypeOrganisme} value={fMecTypeOrganisme} onChange={v => { setFMecTypeOrganisme(v); setMecPage(1); }} />
                <FilterSelect label="Cible normalisée" options={optMecCible} value={fMecCible} onChange={v => { setFMecCible(v); setMecPage(1); }} />
                <FilterSelect label="Organisme" options={optMecOrganisme} value={fMecOrganisme} onChange={v => { setFMecOrganisme(v); setMecPage(1); }} />
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button type="button" className="ff-cta" onClick={resetMecFilters} style={{ height: 40, padding: '0 18px' }}><Search size={12} /> Réinitialiser</button>
                </div>
              </motion.div>
              {mecTaxonomiesErr && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#b45309', margin: '0 0 12px' }}>Filtres : {mecTaxonomiesErr}</p>}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                {mecErr && <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#b91c1c' }}>{mecErr}</span>}
              </div>
              <div ref={mecCardsAnchorRef} style={{ scrollMarginTop: '88px' }} />
              <AnimatePresence mode="wait">
                <motion.div key={`${fMecTypeSoutien}-${fMecTypeOrganisme}-${fMecCible}-${fMecOrganisme}-${mecPage}`}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: .35, ease: [.16, 1, .3, 1] }} style={{ position: 'relative', minHeight: 200 }}>

                  {mecLoading && (
                    <div style={{ position: 'absolute', inset: -8, zIndex: 10, background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(1px)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ background: '#fff', padding: '10px 20px', borderRadius: 30, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${G_12}` }}>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          style={{ width: 14, height: 14, border: `2px solid ${G}`, borderTopColor: 'transparent', borderRadius: '50%' }} />
                        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: DARK }}>Mise à jour…</span>
                      </div>
                    </div>
                  )}

                  {mecItems.length === 0 && !mecLoading ? (
                    <div style={{ padding: '48px 24px', textAlign: 'center', borderRadius: 16, border: `1px solid ${RULE}`, background: '#fff' }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK, margin: 0 }}>Aucun mécanisme ne correspond aux critères sélectionnés.</p>
                      <button type="button" className="ff-cta" onClick={resetMecFilters} style={{ marginTop: 16 }}>Réinitialiser les filtres</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {(mecItems.length > 0 ? mecItems : []).map((m, i) => {
                        const fileHref = m.fileUrl ? resolveFileUrl(m.fileUrl) : '';
                        const badgeKeyPrefix = `${m.id || 'm'}-${mecPage}-${i}`;
                        return (
                          <motion.div key={`${m.id || 'm'}-${mecPage}-${i}`}
                            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05, duration: .38, ease: [.22, 1, .36, 1] }}
                            className="me-card">
                            <div style={{ width: 4, flexShrink: 0, background: `linear-gradient(180deg,${G},rgba(0,98,51,0.2))` }} />
                            <div style={{ flex: 1, minWidth: 0, padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 6, borderRight: `1px solid ${RULE}` }}>
                              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.3vw,14.5px)', fontWeight: 700, lineHeight: 1.3, color: DARK, margin: 0 }}>{m.title}</h3>
                              <p style={{
                                fontFamily: "'DM Sans',sans-serif",
                                fontSize: 12.5,
                                lineHeight: 1.75,
                                color: DARK,
                                margin: 0,
                                textAlign: 'justify',
                                textWrap: 'pretty',
                                overflowWrap: 'anywhere',
                                hyphens: 'auto',
                              }}>{m.description}</p>
                              <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                                {Array.isArray(m.typeOrganismeNames) && m.typeOrganismeNames.map((name) => (
                                  <span key={`${badgeKeyPrefix}-typeOrg-${name}`} style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(15,23,42,0.04)', border: `1px solid ${RULE}`, fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 500, color: DARK }}>{name}</span>
                                ))}
                                {Array.isArray(m.organismeNames) && m.organismeNames.map((name) => (
                                  <span key={`${badgeKeyPrefix}-org-${name}`} style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(15,23,42,0.04)', border: `1px solid ${RULE}`, fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 500, color: DARK }}>{name}</span>
                                ))}
                                {Array.isArray(m.typeSoutienNames) && m.typeSoutienNames.map((name) => (
                                  <span key={`${badgeKeyPrefix}-typeS-${name}`} style={{ padding: '2px 8px', borderRadius: 6, background: G_05, border: `1px solid ${G_12}`, fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 500, color: G }}>{name}</span>
                                ))}
                                {Array.isArray(m.cibleNormaliseNames) && m.cibleNormaliseNames.map((name) => (
                                  <span key={`${badgeKeyPrefix}-cible-${name}`} style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(3,105,161,0.07)', border: '1px solid rgba(3,105,161,0.15)', fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 500, color: '#0369a1' }}>{name}</span>
                                ))}
                              </div>
                            </div>
                            <div className="me-card-actions">
                              {fileHref ? (
                                <a href={fileHref} download target="_blank" rel="noopener noreferrer"
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 10, background: G_05, border: `1px solid ${G_20}`, color: G, fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap', transition: 'all .18s' }}
                                  onMouseEnter={e => { e.currentTarget.style.background = G_08; e.currentTarget.style.borderColor = G_32; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = G_05; e.currentTarget.style.borderColor = G_20; e.currentTarget.style.transform = 'none'; }}>
                                  Télécharger <Download size={12} />
                                </a>
                              ) : (
                                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: 'rgba(15,23,42,0.45)' }}>—</span>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              {(!mecLoading && (mecPaginationMode || (mecPage > 1 || mecHasNext))) && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }}
                  className="pagination-row"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, flexWrap: 'wrap' }}>
                  <button type="button" className="ff-arr" onClick={() => setMecPage(p => Math.max(1, p - 1))} disabled={mecPrevDisabled} style={{ opacity: mecPrevDisabled ? .35 : 1, cursor: mecPrevDisabled ? 'default' : 'pointer' }}><ArrowLeft size={16} strokeWidth={2.2} /></button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px' }}>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, color: G }}>{mecPage}</span>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 400, color: '#94a3b8' }}>/</span>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, color: DARK }}>{mecTotalPages || '?'}</span>
                  </div>
                  <button type="button" className="ff-arr" onClick={() => setMecPage(p => p + 1)} disabled={mecNextDisabled} style={{ opacity: mecNextDisabled ? .35 : 1, cursor: mecNextDisabled ? 'default' : 'pointer' }}><ArrowRight size={16} strokeWidth={2.2} /></button>
                </motion.div>
              )}
            </div>
          </Section>

          {/* ════ S5 — FISCAL ════ */}
          <div ref={s5Ref}>
            <FiscalSection inV={s5In} />
          </div>

        </div>
      </div>
    </>
  );
}
export default FinancementFiscalitePage;