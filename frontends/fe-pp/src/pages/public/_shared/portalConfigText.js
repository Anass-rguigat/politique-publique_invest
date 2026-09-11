export function cfgText(config, camel, snake, fallback) {
  const raw = config?.[camel] ?? config?.[snake];
  if (raw == null) return fallback;
  const text = String(raw).trim();
  return text || fallback;
}

export function cfgSection(config, camel, snake) {
  const raw = config?.[camel] ?? config?.[snake];
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
}
