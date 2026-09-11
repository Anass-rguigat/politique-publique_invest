import { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Search } from 'lucide-react';
import { fetchEServicesPaginated, fetchReferentielTypeEservice } from '../../../api/contentApi';
import Kicker from './Kicker';
import SectionRule from './SectionRule';
import ServiceCard from './ServiceCard';
import {
  DARK, DARK_04, DARK_08, GREEN, GREEN_DIM, GREEN_SOFT, GREEN_MED, WHITE,
} from './EServicesStyles';

const PAGE_SIZE = 24;

export default function CatalogSection({ activeCategory, setActiveCategory }) {
  const ref    = useRef(null);
  const hdrRef = useRef(null);
  const inView  = useInView(ref,    { once: true, margin: '-80px' });
  const hdrIn   = useInView(hdrRef, { once: true, margin: '-60px' });

  const [serviceList,  setServiceList]  = useState([]);
  const [totalCount,   setTotalCount]   = useState(null);
  const [typeTerms,    setTypeTerms]    = useState([]);
  const [typesLoaded,  setTypesLoaded]  = useState(false);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchReferentielTypeEservice()
      .then((terms) => {
        if (!cancelled) {
          setTypeTerms(terms || []);
          setTypesLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTypeTerms([]);
          setTypesLoaded(true);
        }
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!typesLoaded || activeCategory === 'all') return;
    const stillValid = (typeTerms || []).some((t) => String(t.id) === String(activeCategory));
    if (!stillValid) setActiveCategory('all');
  }, [typesLoaded, typeTerms, activeCategory, setActiveCategory]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setServiceList([]);
    setTotalCount(null);
    const typeId = activeCategory === 'all' ? null : activeCategory;
    (async () => {
      try {
        let all = [];
        let offset = 0;
        let total = null;
        let iterations = 0;
        // Safety: avoid infinite loops if upstream count/meta is inconsistent.
        const MAX_PAGES = 200; // 200 * 24 ~= 4800 services max

        while (!cancelled && iterations < MAX_PAGES) {
          const { services, totalCount: nextTotal } = await fetchEServicesPaginated({
            offset,
            limit: PAGE_SIZE,
            typeId,
          });

          if (!Array.isArray(services) || services.length === 0) break;

          all = all.concat(services);
          offset += services.length;

          if (total == null && nextTotal != null) total = nextTotal;

          // If meta.count is reliable, prefer it over "services.length < PAGE_SIZE".
          if (total != null && offset >= total) break;
          if (total == null && services.length < PAGE_SIZE) break;

          iterations += 1;
        }

        if (!cancelled) {
          setServiceList(all);
          setTotalCount(total);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Erreur chargement des services');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeCategory]);

  const categoryOptions = useMemo(() => {
    const all   = { id: 'all', label: 'Tout' };
    const types = (typeTerms || []).map((t) => ({ id: t.id, label: t.name }));
    return [all, ...types];
  }, [typeTerms]);

  const listForFilter = useMemo(() => serviceList.map((s) => ({
    id: s.id,
    title: s.title,
    desc: s.desc,
    url: s.url || '#',
    category: s.typeId || 'all',
    org: s.typeName || '',
    tags: s.typeName ? [s.typeName] : [],
  })), [serviceList]);

  const filtered = useMemo(() => {
    let list = listForFilter;
    if (activeCategory !== 'all') list = list.filter(s => s.category === activeCategory);
    return list;
  }, [activeCategory, listForFilter]);

  return (
    <section
      ref={ref}
      id="catalogue"
      style={{
        position: 'relative',
        padding: 'clamp(3rem,7vw,6rem) 0 clamp(4rem,8vw,7rem)',
        background: WHITE,
        overflow: 'hidden',
        borderTop: `1px solid ${DARK_08}`,
      }}
    >
      <div className="es2-noise" />
      <div style={{ position: 'absolute', top: '6%', right: '-5%', width: '36%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.025),transparent 70%)', filter: 'blur(70px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>

        {/* ── Section header ── */}
        <div ref={hdrRef} className="es2-section-hdr">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={hdrIn ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <Kicker>Catalogue Officiel</Kicker>
            <h2 style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(1.4rem,3.2vw,2.5rem)',
              fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em',
              color: DARK, margin: 0,
            }}>
              Services{' '}<span style={{ color: GREEN }}>disponibles</span>
            </h2>
            <SectionRule />
          </motion.div>
        </div>

        {/* ── Filter bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.1 }}
          style={{
            padding: 'clamp(16px,2.5vw,20px) clamp(16px,2.5vw,24px)',
            borderRadius: 16,
            border: `1px solid ${DARK_08}`,
            background: WHITE,
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            marginBottom: 'clamp(1.25rem,3vw,2.5rem)',
          }}
        >
          <div className="es2-filter-bar">
            <div style={{ flex: 1, minWidth: 0 }}>
              <label
                htmlFor="eservice-category"
                style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 10, fontWeight: 700,
                  letterSpacing: '0.16em', textTransform: 'uppercase',
                  color: DARK, marginBottom: 8, display: 'block',
                }}
              >
                Catégorie
              </label>
              <select
                id="eservice-category"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                style={{
                  width: '100%',
                  maxWidth: 320,
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: `1px solid ${DARK_08}`,
                  background: WHITE,
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 14,
                  color: DARK,
                  cursor: 'pointer',
                  outline: 'none',
                  appearance: 'auto',
                  /* full-width on mobile via CSS class */
                }}
              >
                {categoryOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Results count badge */}
            {!loading && !error && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 14px', borderRadius: 10,
                border: `1px solid ${DARK_08}`, background: DARK_04,
                fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: DARK,
                whiteSpace: 'nowrap', flexShrink: 0,
              }}>
                {totalCount != null ? totalCount : filtered.length} service{(totalCount ?? filtered.length) !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </motion.div>

        {/* ── Content ── */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ padding: 'clamp(2rem,5vw,4rem) 2rem', textAlign: 'center', borderRadius: 16, border: `1px solid ${DARK_08}`, background: DARK_04 }}>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, color: DARK, margin: 0 }}>
                Chargement des services…
              </p>
            </motion.div>

          ) : error ? (
            <motion.div key="error"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ padding: 'clamp(2rem,5vw,4rem) 2rem', textAlign: 'center', borderRadius: 16, border: `1px solid ${DARK_08}`, background: DARK_04 }}>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, color: DARK, margin: 0 }}>{error}</p>
            </motion.div>

          ) : filtered.length === 0 ? (
            <motion.div key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ padding: 'clamp(2.5rem,6vw,5rem) 2rem', textAlign: 'center', borderRadius: 16, border: `1px solid ${DARK_08}`, background: DARK_04 }}>
              <Search size={32} style={{ color: DARK, margin: '0 auto 14px', display: 'block', opacity: 0.2 }} />
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.1rem', color: DARK, margin: '0 0 6px', fontWeight: 600 }}>
                Aucun service trouvé
              </p>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: DARK }}>
                Essayez une autre catégorie
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                style={{
                  marginTop: 20, padding: '10px 24px', borderRadius: 100,
                  background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`,
                  color: GREEN, fontFamily: "'DM Sans',sans-serif",
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                Réinitialiser les filtres
              </button>
            </motion.div>

          ) : (
            <motion.div key={activeCategory}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              {filtered.map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}