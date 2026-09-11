import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { DARK, DARK_08, DARK_05, GREEN_SOFT, GREEN_DIM, GREEN } from '../../../features/opportunities/constants';
import { PROJECTS_PER_PAGE } from '../../../features/opportunities/constants';
import { useProjetsQuery } from '../../../api/useProjetsQuery';
import { ProjectCard } from './ProjectCard';
import { DetailModal } from './DetailModal';
import { getPaginationItems } from '../../../admin/paginationRange';

const DEFAULT_PALIER = [{ value: '', label: 'Tous paliers' }];

/**
 * Projets avec filtres et pagination côté backend.
 * - mode "sector": fixedSectorId requis — filtres Région + paliers
 * - mode "region": fixedRegionId requis — filtres Secteur + paliers
 */
export function FilteredProjectsSection({ fixedSectorId = '', fixedRegionId = '', mode = 'sector' }) {
  const [modal, setModal] = useState(null);
  const {
    regions,
    sectors,
    projects,
    totalCount,
    loading,
    loadingPage,
    page,
    setPage,
    filters,
    setFilters,
    palierInvOptions,
    palierEmpOptions,
  } = useProjetsQuery({ fixedSectorId, fixedRegionId });

  const { regionId, sectorId, palierInv, palierEmp } = filters;

  const regionOpts = regions?.length
    ? [{ value: '', label: 'Toutes' }, ...regions.map((r) => ({ value: r.id, label: r.name }))]
    : [{ value: '', label: 'Toutes' }];

  const sectorOpts = sectors?.length
    ? [{ value: '', label: 'Tous' }, ...sectors.map((s) => ({ value: s.id, label: s.name }))]
    : [{ value: '', label: 'Tous' }];

  const palierInvOpts = palierInvOptions?.length ? palierInvOptions : DEFAULT_PALIER;
  const palierEmpOpts = palierEmpOptions?.length ? palierEmpOptions : DEFAULT_PALIER;

  const totalPages = Math.max(1, Math.ceil((totalCount ?? 0) / PROJECTS_PER_PAGE));
  const cur = Math.min(page, totalPages);
  const startItem = totalCount ? (cur - 1) * PROJECTS_PER_PAGE + 1 : 0;
  const endItem = totalCount ? Math.min(cur * PROJECTS_PER_PAGE, totalCount) : projects.length;
  const showPagination = totalPages > 1;
  const pageItems = useMemo(
    () => getPaginationItems(cur, totalPages, { siblingCount: 0, boundaryCount: 1 }),
    [cur, totalPages],
  );

  const hasFilters = !!regionId || !!sectorId || !!palierInv || !!palierEmp;
  const clear = () => setFilters({ regionId: '', sectorId: '', palierInv: '', palierEmp: '', search: '' });

  const filterRows = [
    mode === 'sector' && fixedSectorId && {
      label: 'Région',
      value: regionId,
      setter: (v) => setFilters((prev) => ({ ...prev, regionId: v })),
      opts: regionOpts,
    },
    mode === 'region' && fixedRegionId && {
      label: 'Secteur',
      value: sectorId,
      setter: (v) => setFilters((prev) => ({ ...prev, sectorId: v })),
      opts: sectorOpts,
    },
    {
      label: 'Palier investissement',
      value: palierInv,
      setter: (v) => setFilters((prev) => ({ ...prev, palierInv: v })),
      opts: palierInvOpts,
    },
    {
      label: 'Palier emploi',
      value: palierEmp,
      setter: (v) => setFilters((prev) => ({ ...prev, palierEmp: v })),
      opts: palierEmpOpts,
    },
  ].filter(Boolean);

  const showInitialSkeleton = loading && projects.length === 0;

  return (
    <>
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {filterRows.map(({ label, value, setter, opts }) => (
            <div key={label} style={{ minWidth: 155, flex: 1 }}>
              <label style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: DARK, display: 'block', marginBottom: 6 }}>
                {label}
              </label>
              <select
                value={value}
                onChange={(e) => setter(e.target.value)}
                className="op-select"
                style={{ width: '100%', height: 44, paddingLeft: 14, paddingRight: 36, borderRadius: 10, fontSize: 13, boxSizing: 'border-box' }}
              >
                {opts.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        {hasFilters && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: DARK }}>Filtres actifs :</span>
            {regionId && (
              <span className="op-chip" onClick={() => setFilters((p) => ({ ...p, regionId: '' }))}>
                {regionOpts.find((o) => o.value === regionId)?.label} <X size={10} />
              </span>
            )}
            {sectorId && (
              <span className="op-chip" onClick={() => setFilters((p) => ({ ...p, sectorId: '' }))}>
                {sectorOpts.find((o) => o.value === sectorId)?.label} <X size={10} />
              </span>
            )}
            {palierInv && (
              <span className="op-chip" onClick={() => setFilters((p) => ({ ...p, palierInv: '' }))}>
                {palierInvOpts.find((x) => x.value === palierInv)?.label} <X size={10} />
              </span>
            )}
            {palierEmp && (
              <span className="op-chip" onClick={() => setFilters((p) => ({ ...p, palierEmp: '' }))}>
                {palierEmpOpts.find((x) => x.value === palierEmp)?.label} <X size={10} />
              </span>
            )}
            <button type="button" onClick={clear} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: DARK, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
              Effacer tout
            </button>
          </div>
        )}
      </div>

      {showInitialSkeleton && (
        <div className="op-proj-grid">
          <style>{`@keyframes op-skel { 0%{opacity:.4} 50%{opacity:.7} 100%{opacity:.4} } .op-skel-card { animation: op-skel 1.5s ease-in-out infinite; }`}</style>
          {[...Array(PROJECTS_PER_PAGE)].map((_, i) => (
            <div key={i} className="op-skel-card" style={{ height: 'clamp(180px, 42vw, 240px)', borderRadius: 16, background: DARK_05, border: `1px solid ${DARK_08}` }} />
          ))}
        </div>
      )}

      {!showInitialSkeleton && (
        <AnimatePresence mode="wait">
          {projects.length > 0 ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: loadingPage ? 0.55 : 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ pointerEvents: loadingPage ? 'none' : 'auto' }}>
              <div className="op-proj-grid">
                {projects.map((project, i) => (
                  <ProjectCard key={project.id} project={project} index={startItem - 1 + i} onDetails={setModal} />
                ))}
              </div>
              {showPagination && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginTop: 'clamp(2.5rem,5vw,4rem)', paddingTop: 'clamp(2rem,4vw,3rem)', borderTop: `1px solid ${DARK_08}` }}>
                  <button type="button" disabled={cur <= 1} onClick={() => setPage(Math.max(1, cur - 1))} aria-label="Précédent" className="op-pg" style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ChevronLeft size={18} />
                  </button>
                  {pageItems.map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span key={`e${idx}`} style={{ padding: '0 6px', fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: DARK }}>…</span>
                    ) : (
                      <button key={item} type="button" onClick={() => setPage(item)} className={`op-pg${item === cur ? ' on' : ''}`} style={{ minWidth: 42, height: 42, padding: '0 12px', fontSize: 13 }}>
                        {item}
                      </button>
                    )
                  )}
                  <button type="button" disabled={cur >= totalPages} onClick={() => setPage(Math.min(totalPages, cur + 1))} aria-label="Suivant" className="op-pg" style={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ChevronRight size={18} />
                  </button>
                  <span style={{ marginLeft: 10, fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: DARK }}>
                    {startItem}–{endItem} sur {totalCount}
                  </span>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center', padding: '80px 40px', border: `1px solid ${DARK_08}`, borderRadius: 20, background: DARK_05 }}>
              <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.5rem', color: DARK, fontWeight: 300 }}>
                {hasFilters ? 'Aucun projet ne correspond à votre recherche' : 'Aucun projet disponible pour le moment.'}
              </p>
              {hasFilters && (
                <button type="button" onClick={clear} style={{ marginTop: 20, padding: '10px 24px', borderRadius: 100, background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`, color: GREEN, fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  Réinitialiser les filtres
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {modal &&
        createPortal(
          <AnimatePresence>
            <DetailModal project={modal} onClose={() => setModal(null)} />
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
