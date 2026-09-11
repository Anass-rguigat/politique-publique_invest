/**
 * Dynamic Morocco regions map — geometry, labels, order and slugs come from
 * GET /api/portail/regions (dashboard-managed: region.geometry_json).
 * Fallback: public/maroc.geojson or CDN TopoJSON matched by shapeIso.
 */
import { useState, useEffect, useMemo } from 'react';
import * as topojson from 'topojson-client';
import { geoCentroid } from 'd3-geo';
import { normalizeRegionSlug } from '../../utils/regionSlugs';
import { fetchRegions } from '../../api/contentApi';

const TOPOJSON_URL = 'https://cdn.jsdelivr.net/npm/morocco-map@1.0.0/data/regions.json';
const GEOJSON_FALLBACK_URL = '/maroc.geojson';

/** Fallback order only if API has no mapOrder (legacy). */
export const MAP_REGION_ORDER = [
  'dakhla-oued-ed-dahab',
  'laayoune-sakia-el-hamra',
  'guelmim-oued-noun',
  'souss-massa',
  'draa-tafilalet',
  'oriental',
  'tanger-tetouan-al-hoceima',
  'fes-meknes',
  'rabat-sale-kenitra',
  'beni-mellal-khenifra',
  'casablanca-settat',
  'marrakech-safi',
];

const MOROCCO_BBOX = { minLon: -15.5, maxLon: -0.5, minLat: 21, maxLat: 36.5 };

const REGION_DEFAULT_FILL = '#003d1e';
const REGION_HOVER_FILL = '#006233';
const REGION_STROKE = 'rgba(0,98,51,0.45)';

function projectToSvg(lon, lat, width, height) {
  const { minLon, maxLon, minLat, maxLat } = MOROCCO_BBOX;
  const x = ((lon - minLon) / (maxLon - minLon)) * width;
  const y = ((maxLat - lat) / (maxLat - minLat)) * height;
  return { x, y };
}

function ringToPathD(ring, width, height) {
  if (!ring || ring.length < 2) return '';
  const [first, ...rest] = ring;
  const start = projectToSvg(first[0], first[1], width, height);
  let d = `M ${start.x} ${start.y}`;
  for (const pt of rest) {
    const p = projectToSvg(pt[0], pt[1], width, height);
    d += ` L ${p.x} ${p.y}`;
  }
  d += ' Z';
  return d;
}

function geometryToPathD(geometry, width, height) {
  if (!geometry?.coordinates) return '';
  const coords = geometry.coordinates;
  if (geometry.type === 'Polygon') return ringToPathD(coords[0], width, height);
  if (geometry.type === 'MultiPolygon') {
    return coords
      .map((polygon) => ringToPathD(polygon?.[0], width, height))
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

function getGeoCentroid(geometry) {
  if (!geometry) return null;
  try {
    const [lon, lat] = geoCentroid({ type: 'Feature', geometry });
    return [lon, lat];
  } catch {
    return null;
  }
}

function parseTopoJson(topology) {
  if (!topology?.objects?.regions) return null;
  try {
    return topojson.feature(topology, topology.objects.regions);
  } catch {
    return null;
  }
}

function sortRegions(regions) {
  return [...regions].sort((a, b) => {
    const ao = a.mapOrder != null ? Number(a.mapOrder) : 999;
    const bo = b.mapOrder != null ? Number(b.mapOrder) : 999;
    if (ao !== bo) return ao - bo;
    const ai = MAP_REGION_ORDER.indexOf(normalizeRegionSlug(a.slug));
    const bi = MAP_REGION_ORDER.indexOf(normalizeRegionSlug(b.slug));
    if (ai >= 0 && bi >= 0) return ai - bi;
    if (ai >= 0) return -1;
    if (bi >= 0) return 1;
    return String(a.name || '').localeCompare(String(b.name || ''), 'fr');
  });
}

/** Public helper: ordered slugs from dashboard regions. */
export function mapRegionOrderFromApi(regions) {
  if (!Array.isArray(regions) || regions.length === 0) return MAP_REGION_ORDER;
  return sortRegions(regions)
    .map((r) => normalizeRegionSlug(r.slug))
    .filter(Boolean);
}

function buildFeatures(regions, fallbackGeo, viewBoxWidth, viewBoxHeight) {
  const ordered = sortRegions(regions.filter((r) => r.slug));
  const byIso = {};
  if (fallbackGeo?.features) {
    fallbackGeo.features.forEach((f) => {
      if (f.id) byIso[f.id] = f.geometry;
      const iso = f.properties?.shapeISO || f.properties?.shapeIso;
      if (iso) byIso[iso] = f.geometry;
      const name = f.properties?.region;
      if (name) byIso[`name:${name}`] = f.geometry;
    });
  }

  return ordered
    .map((region, index) => {
      const slug = normalizeRegionSlug(region.slug);
      const geometry =
        region.geometry ||
        (region.shapeIso ? byIso[region.shapeIso] : null) ||
        null;
      if (!geometry) return null;
      const pathD = geometryToPathD(geometry, viewBoxWidth, viewBoxHeight);
      if (!pathD) return null;
      const cent = getGeoCentroid(geometry);
      const labelPos = cent ? projectToSvg(cent[0], cent[1], viewBoxWidth, viewBoxHeight) : null;
      const number = region.mapOrder != null ? Number(region.mapOrder) : index + 1;
      return {
        slug,
        pathD,
        labelPos,
        number,
        name: region.name || slug,
        shapeIso: region.shapeIso || '',
      };
    })
    .filter(Boolean);
}

export default function MoroccoMapReal({
  selectedSlug,
  onRegionClick,
  className = '',
  regions: regionsProp = null,
}) {
  const [regions, setRegions] = useState(Array.isArray(regionsProp) ? regionsProp : []);
  const [fallbackGeo, setFallbackGeo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredSlug, setHoveredSlug] = useState(null);

  useEffect(() => {
    if (Array.isArray(regionsProp)) setRegions(regionsProp);
  }, [regionsProp]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const loadRegions =
      Array.isArray(regionsProp) && regionsProp.length > 0
        ? Promise.resolve(regionsProp)
        : fetchRegions({ forMap: true });

    const loadFallback = fetch(TOPOJSON_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('TopoJSON failed'))))
      .then((topology) => parseTopoJson(topology))
      .catch(() =>
        fetch(GEOJSON_FALLBACK_URL)
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Map data failed'))))
          .then((data) => data),
      );

    Promise.all([loadRegions, loadFallback])
      .then(([regs, geo]) => {
        if (cancelled) return;
        setRegions(Array.isArray(regs) ? regs : []);
        setFallbackGeo(geo || null);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Map unavailable');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [regionsProp]);

  const viewBoxWidth = 440;
  const viewBoxHeight = 560;

  const features = useMemo(
    () => buildFeatures(regions, fallbackGeo, viewBoxWidth, viewBoxHeight),
    [regions, fallbackGeo],
  );

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-[360px] ${className}`}>
        <p className="text-slate-400 text-sm">Loading map…</p>
      </div>
    );
  }

  if (error || features.length === 0) {
    return (
      <div className={`flex items-center justify-center min-h-[360px] ${className}`}>
        <p className="text-slate-400 text-sm">Map unavailable. Check regions in admin (shape / geometry).</p>
      </div>
    );
  }

  const activeSlug = normalizeRegionSlug(selectedSlug || '');

  return (
    <div className={`${className} overflow-visible`}>
      <svg
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        className="block w-full h-auto max-w-[420px] mx-auto overflow-visible *:outline-none"
        style={{ maxHeight: '460px', overflow: 'visible' }}
        preserveAspectRatio="xMidYMid meet"
        aria-label="Regions of Morocco"
      >
        {features.map(({ slug, pathD, number, labelPos, name }) => {
          const isHighlighted = activeSlug === slug || hoveredSlug === slug;
          const fill = isHighlighted ? REGION_HOVER_FILL : REGION_DEFAULT_FILL;
          return (
            <g
              key={slug}
              onMouseEnter={() => setHoveredSlug(slug)}
              onMouseLeave={() => setHoveredSlug(null)}
              className="outline-none"
              style={{ outline: 'none' }}
            >
              <path
                d={pathD}
                fill={fill}
                stroke={REGION_STROKE}
                strokeWidth={1}
                className="cursor-pointer transition-colors duration-200 outline-none"
                style={{ outline: 'none' }}
                onClick={() => onRegionClick(slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onRegionClick(slug);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Region ${number}: ${name}`}
                aria-pressed={activeSlug === slug}
              />
              {labelPos && (
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill="rgba(255,255,255,0.95)"
                  fontSize="14"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="pointer-events-none select-none"
                >
                  {number}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
