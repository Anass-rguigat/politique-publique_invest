import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'framer-motion';
import { MapPin, Layers, Navigation, X } from 'lucide-react';
import MoroccoMapReal from '../../../components/common/MoroccoMapReal';
import { fetchInfrastructures, fetchReferentielTypeInfra, fetchRegions } from '../../../api/contentApi';
import { GREEN, GREEN_DIM, GREEN_SOFT, DARK, DARK_08, DARK_18, DARK_05, WHITE } from './Constants';
import Kicker from './Kicker';
import SectionRule from './SectionRule';
import SelectControl from './SelectControl';
import InfraCard from './InfraCard';

export default function MapExplorerSection({ explorerRef, externalRegion, onExternalRegionConsumed }) {
  const [selRegion, setSelRegion] = useState('');
  const [activeType, setActiveType] = useState('all');
  const [infraList, setInfraList] = useState([]);
  const [typeTerms, setTypeTerms] = useState([]);
  const [regions, setRegions] = useState([]);
  const [infraLoading, setInfraLoading] = useState(true);
  const inViewRef = useRef(null);
  const inView = useInView(inViewRef, { once: true, margin: '-80px' });
  const hasSelection = Boolean(selRegion);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchInfrastructures(), fetchReferentielTypeInfra(), fetchRegions()])
      .then(([list, types, regionList]) => {
        if (cancelled) return;
        setInfraList(Array.isArray(list) ? list : []);
        setTypeTerms(Array.isArray(types) ? types : []);
        setRegions(
          (Array.isArray(regionList) ? regionList : [])
            .filter((r) => r.slug)
            .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'fr'))
        );
      })
      .catch(() => { if (!cancelled) { setInfraList([]); setTypeTerms([]); setRegions([]); } })
      .finally(() => { if (!cancelled) setInfraLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const setRefs = (el) => {
    inViewRef.current = el;
    if (explorerRef) explorerRef.current = el;
  };

  useEffect(() => {
    if (externalRegion && externalRegion !== selRegion) {
      setSelRegion(externalRegion);
      setActiveType('all');
      onExternalRegionConsumed?.();
    }
  }, [externalRegion, selRegion, onExternalRegionConsumed]);

  const region = regions.find((r) => r.slug === selRegion);
  const allItems = hasSelection ? infraList.filter((it) => it.regionSlug === selRegion) : infraList;
  const filtered = allItems.filter((it) => activeType === 'all' || it.typeId === activeType);
  const showCardsPanel = hasSelection || filtered.length > 0 || activeType !== 'all';
  const activeTypeLabel = activeType === 'all' ? 'Tous types' : (typeTerms.find((t) => t.id === activeType)?.name ?? '');

  const handleRegionChange = (slug) => { setSelRegion(slug || ''); setActiveType('all'); };

  const regionOptions = [
    { value: '', label: '— Choisir une région —' },
    ...regions.map((r, i) => ({ value: r.slug, label: String(i + 1).padStart(2, '0') + ' · ' + r.name })),
  ];

  return (
    <section
      ref={setRefs}
      id="explorer"
      style={{
        position: 'relative',
        padding: 'clamp(3rem,7vw,6rem) 0',
        background: WHITE,
        overflow: 'hidden',
        borderTop: '1px solid ' + DARK_08,
      }}
    >
      <div className="ci2-noise" />
      <div style={{ position: 'absolute', top: '6%', right: '-6%', width: '38%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.03),transparent 70%)', filter: 'blur(70px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1rem,5vw,3.5rem)' }}>

        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          style={{ marginBottom: 'clamp(1.5rem,3.5vw,3rem)', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}
        >
          <div>
            <Kicker>Infrastructures d'appui à l'investissement par Région</Kicker>
            <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.3rem,3.5vw,2.5rem)', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em', color: DARK, margin: 0 }}>
              Infrastructures par <span style={{ color: GREEN }}>Région</span>
            </h2>
            <SectionRule />
          </div>
        </motion.div>

        {/* ── Filter bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="ci2-filter-bar"
        >
          <SelectControl label="Région" value={selRegion} onChange={handleRegionChange} options={regionOptions} icon={MapPin} />
          <div className="ci2-filter-divider" style={{ width: 1, height: 44, background: DARK_08, flexShrink: 0 }} />
          <SelectControl label="Type de structure" value={activeType} onChange={(v) => setActiveType(v ?? 'all')} options={[{ value: 'all', label: 'Tous types' }, ...typeTerms.map((t) => ({ value: t.id, label: t.name }))]} icon={Layers} />
          <div className="ci2-filter-divider" style={{ width: 1, height: 44, background: DARK_08, flexShrink: 0 }} />
          <div className="ci2-filter-count" style={{ textAlign: 'center', flexShrink: 0 }}>
            <div className="ci2-filter-count-num" style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '2rem', fontWeight: 700, lineHeight: 1, background: infraLoading ? 'none' : 'linear-gradient(135deg,#00a050,#006233)', color: infraLoading ? DARK_18 : undefined, WebkitBackgroundClip: infraLoading ? 'unset' : 'text', WebkitTextFillColor: infraLoading ? undefined : 'transparent', backgroundClip: infraLoading ? 'unset' : 'text' }}>
              {infraLoading ? '…' : filtered.length}
            </div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: DARK, marginTop: 2 }}>
              {infraLoading ? 'Chargement' : 'Résultat' + (filtered.length !== 1 ? 's' : '')}
            </div>
          </div>
        </motion.div>

        {/* ── Map + Cards layout ── */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="ci2-map-cards-layout"
          style={{ display: 'flex', gap: 'clamp(12px,2vw,20px)', alignItems: 'flex-start' }}
        >

          {/* ── Map column
              Exact same pattern as MoroccoRegionsSection.rgn-map-col:
              · flex basis on desktop, CSS overrides to full-width on mobile
              · inner wrapper width:100% + maxWidth clamp → SVG scales via its viewBox
          ── */}
          <div className="ci2-map-col" style={{ flex: '0 0 clamp(260px,38%,520px)', minWidth: 0 }}>

            {/* Card shell — no overflow:hidden so SVG viewBox overflow:visible is respected */}
            <div style={{
              width: '100%',
              borderRadius: 18,
              border: '1px solid ' + DARK_08,
              background: WHITE,
              boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
              padding: 'clamp(12px,2vw,20px)',
              boxSizing: 'border-box',
            }}>

              {/* Map header row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span className="ci2-pulse-dot" style={{ width: 5, height: 5, borderRadius: '50%', background: GREEN, display: 'block' }} />
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: DARK }}>
                    Carte Interactive du Maroc
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 100, border: '1px solid ' + GREEN_DIM, background: GREEN_SOFT }}>
                  <Navigation size={9} style={{ color: GREEN }} />
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: GREEN }}>Interactif</span>
                </div>
              </div>

              {/* ── THE MAP — same container pattern as MoroccoRegionsSection ── */}
              <div style={{ position: 'relative', width: '100%', maxWidth: 'clamp(200px,70vw,520px)', margin: '0 auto' }}>
                <MoroccoMapReal
                  selectedSlug={selRegion || undefined}
                  onRegionClick={(slug) => handleRegionChange(slug)}
                />
              </div>

              {/* Region badge */}
              <AnimatePresence mode="wait">
                {hasSelection ? (
                  <motion.div
                    key={selRegion}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    style={{ marginTop: 14, padding: '11px 14px', borderRadius: 10, background: GREEN_SOFT, border: '1px solid ' + GREEN_DIM, display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <MapPin size={12} style={{ color: GREEN, flexShrink: 0 }} />
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: DARK, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {region?.name}
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="no-region"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    style={{ marginTop: 14, padding: '11px 14px', borderRadius: 10, background: DARK_05, border: '1px solid ' + DARK_08, display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <MapPin size={12} style={{ color: DARK, flexShrink: 0 }} />
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: DARK }}>
                      Cliquez sur une région ou choisissez dans le menu
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer hint */}
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid ' + DARK_08, textAlign: 'center' }}>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: DARK }}>
                  Cliquez sur la carte ou sélectionnez une région
                </span>
              </div>
            </div>
          </div>

          {/* ── Cards column ── */}
          <AnimatePresence>
            {showCardsPanel && (
              <motion.div
                key="cards-column"
                className="ci2-cards-col"
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 28 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingLeft: 2 }}>
                  <div>
                    <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1rem,2.5vw,1.25rem)', fontWeight: 700, color: DARK, lineHeight: 1.1, margin: '0 0 4px' }}>
                      {hasSelection ? region?.short : 'Toutes les régions'}
                    </h3>
                    <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: DARK, margin: 0 }}>
                      {filtered.length} infrastructure{filtered.length !== 1 ? 's' : ''} · {activeTypeLabel}
                    </p>
                  </div>
                  {hasSelection && (
                    <button
                      type="button"
                      onClick={() => handleRegionChange('')}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, border: '1px solid ' + DARK_08, background: WHITE, color: DARK, cursor: 'pointer', transition: 'all 0.18s', flexShrink: 0 }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(220,38,38,0.25)'; e.currentTarget.style.background = 'rgba(220,38,38,0.05)'; e.currentTarget.style.color = '#dc2626'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = DARK_08; e.currentTarget.style.background = WHITE; e.currentTarget.style.color = DARK; }}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div
                  className="ci2-cards-scroll"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 600, overflowY: 'auto', overflowX: 'hidden', paddingRight: 4, paddingBottom: 4, scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,98,51,0.18) transparent' }}
                >
                  {filtered.length > 0
                    ? filtered.map((item, i) => <InfraCard key={item.id} item={item} index={i} />)
                    : (
                      <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        style={{ padding: '32px 20px', textAlign: 'center', color: DARK, fontFamily: "'DM Sans',sans-serif", fontSize: 13, borderRadius: 14, border: '1px solid ' + DARK_08, background: DARK_05 }}
                      >
                        <Layers size={28} style={{ color: DARK, margin: '0 auto 10px', display: 'block', opacity: 0.25 }} />
                        {hasSelection ? 'Aucune infrastructure pour ce type dans cette région.' : 'Aucune infrastructure pour ce type.'}
                      </motion.div>
                    )
                  }
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}