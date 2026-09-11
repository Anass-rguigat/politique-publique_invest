import { useState, useRef, useMemo, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Search, ExternalLink, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import Eyebrow from './Eyebrow';
import FlagImage from './FlagImage';
import { GREEN, GREEN_SOFT } from './Constants';
import { resolveFileUrl } from '../../../api/contentApi';

/* ─── Inline responsive styles injected once ─────────────────────────── */
const CSS = `
  .ac-search {
    width: 100%;
    height: 38px;
    padding: 0 12px 0 34px;
    border: 1px solid rgba(15,23,42,0.13);
    border-radius: 10px;
    background: #fff;
    font-family: 'DM Sans', sans-serif;
    font-size: 12.5px;
    color: #0f172a;
    outline: none;
    transition: border-color .18s, box-shadow .18s;
    box-sizing: border-box;
  }
  .ac-search:focus {
    border-color: rgba(0,98,51,0.5);
    box-shadow: 0 0 0 3px rgba(0,98,51,0.08);
  }

  /* ── Table header & rows ── */
  .ac-thead {
    display: grid;
    grid-template-columns: 1fr 140px 100px;
    gap: 12px;
    padding: 11px 20px;
    border-bottom: 1px solid rgba(15,23,42,0.07);
    background: rgba(15,23,42,0.015);
  }
  .ac-trow {
    display: grid;
    grid-template-columns: 1fr 140px 100px;
    gap: 12px;
    padding: 13px 20px;
    align-items: center;
    transition: background .15s;
  }
  .ac-trow:hover { background: rgba(0,98,51,0.03) !important; }

  /* ── Columns hidden on narrow screens ── */
  .ac-col-country,
  .ac-col-link,
  .ac-th-country,
  .ac-th-link { display: flex; }

  /* ── Mobile card layout (≤ 600px) ── */
  @media (max-width: 600px) {
    .ac-thead { display: none; }

    .ac-trow {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      padding: 14px 16px;
    }

    .ac-col-name {
      font-size: 13px !important;
      font-weight: 600 !important;
    }

    .ac-col-country {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .ac-col-link { display: flex; }
  }

  /* ── Tablet: hide country column if too tight (601–800px) ── */
  @media (min-width: 601px) and (max-width: 800px) {
    .ac-thead      { grid-template-columns: 1fr 110px; }
    .ac-trow       { grid-template-columns: 1fr 110px; }
    .ac-th-country, .ac-col-country { display: none; }
  }

  /* ── Filters row ── */
  .ac-filters {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }
  .ac-filter-search  { flex: 1 1 220px; max-width: 380px; }
  .ac-filter-country { flex: 1 1 150px; max-width: 210px; }
  .ac-filter-type    { flex: 1 1 160px; max-width: 230px; }

  @media (max-width: 480px) {
    .ac-filter-search,
    .ac-filter-country,
    .ac-filter-type { flex: 1 1 100%; max-width: 100%; }
    .ac-search { padding-left: 12px; }
    .ac-filter-search .ac-search { padding-left: 34px; }
  }

  /* ── Card wrapper ── */
  .ac-card {
    border: 1px solid rgba(15,23,42,0.08);
    border-radius: 16px;
    overflow: hidden;
    background: #fff;
    box-shadow: 0 2px 12px rgba(15,23,42,0.05);
  }

  /* ── Type badge ── */
  .ac-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    font-family: 'DM Sans', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: .02em;
    background: rgba(0,98,51,0.07);
    color: #006233;
    white-space: nowrap;
    margin-top: 2px;
  }

  /* ── Link button ── */
  .ac-link-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    border-radius: 8px;
    background: rgba(0,98,51,0.07);
    border: 1px solid rgba(0,98,51,0.22);
    font-family: 'DM Sans', sans-serif;
    font-size: 10.5px;
    font-weight: 600;
    color: #006233;
    text-decoration: none;
    transition: background .18s;
    white-space: nowrap;
  }
  .ac-link-btn:hover { background: rgba(0,98,51,0.14); }

  .ac-page-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    border: 1px solid rgba(15,23,42,0.12);
    background: #fff;
    color: #006233;
    cursor: pointer;
    transition: background .15s, opacity .15s;
  }
  .ac-page-btn:hover:not(:disabled) { background: rgba(0,98,51,0.06); }
  .ac-page-btn:disabled { opacity: 0.35; cursor: not-allowed; }
`;

const ROWS_PER_PAGE = 15;

function fmtSummary(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('fr-FR');
}

function InjectStyles() {
  return <style>{CSS}</style>;
}

/* ─── Column header label ────────────────────────────────────────────── */
function TH({ children, className = '' }) {
  return (
    <span
      className={className}
      style={{
        fontFamily: "'DM Sans',sans-serif",
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: '.28em',
        textTransform: 'uppercase',
        color: '#0f172a',
      }}
    >
      {children}
    </span>
  );
}

/* ─── Main component ─────────────────────────────────────────────────── */
export default function AccordsTable({ countries, meta = null }) {
  const [search, setSearch] = useState('');
  const [selectedCountryId, setSelectedCountryId] = useState('');
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [tablePage, setTablePage] = useState(1);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  const allRows = useMemo(() => {
    const rows = [];
    countries.forEach((c) =>
      (c.accords || []).forEach((a) => rows.push({ ...a, country: c })),
    );
    return rows;
  }, [countries]);

  const countryOptions = useMemo(
    () =>
      countries
        .map((c) => ({ id: c.id, name: c.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [countries],
  );

  const typeOptions = useMemo(() => {
    const seen = new Map();
    allRows.forEach((r) => {
      if (r.typeId && r.typeName) seen.set(r.typeId, r.typeName);
    });
    return Array.from(seen.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allRows]);

  const filtered = useMemo(() => {
    let rows = allRows;
    if (selectedCountryId) rows = rows.filter((r) => r.country.id === selectedCountryId);
    if (selectedTypeId) rows = rows.filter((r) => r.typeId === selectedTypeId);
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.country.name.toLowerCase().includes(q) ||
        (r.typeName || '').toLowerCase().includes(q),
    );
  }, [allRows, search, selectedCountryId, selectedTypeId]);

  useEffect(() => {
    setTablePage(1);
  }, [search, selectedCountryId, selectedTypeId]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const safePage = Math.min(tablePage, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * ROWS_PER_PAGE;
    return filtered.slice(start, start + ROWS_PER_PAGE);
  }, [filtered, safePage]);

  useEffect(() => {
    if (tablePage > totalPages) setTablePage(totalPages);
  }, [tablePage, totalPages]);

  return (
    <section ref={ref}>
      <InjectStyles />

      {/* ── Heading ── */}
      <div
        style={{
          marginBottom: 'clamp(1.4rem,2.8vw,2.4rem)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55 }}
          >
            <Eyebrow text="Répertoire complet · Tous les accords" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(1.3rem,3.2vw,2.4rem)',
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              color: '#0f172a',
              margin: 0,
            }}
          >
            <span style={{ color: GREEN, fontWeight: 600 }}>
              Conventions &amp; Accords
            </span>
          </motion.h2>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 0.55, delay: 0.22 }}
            style={{
              height: 1,
              width: 52,
              marginTop: 14,
              background: `linear-gradient(to right,${GREEN},transparent)`,
              transformOrigin: 'left',
            }}
          />
          {meta && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: 0.28 }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 12.5,
                color: '#475569',
                margin: '14px 0 0',
                maxWidth: 640,
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: GREEN, fontWeight: 600 }}>{fmtSummary(meta.paysWithAccordsCount)}</span>
              {' pays partenaires · '}
              <span style={{ color: GREEN, fontWeight: 600 }}>{fmtSummary(meta.uniqueAccordsCount)}</span>
              {' conventions · '}
              <span style={{ color: '#0f172a', fontWeight: 600 }}>{fmtSummary(meta.accordRowsTotal)}</span>
              {' lignes dans ce tableau'}
            </motion.p>
          )}
        </div>
      </div>

      {/* ── Filters ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, delay: 0.18 }}
        className="ac-filters"
      >
        {/* Search */}
        <div className="ac-filter-search" style={{ position: 'relative' }}>
          <Search
            size={13}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'rgba(0,98,51,0.45)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            className="ac-search"
            placeholder="Rechercher un accord ou un pays…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Country filter */}
        <div className="ac-filter-country">
          <select
            className="ac-search"
            style={{ paddingLeft: 12 }}
            value={selectedCountryId}
            onChange={(e) => setSelectedCountryId(e.target.value)}
          >
            <option value="">Tous les pays</option>
            {countryOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Type filter */}
        <div className="ac-filter-type">
          <select
            className="ac-search"
            style={{ paddingLeft: 12 }}
            value={selectedTypeId}
            onChange={(e) => setSelectedTypeId(e.target.value)}
          >
            <option value="">Tous les types</option>
            {typeOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Count badge */}
        <span
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 11,
            fontWeight: 600,
            color: '#0f172a',
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          {filtered.length} accord{filtered.length !== 1 ? 's' : ''}
          {totalPages > 1 && (
            <span style={{ color: '#64748b', fontWeight: 500 }}>
              {' '}
              · affichage par {ROWS_PER_PAGE}
            </span>
          )}
        </span>
      </motion.div>

      {/* ── Table ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.28 }}
        className="ac-card"
      >
        {/* Header — hidden on mobile via CSS */}
        <div className="ac-thead">
          <TH>Nom de l'accord</TH>
          <TH className="ac-th-country">Pays</TH>
          <TH className="ac-th-link">Lien officiel</TH>
        </div>

        {/* Rows */}
        {filtered.length === 0 ? (
          <div style={{ padding: '36px 20px', textAlign: 'center' }}>
            <p
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 13,
                color: '#64748b',
                margin: 0,
              }}
            >
              {allRows.length === 0
                ? 'Aucune donnée disponible'
                : 'Aucun accord trouvé'}
            </p>
          </div>
        ) : (
          pagedRows.map((row, i) => {
            const href = resolveFileUrl(row.url || '');
            const hasLink = href && href !== '#';

            return (
              <div
                key={`${row.id}-${row.country?.id}-${i}`}
                className="ac-trow"
                style={{
                  borderBottom: i < pagedRows.length - 1 ? '1px solid rgba(15,23,42,0.05)' : 'none',
                  background: i % 2 === 0 ? '#ffffff' : 'rgba(15,23,42,0.01)',
                }}
              >
                {/* Name + type badge (mobile: also shows country + link) */}
                <div className="ac-col-name" style={{ minWidth: 0 }}>
                  <p
                    style={{
                      fontFamily: "'DM Sans',sans-serif",
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: '#0f172a',
                      margin: 0,
                      lineHeight: 1.5,
                    }}
                  >
                    {row.name}
                  </p>
                  {row.typeName && (
                    <span className="ac-badge">{row.typeName}</span>
                  )}

                  {/* Mobile-only: country + link shown inline under name */}
                  <div
                    className="ac-mobile-meta"
                    style={{
                      display: 'none', // shown via media query below
                      marginTop: 6,
                      gap: 10,
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <FlagImage iso2={row.country.iso2} size={13} radius={2} />
                      <span
                        style={{
                          fontFamily: "'DM Sans',sans-serif",
                          fontSize: 11,
                          color: '#64748b',
                        }}
                      >
                        {row.country.name}
                      </span>
                    </div>
                    {hasLink && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ac-link-btn"
                        style={{ fontSize: 10 }}
                      >
                        <FileText size={9} /> Télécharger
                      </a>
                    )}
                  </div>
                </div>

                {/* Country — hidden on mobile */}
                <div
                  className="ac-col-country"
                  style={{ alignItems: 'center', gap: 8, minWidth: 0 }}
                >
                  <FlagImage iso2={row.country.iso2} size={14} radius={2} />
                  <span
                    style={{
                      fontFamily: "'DM Sans',sans-serif",
                      fontSize: 11.5,
                      color: '#0f172a',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {row.country.name}
                  </span>
                </div>

                {/* Link — hidden on mobile */}
                <div className="ac-col-link">
                  {hasLink ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ac-link-btn"
                    >
                      <ExternalLink size={9} /> Voir
                    </a>
                  ) : (
                    <span
                      style={{
                        fontFamily: "'DM Sans',sans-serif",
                        fontSize: 10,
                        color: '#94a3b8',
                      }}
                    >
                      —
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
        {filtered.length > 0 && totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              padding: '14px 20px',
              borderTop: '1px solid rgba(15,23,42,0.06)',
              background: 'rgba(15,23,42,0.015)',
            }}
          >
            <button
              type="button"
              className="ac-page-btn"
              disabled={safePage <= 1}
              onClick={() => setTablePage((p) => Math.max(1, p - 1))}
              aria-label="Page précédente"
            >
              <ChevronLeft size={18} />
            </button>
            <span
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 12,
                fontWeight: 600,
                color: '#0f172a',
              }}
            >
              {(safePage - 1) * ROWS_PER_PAGE + 1}–{Math.min(safePage * ROWS_PER_PAGE, filtered.length)} sur{' '}
              {filtered.length} · page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="ac-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
              aria-label="Page suivante"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </motion.div>

      {/* Mobile meta visibility — injected as a style tag */}
      <style>{`
        @media (max-width: 600px) {
          .ac-col-country, .ac-col-link { display: none !important; }
          .ac-mobile-meta { display: flex !important; }
        }
      `}</style>
    </section>
  );
}