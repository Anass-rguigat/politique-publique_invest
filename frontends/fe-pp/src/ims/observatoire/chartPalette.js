/** Parse #RRGGBB → { r, g, b } or null. */
export function parseHexColor(hex) {
  const raw = String(hex || "").trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(raw);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex({ r, g, b }) {
  const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

function mix(a, b, t) {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

/**
 * Palette for multi-slice charts (doughnut/pie), derived from the indicator base color.
 */
export function paletteFromBase(hex, count) {
  const n = Math.max(1, Number(count) || 1);
  const base = parseHexColor(hex) || parseHexColor("#006C52");
  const white = { r: 255, g: 255, b: 255 };
  const dark = { r: 0, g: 40, b: 32 };
  const accent = { r: 26, g: 95, b: 168 };
  if (n === 1) return [toHex(base)];

  const out = [];
  for (let i = 0; i < n; i += 1) {
    const t = n === 1 ? 0 : i / (n - 1);
    if (t < 0.5) {
      out.push(toHex(mix(mix(dark, base, 0.35), base, t * 2)));
    } else {
      const u = (t - 0.5) * 2;
      out.push(toHex(mix(base, mix(white, accent, 0.35), u * 0.75)));
    }
  }
  out[0] = toHex(base);
  return out;
}

export function withAlpha(hex, alphaHex = "18") {
  const parsed = parseHexColor(hex);
  if (!parsed) return `${String(hex || "#006C52").slice(0, 7)}${alphaHex}`;
  return `${toHex(parsed)}${alphaHex}`;
}
