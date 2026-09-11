/** Public parcours investissement API — relative /api paths via gateway proxy. */

async function parcoursFetch(path, options = {}) {
  const { body, headers, ...rest } = options;
  const res = await fetch(path, {
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body != null ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body,
    ...rest,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code || data.error || null;
    err.data = data;
    throw err;
  }
  return data;
}

export function getSectors() {
  return parcoursFetch("/api/public/parcours/sectors");
}

export function getActivities(sectorId) {
  return parcoursFetch(`/api/public/parcours/sectors/${sectorId}/activities`);
}

export function getProjects(activityId) {
  return parcoursFetch(`/api/public/parcours/activities/${activityId}/projects`);
}

export function getLandTypes() {
  return parcoursFetch("/api/public/parcours/land-types");
}

export function getNationalities() {
  return parcoursFetch("/api/public/parcours/nationalities");
}

export function postSimulation(payload) {
  return parcoursFetch("/api/public/parcours/simulations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
