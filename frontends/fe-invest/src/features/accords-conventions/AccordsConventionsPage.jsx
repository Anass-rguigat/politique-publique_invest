/**
 * AccordsConventionsPage.jsx
 * Données : GET /api/portail/accords/page (stats + countries + meta, un seul snapshot).
 * Source unique Flask (cache Redis/back) + cache React côté client.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { AlertCircle } from 'lucide-react';
import { clearResponseCache, get, getApiBase } from '../../api/client';
import { API_ACCORDS_PAGE } from '../../api/endpoints';
import { HeroSection, MapSection, AccordsTable } from './components';
import { parseAccordsDataResponse, computeAccordsMetaFromCountries } from './accordsPayload';
import { usePortailRefresh } from '../../hooks/usePortailRefresh';

const GREEN = '#006233';
const GREEN_SOFT = 'rgba(0,98,51,0.07)';
const BG = '#ffffff';
const BG2 = '#f8faf9';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400;1,9..40,500;1,9..40,600&display=swap');
*,*::before,*::after{box-sizing:border-box}

@keyframes ac-shimmer{from{background-position:0% 50%}to{background-position:300% 50%}}
.ac-gold{background:linear-gradient(110deg,#004d20 0%,#006233 18%,#00b859 36%,#008844 50%,#006233 68%,#00a050 82%,#004d20 100%);background-size:300% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:ac-shimmer 9s linear infinite}

@keyframes ac-scan{from{top:-2px}to{top:calc(100% + 2px)}}
.ac-scan{animation:ac-scan 3.2s ease-in-out infinite}

@keyframes ac-spin{to{transform:rotate(360deg)}}
.ac-spin{animation:ac-spin 0.75s linear infinite}

@keyframes ac-sk{0%{background-position:200% 0}100%{background-position:-200% 0}}

.ac-noise{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:0.028;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-size:128px}

.ac-card{background:#ffffff;border:1px solid rgba(15,23,42,0.10);border-radius:20px;position:relative;overflow:hidden;transition:border-color 0.3s,box-shadow 0.3s}
.ac-card:hover{border-color:rgba(0,98,51,0.20);box-shadow:0 10px 50px rgba(0,0,0,0.07)}
.ac-accent-bar{position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(to bottom,transparent,rgba(0,98,51,0.6),transparent);z-index:2}

.ac-search{width:100%;background:#ffffff;border:1px solid rgba(15,23,42,0.15);border-radius:10px;color:#0f172a;font-family:'DM Sans',sans-serif;font-size:13.5px;padding:11px 14px 11px 38px;outline:none;appearance:none;transition:border-color 0.25s,box-shadow 0.25s}
.ac-search:focus{border-color:rgba(0,98,51,0.55);box-shadow:0 0 0 4px rgba(0,98,51,0.07)}
.ac-search::placeholder{color:rgba(0,98,51,0.45)}

.ac-accord-row{border:1px solid rgba(15,23,42,0.08);border-radius:12px;overflow:hidden;transition:border-color 0.2s,box-shadow 0.2s;background:#ffffff}
.ac-accord-row:hover{border-color:rgba(0,98,51,0.22);box-shadow:0 4px 20px rgba(0,0,0,0.05)}

.ac-trow{transition:background 0.15s}
.ac-trow:hover{background:rgba(0,98,51,0.03) !important}

.flabel{display:block;font-family:'DM Sans',sans-serif;font-size:9.5px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;color:#006233;margin-bottom:7px}

::-webkit-scrollbar{width:4px}
::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.2);border-radius:2px}

@media(max-width:768px){.ac-hide{display:none !important}}
`;

function injectCSS(id, css) {
  if (document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}

export default function AccordsConventionsPage() {
  useEffect(() => injectCSS('__ac_css', CSS), []);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [countries, setCountries] = useState([]);
  const [dataMeta, setDataMeta] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const detailPanelRef = useRef(null);

  const loadAll = useCallback(async (opts = {}) => {
    const { nocache = false } = opts;
    setStatsLoading(true);
    setDataLoading(true);
    setDataError(null);
    const q = nocache ? { nocache: 1 } : {};
    const cacheOpts = nocache ? { enabled: false } : { enabled: true, ttlMs: 300_000 };

    try {
      const bundle = await get(API_ACCORDS_PAGE, q, { cache: cacheOpts });
      if (!bundle || typeof bundle !== 'object' || !Array.isArray(bundle.countries)) {
        throw new Error('Réponse page accords invalide');
      }
      const statsPayload = bundle.stats;
      setStats(statsPayload && typeof statsPayload === 'object' ? statsPayload : null);
      const { countries: list, meta } = parseAccordsDataResponse(bundle);
      setCountries(list);
      setDataMeta(meta || computeAccordsMetaFromCountries(list));
      setDataError(null);
    } catch (e) {
      setStats(null);
      setCountries([]);
      setDataMeta(null);
      setDataError(e?.message || 'Erreur');
    } finally {
      setStatsLoading(false);
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    // Keep cached snapshot for instant SPA navigation; webhook refresh will keep data up-to-date.
    loadAll({ nocache: false });
  }, [loadAll]);

  const refreshFromBackend = useCallback(async () => {
    clearResponseCache(
      (k) =>
        k.includes('/api/portail/accords/page'),
    );
    await loadAll({ nocache: true });
  }, [loadAll]);

  // Refresh accords when CMS version changes (checked on tab focus only).
  const refreshAccordsIfCmsChanged = useCallback(() => {
    loadAll({ nocache: false });
  }, [loadAll]);
  usePortailRefresh(refreshAccordsIfCmsChanged);

  const handleSelect = useCallback((country) => {
    setSelectedCountry(country);
    requestAnimationFrame(() => {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    });
  }, []);

  const fatalBlocking = dataError && !dataLoading && countries.length === 0 && !stats;

  const paysHero = dataMeta?.paysWithAccordsCount ?? stats?.paysWithAccordsCount ?? null;
  const accordsHero =
    dataMeta?.uniqueAccordsCount ?? stats?.uniqueAccordsCount ?? stats?.accordsNodesCount ?? null;
  const heroStatsLoading = paysHero == null && accordsHero == null && (statsLoading || dataLoading);

  if (fatalBlocking) {
    return (
      <div style={{ background: BG, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, padding: '0 24px', textAlign: 'center' }}>
        <AlertCircle size={34} style={{ color: '#dc2626' }} />
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: '#0f172a', maxWidth: 420, margin: 0 }}>{dataError}</p>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#0f172a', maxWidth: 380, margin: 0 }}>
          Vérifiez Flask (port 5000) et DRUPAL_BASE.<br />
          Endpoint : {`${getApiBase()}/${API_ACCORDS_PAGE}`}
        </p>
        <button
          type="button"
          onClick={() => loadAll({ nocache: true })}
          style={{ padding: '9px 22px', borderRadius: 100, border: '1px solid rgba(0,98,51,0.35)', background: GREEN_SOFT, color: GREEN, fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: BG, minHeight: '100vh', color: '#0f172a' }}>
      <HeroSection
        paysWithAccordsCount={paysHero}
        accordsNodesCount={accordsHero}
        statsLoading={heroStatsLoading}
        onRefresh={refreshFromBackend}
      />
      {dataError && (
        <div
          style={{
            background: 'rgba(234,179,8,0.12)',
            color: '#854d0e',
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 12,
            padding: '10px 20px',
            textAlign: 'center',
          }}
        >
          Carte / tableau : {dataError}
        </div>
      )}
      <MapSection
        countries={countries}
        accordsSummary={dataMeta}
        selectedCountry={selectedCountry}
        onCountrySelect={handleSelect}
        detailPanelRef={detailPanelRef}
        mapLoading={dataLoading && countries.length === 0}
      />
      <section style={{ padding: 'clamp(3rem,6vw,5rem) 0', background: `linear-gradient(180deg,${BG2} 0%,${BG} 100%)` }}>
        <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
          {dataLoading && countries.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 200 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', border: '2.5px solid rgba(0,98,51,0.15)', borderTopColor: GREEN, animation: 'ac-spin-l 0.75s linear infinite' }} />
              <style>{`@keyframes ac-spin-l{to{transform:rotate(360deg)}}`}</style>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#64748b' }}>Chargement du répertoire des accords…</span>
            </div>
          ) : (
            <AccordsTable countries={countries} meta={dataMeta} />
          )}
        </div>
      </section>
    </div>
  );
}
