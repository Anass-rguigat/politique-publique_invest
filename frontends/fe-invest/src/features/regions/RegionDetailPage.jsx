import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import RegionDetailLayout from '../../components/layouts/RegionDetailLayout';
import { useRegionDetail } from '../../api/hooks/useSectorRegionDetail';
import { useApiSectorsRegions } from '../../context/ApiSectorsRegionsContext';
import { ROUTES } from '../../config/paths';

function DetailPageSkeleton() {
  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      <div style={{ height: 'clamp(320px,45vh,480px)', background: 'linear-gradient(135deg,rgba(0,0,0,0.04) 0%,rgba(0,0,0,0.02) 100%)', position: 'relative' }} />
      <div style={{ maxWidth: 1360, margin: '0 auto', padding: 'clamp(2rem,4vw,3rem) clamp(1.25rem,5vw,3.5rem)' }}>
        <div style={{ width: '60%', height: 12, background: 'rgba(0,0,0,0.08)', borderRadius: 6, marginBottom: 16 }} />
        <div style={{ width: '85%', height: 10, background: 'rgba(0,0,0,0.06)', borderRadius: 6, marginBottom: 24 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(0,98,51,0.15)', animation: 'rd-skel-pulse 1.2s ease-in-out infinite' }} />
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: '#64748b' }}>Chargement…</span>
        </div>
      </div>
      <style>{`@keyframes rd-skel-pulse { 0%,100%{ opacity:.5 } 50%{ opacity:1 } }`}</style>
    </div>
  );
}

export default function RegionDetailPage() {
  const { slug } = useParams();
  const { loading: contextLoading } = useApiSectorsRegions();
  const { region, otherRegions, loading, error } = useRegionDetail(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [slug]);

  if ((loading || contextLoading) && !region) return <DetailPageSkeleton />;

  if (error) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", color: '#b91c1c' }}>{error}</p>
      </div>
    );
  }

  if (!region) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '0 24px', textAlign: 'center' }}>
        <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(1.5rem,4vw,2rem)', color: '#0f172a', margin: 0 }}>
          Région introuvable
        </p>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: '#64748b', margin: 0, maxWidth: 420 }}>
          Cette région n&apos;existe pas ou n&apos;est plus publiée.
        </p>
        <Link
          to={ROUTES.HOME}
          style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: '#006233', textDecoration: 'none', borderBottom: '1px solid rgba(0,98,51,0.35)', paddingBottom: 2 }}
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  return (
    <RegionDetailLayout
      region={region}
      otherRegions={otherRegions}
    />
  );
}
