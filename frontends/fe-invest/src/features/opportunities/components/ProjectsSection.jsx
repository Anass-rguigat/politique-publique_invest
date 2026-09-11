import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { DARK, DARK_08, DARK_05, GREEN_SOFT, GREEN_DIM, GREEN } from '../constants';
import { PROJECTS_PER_PAGE } from '../constants';
import { SectionHeader } from './Primitives';
import { ProjectCard } from './ProjectCard';
import { DetailModal } from './DetailModal';
import { getPaginationItems } from '../../../admin/paginationRange';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes op-skel {
  0% { opacity: 0.4; }
  50% { opacity: 0.7; }
  100% { opacity: 0.4; }
}

.op-skel-card {
  animation: op-skel 1.5s ease-in-out infinite;
}

/* .op-proj-grid défini dans opportunitesStyles.js (OPPORTUNITES_CSS) */

/* Select styling */
.op-select {
  width: 100%;
  padding: 0 14px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: #ffffff;
  color: ${DARK};
  font-family: 'DM Sans', sans-serif;
  font-size: 'clamp(12px, 1vw, 13px)';
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%23006233' d='M7 8l3 3 3-3'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 20px;
  padding-right: 36px;
  height: 44px;
  box-sizing: border-box;
}

.op-select:hover {
  border-color: ${GREEN_DIM};
  box-shadow: 0 2px 8px rgba(0, 98, 51, 0.1);
}

.op-select:focus {
  outline: none;
  border-color: ${GREEN};
  box-shadow: 0 0 0 3px rgba(0, 98, 51, 0.1);
}

/* Filters container responsive */
.op-filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.op-filter-item {
  min-width: 155px;
  flex: 1 1 auto;
}

/* Mobile: Stack filters vertically */
@media (max-width: 640px) {
  .op-filters {
    flex-direction: column;
  }

  .op-filter-item {
    flex: 1 1 100%;
    min-width: auto;
  }
}

/* Tablet: 2 filters per row */
@media (min-width: 641px) and (max-width: 1023px) {
  .op-filter-item {
    flex: 1 1 calc(50% - 6px);
    min-width: auto;
  }
}

/* Desktop: 4 in a row */
@media (min-width: 1024px) {
  .op-filter-item {
    min-width: 155px;
    flex: 1 1 auto;
  }
}

/* Active filters chips */
.op-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  background: ${GREEN_SOFT};
  border: 1px solid ${GREEN_DIM};
  color: ${GREEN};
  font-family: 'DM Sans', sans-serif;
  font-size: 'clamp(11px, 1.5vw, 12px)';
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.op-chip:hover {
  background: ${GREEN_DIM};
  color: #fff;
}

/* Pagination buttons */
.op-pg {
  min-width: 42px;
  height: 42px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: #ffffff;
  color: ${DARK};
  font-family: 'DM Sans', sans-serif;
  font-size: 'clamp(12px, 1.2vw, 13px)';
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.op-pg:hover:not(:disabled) {
  border-color: ${GREEN_DIM};
  background: ${GREEN_SOFT};
  color: ${GREEN};
}

.op-pg.on {
  background: ${GREEN};
  color: #fff;
  border-color: ${GREEN};
}

.op-pg:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Pagination container responsive */
.op-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: clamp(2.5rem, 5vw, 4rem);
  padding-top: clamp(2rem, 4vw, 3rem);
  border-top: 1px solid ${DARK_08};
}

/* Mobile: Smaller pagination */
@media (max-width: 480px) {
  .op-pg {
    min-width: 36px;
    height: 36px;
    padding: 0 8px;
    font-size: 12px;
  }

  .op-pagination {
    gap: 4px;
  }
}

/* Noise background */
.op-noise {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: 0.025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

/* Empty state responsive */
.op-empty-state {
  text-align: center;
  padding: clamp(40px, 8vw, 80px);
  border: 1px solid ${DARK_08};
  border-radius: 20px;
  background: ${DARK_05};
}

.op-empty-state p {
  font-family: 'Cormorant Garamond', serif;
  font-size: clamp(1.2rem, 3vw, 1.5rem);
  color: ${DARK};
  font-weight: 300;
  margin: 0 0 20px;
}

.op-empty-state button {
  margin-top: 20px;
  padding: clamp(8px, 1.5vw, 10px) clamp(20px, 3vw, 24px);
  border-radius: 100px;
  background: ${GREEN_SOFT};
  border: 1px solid ${GREEN_DIM};
  color: ${GREEN};
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(12px, 1.5vw, 13px);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.op-empty-state button:hover {
  background: ${GREEN_DIM};
  color: #fff;
}

/* Loading skeleton responsive */
@media (max-width: 640px) {
  .op-skel-card {
    height: clamp(180px, 50vw, 220px);
  }
}

/* Filters label responsive */
.op-filter-label {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(9px, 1.5vw, 10px);
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${DARK};
  display: block;
  margin-bottom: 6px;
}

/* Section padding responsive */
.op-section {
  background: #ffffff;
  position: relative;
  overflow: hidden;
  padding: clamp(3.5rem, 7vw, 5.5rem) 0 clamp(4rem, 8vw, 7rem);
}

/* Content wrapper */
.op-content-wrapper {
  position: relative;
  z-index: 1;
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 clamp(1.25rem, 5vw, 3.5rem);
}
`;

const DEFAULT_PALIER_OPTS = [{ value: '', label: 'Tous paliers' }];

export function ProjectsSection({
  projects = [],
  totalCount = null,
  totalProjectsCount = null,
  regions: apiRegions = [],
  sectors: apiSectors = [],
  loading = false,
  loadingPage = false,
  error = null,
  page = 1,
  setPage = () => {},
  filters = {},
  setFilters = () => {},
  palierInvOptions = DEFAULT_PALIER_OPTS,
  palierEmpOptions = DEFAULT_PALIER_OPTS,
}) {
  const [modal, setModal] = useState(null);
  const ref = useRef(null);
  const projectsTopRef = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  useEffect(() => {
    if (page > 1 && projectsTopRef.current) {
      projectsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [page]);

  const { regionId = '', sectorId = '', search = '', palierInv = '', palierEmp = '' } = filters;

  const regionsFilterOpts = apiRegions?.length
    ? [{ value: '', label: 'Toutes' }, ...apiRegions.map((r) => ({ value: r.id, label: r.name }))]
    : [{ value: '', label: 'Toutes' }];

  const sectorsFilterOpts = apiSectors?.length
    ? [{ value: '', label: 'Tous' }, ...apiSectors.map((s) => ({ value: s.id, label: s.name }))]
    : [{ value: '', label: 'Tous' }];

  const palierInvOpts = Array.isArray(palierInvOptions) && palierInvOptions.length ? palierInvOptions : DEFAULT_PALIER_OPTS;
  const palierEmpOpts = Array.isArray(palierEmpOptions) && palierEmpOptions.length ? palierEmpOptions : DEFAULT_PALIER_OPTS;

  const totalPages = totalCount != null
    ? Math.max(1, Math.ceil(totalCount / PROJECTS_PER_PAGE))
    : projects.length >= PROJECTS_PER_PAGE
      ? Math.max(2, page + 1)
      : Math.max(1, page);

  const cur = Math.min(page, totalPages);
  const startItem = (cur - 1) * PROJECTS_PER_PAGE + 1;
  const endItem = totalCount != null
    ? Math.min(cur * PROJECTS_PER_PAGE, totalCount)
    : (cur - 1) * PROJECTS_PER_PAGE + projects.length;
  const showPagination = totalPages > 1;
  const pageItems = useMemo(
    () => getPaginationItems(cur, totalPages, { siblingCount: 0, boundaryCount: 1 }),
    [cur, totalPages],
  );

  const hasFilters = !!regionId || !!sectorId || !!palierInv || !!palierEmp || !!search;

  const clear = () => {
    setFilters({ regionId: '', sectorId: '', search: '', palierInv: '', palierEmp: '' });
  };

  const setRegion = (value) => setFilters((prev) => ({ ...prev, regionId: value }));
  const setSector = (value) => setFilters((prev) => ({ ...prev, sectorId: value }));
  const setSearchVal = (value) => setFilters((prev) => ({ ...prev, search: value }));
  const setPalierInv = (value) => setFilters((prev) => ({ ...prev, palierInv: value }));
  const setPalierEmp = (value) => setFilters((prev) => ({ ...prev, palierEmp: value }));

  const showInitialSkeleton = loading && projects.length === 0;

  return (
    <>
      <style>{CSS}</style>
      <section id="projets" ref={ref} className="op-section">
        <div className="op-noise" />
        <div style={{ position: 'absolute', top: '10%', right: '-5%', width: '40%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,.025) 0%,transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        <div className="op-content-wrapper">
          <SectionHeader
            kicker="Catalogue des projets"
            title="projets"
            accent="correspondent à votre recherche"
            inView={inView}
          />

          {/* FILTERS */}
          <motion.div ref={projectsTopRef} initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: 0.12 }} style={{ marginBottom: 36, scrollMarginTop: '1.5rem' }}>
            <div className="op-filters">
              {[
                { label: 'Région', value: regionId, setter: setRegion, opts: regionsFilterOpts },
                { label: 'Secteur', value: sectorId, setter: setSector, opts: sectorsFilterOpts },
                { label: 'Palier investissement', value: palierInv, setter: setPalierInv, opts: palierInvOpts },
                { label: 'Palier emploi', value: palierEmp, setter: setPalierEmp, opts: palierEmpOpts },
              ].map(({ label, value, setter, opts }) => (
                <div key={label} className="op-filter-item">
                  <label className="op-filter-label">
                    {label}
                  </label>
                  <select value={value} onChange={(e) => setter(e.target.value)} className="op-select">
                    {opts.map((o) => (
                      <option key={o.value !== undefined ? o.value : o} value={o.value !== undefined ? o.value : o}>
                        {o.label !== undefined ? o.label : o}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Active Filters */}
            {hasFilters && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(11px, 1.5vw, 11.5px)', color: DARK }}>Filtres actifs :</span>
                {regionId && <span className="op-chip" onClick={() => setRegion('')}>{regionsFilterOpts.find((o) => o.value === regionId)?.label} <X size={10} /></span>}
                {sectorId && <span className="op-chip" onClick={() => setSector('')}>{sectorsFilterOpts.find((o) => o.value === sectorId)?.label} <X size={10} /></span>}
                {palierInv && <span className="op-chip" onClick={() => setPalierInv('')}>{palierInvOpts.find((p) => p.value === palierInv)?.label} <X size={10} /></span>}
                {palierEmp && <span className="op-chip" onClick={() => setPalierEmp('')}>{palierEmpOpts.find((p) => p.value === palierEmp)?.label} <X size={10} /></span>}
                <button type="button" onClick={clear} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(11px, 1.5vw, 11px)', color: DARK, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Effacer tout</button>
              </div>
            )}
          </motion.div>

          {/* LOADING SKELETON */}
          {showInitialSkeleton && (
            <div className="op-proj-grid">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="op-skel-card" style={{ height: 'clamp(180px, 42vw, 240px)', borderRadius: 16, background: DARK_05, border: `1px solid ${DARK_08}` }} />
              ))}
            </div>
          )}

          {/* ERROR STATE */}
          {error && !showInitialSkeleton && !loadingPage && (
            <div className="op-empty-state">
              <p>Aucun projet disponible pour le moment.</p>
            </div>
          )}

          {/* PROJECTS GRID */}
          {!showInitialSkeleton && !error && (
            <AnimatePresence mode="wait">
              {projects.length > 0 || (totalCount != null && totalCount > 0) ? (
                <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: loadingPage ? 0.55 : 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ pointerEvents: loadingPage ? 'none' : 'auto' }}>
                  <div className="op-proj-grid">
                    {projects.map((project, i) => (
                      <ProjectCard key={project.id} project={project} index={startItem - 1 + i} onDetails={setModal} />
                    ))}
                  </div>

                  {/* PAGINATION */}
                  {showPagination && (
                    <div className="op-pagination">
                      <button type="button" disabled={cur <= 1} onClick={() => setPage(Math.max(1, cur - 1))} aria-label="Précédent" className="op-pg">
                        <ChevronLeft size={18} />
                      </button>

                      {pageItems.map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span key={`e${idx}`} style={{ padding: '0 6px', fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(12px, 1.2vw, 13px)', color: DARK }}>…</span>
                        ) : (
                          <button key={item} type="button" onClick={() => setPage(item)} className={`op-pg${item === cur ? ' on' : ''}`}>
                            {item}
                          </button>
                        )
                      )}

                      <button type="button" disabled={cur >= totalPages} onClick={() => setPage(Math.min(totalPages, cur + 1))} aria-label="Suivant" className="op-pg">
                        <ChevronRight size={18} />
                      </button>

                      <span style={{ marginLeft: 10, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(11px, 1.5vw, 12px)', color: DARK }}>
                        {projects.length > 0 ? `${startItem}–${endItem}` : '0'} sur {totalCount != null ? totalCount : `${(page - 1) * PROJECTS_PER_PAGE + projects.length}+`}
                      </span>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="op-empty-state">
                  <Search size={36} style={{ color: GREEN_DIM, margin: '0 auto 16px' }} />
                  {hasFilters && totalCount === 0 ? (
                    <>
                      <p>Aucun projet ne correspond à votre recherche</p>
                      <button type="button" onClick={clear}>Réinitialiser les filtres</button>
                    </>
                  ) : (
                    <p>Aucun projet disponible pour le moment.</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* MODAL */}
          {modal && createPortal(
            <AnimatePresence>
              <DetailModal project={modal} onClose={() => setModal(null)} />
            </AnimatePresence>,
            document.body
          )}
        </div>
      </section>
    </>
  );
}