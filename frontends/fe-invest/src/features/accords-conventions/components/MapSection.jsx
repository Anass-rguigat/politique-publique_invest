import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import WorldMapAccords from '../Worldmapaccords';
import Eyebrow from './Eyebrow';
import CountryDetailPanel from './CountryDetailPanel';
import { GREEN } from './Constants';

function fmtMeta(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('fr-FR');
}

export default function MapSection({
  countries,
  accordsSummary = null,
  selectedCountry,
  onCountrySelect,
  detailPanelRef,
  mapLoading = false,
}) {
  const mapSectionRef = useRef(null);
  const mapInView = useInView(mapSectionRef, { once: true, margin: '-80px' });
  return (
    <section id="carte-accords" ref={mapSectionRef} style={{ padding: 'clamp(3rem,6vw,5rem) 0', background: '#ffffff', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.10) 30%,rgba(0,98,51,0.10) 70%,transparent)' }} />
      <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)', position: 'relative', zIndex: 1 }}>
        <div style={{ marginBottom: 'clamp(1.6rem,3vw,2.4rem)' }}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={mapInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5 }}><Eyebrow text="Réseau mondial · Partenaires stratégiques" /></motion.div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <motion.h2 initial={{ opacity: 0, y: 22 }} animate={mapInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, delay: 0.1 }} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.7rem,3.8vw,3rem)', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-.02em', color: '#0f172a', margin: 0 }}>Carte interactive des <span style={{ color: GREEN }}>Accords du Maroc</span></motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={mapInView ? { opacity: 1 } : {}} transition={{ duration: 0.5, delay: 0.28 }} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: '#0f172a', maxWidth: 240, textAlign: 'right', margin: 0 }}>Cliquez sur un pays <span style={{ color: GREEN, fontWeight: 600 }}>vert</span> pour voir ses accords</motion.p>
          </div>
          <motion.div initial={{ scaleX: 0 }} animate={mapInView ? { scaleX: 1 } : {}} transition={{ duration: 0.55, delay: 0.22 }} style={{ height: 1, width: 52, marginTop: 16, background: 'linear-gradient(to right,' + GREEN + ',transparent)', transformOrigin: 'left' }} />
          {accordsSummary && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={mapInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: 0.3 }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 12.5,
                color: '#475569',
                margin: '12px 0 0',
                maxWidth: 560,
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: GREEN, fontWeight: 600 }}>{fmtMeta(accordsSummary.paysWithAccordsCount)}</span>
              {' pays partenaires · '}
              <span style={{ color: GREEN, fontWeight: 600 }}>{fmtMeta(accordsSummary.uniqueAccordsCount)}</span>
              {' conventions · '}
              <span style={{ color: '#0f172a', fontWeight: 600 }}>{fmtMeta(accordsSummary.accordRowsTotal)}</span>
              {' lignes'}
              {accordsSummary.orphanRowsCount > 0 ? (
                <span style={{ color: '#94a3b8' }}>
                  {' '}
                  (dont {fmtMeta(accordsSummary.orphanRowsCount)} sans pays cartographiable)
                </span>
              ) : null}
            </motion.p>
          )}
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }} style={{ minHeight: 360, position: 'relative' }}>
          {mapLoading ? (
            <div
              style={{
                minHeight: 360,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 14,
                background: 'linear-gradient(180deg,#f8faf9 0%,#ffffff 100%)',
                borderRadius: 16,
                border: '1px solid rgba(15,23,42,0.06)',
              }}
            >
              <style>{`@keyframes wml-skel{0%{opacity:.35}50%{opacity:.65}100%{opacity:.35}}`}</style>
              <div style={{ width: 36, height: 36, borderRadius: '50%', border: `2.5px solid rgba(0,98,51,0.12)`, borderTopColor: GREEN, animation: 'ac-spin 0.85s linear infinite' }} />
              <style>{`@keyframes ac-spin{to{transform:rotate(360deg)}}`}</style>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#64748b' }}>Chargement de la carte…</span>
            </div>
          ) : (
            <WorldMapAccords
              countries={countries}
              summaryMeta={accordsSummary}
              selectedCountry={selectedCountry}
              onCountrySelect={onCountrySelect}
            />
          )}
        </motion.div>
        <div style={{ marginTop: 28 }}>
          <CountryDetailPanel country={selectedCountry} onClose={() => onCountrySelect(null)} panelRef={detailPanelRef} />
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.08) 30%,rgba(0,98,51,0.08) 70%,transparent)' }} />
    </section>
  );
}
