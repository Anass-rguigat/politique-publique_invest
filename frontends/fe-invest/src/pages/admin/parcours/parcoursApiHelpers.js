import { apiFetch } from "../../../admin/api";

async function pageAll(path) {
  const data = await apiFetch(`${path}?page=0&size=500`);
  return Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
}

export async function loadParcoursLookups(keys = []) {
  const need = new Set(keys);
  const out = {};

  const loaders = [];
  if (need.has("sectors")) {
    loaders.push(
      pageAll("/admin/parcours/sectors").then((rows) => {
        out.sectors = rows.map((r) => ({ id: r.id, label: r.name }));
      })
    );
  }
  if (need.has("activities")) {
    loaders.push(
      pageAll("/admin/parcours/activities").then((rows) => {
        out.activities = rows.map((r) => ({
          id: r.id,
          label: r.name,
          sectorId: r.sectorId,
        }));
      })
    );
  }
  if (need.has("projects")) {
    loaders.push(
      pageAll("/admin/parcours/projects").then((rows) => {
        out.projects = rows.map((r) => ({
          id: r.id,
          label: r.name,
          activityId: r.activityId,
        }));
      })
    );
  }
  if (need.has("landTypes")) {
    loaders.push(
      pageAll("/admin/parcours/land-types").then((rows) => {
        out.landTypes = rows.map((r) => ({ id: r.id, label: r.name }));
      })
    );
  }
  if (need.has("nationalities")) {
    loaders.push(
      pageAll("/admin/parcours/nationalities").then((rows) => {
        out.nationalities = rows.map((r) => ({ id: r.id, label: r.name }));
      })
    );
  }
  if (need.has("administrations")) {
    loaders.push(
      pageAll("/admin/parcours/administrations").then((rows) => {
        out.administrations = rows.map((r) => ({ id: r.id, label: r.name }));
      })
    );
  }
  if (need.has("documents")) {
    loaders.push(
      pageAll("/admin/parcours/documents").then((rows) => {
        out.documents = rows.map((r) => ({ id: r.id, label: r.name }));
      })
    );
  }
  if (need.has("authorizations")) {
    loaders.push(
      pageAll("/admin/parcours/authorizations").then((rows) => {
        out.authorizations = rows.map((r) => ({
          id: r.id,
          label: `${r.name} (${r.durationDays ?? "?"} j)`,
          name: r.name,
          durationDays: r.durationDays ?? null,
        }));
      })
    );
  }

  await Promise.all(loaders);
  return out;
}

export async function syncScenarioSteps(scenarioId, nextSteps = [], prevSteps = []) {
  const prevById = new Map((prevSteps || []).filter((s) => s.id != null).map((s) => [String(s.id), s]));
  const nextIds = new Set((nextSteps || []).filter((s) => s.id != null).map((s) => String(s.id)));

  for (const prev of prevSteps || []) {
    if (prev.id != null && !nextIds.has(String(prev.id))) {
      await apiFetch(`/admin/parcours/scenarios/${scenarioId}/steps/${prev.id}`, { method: "DELETE" });
    }
  }

  const ordered = [...(nextSteps || [])]
    .map((s, i) => ({ ...s, stepOrder: Number(s.stepOrder) || i + 1 }))
    .sort((a, b) => a.stepOrder - b.stepOrder);

  for (let i = 0; i < ordered.length; i++) {
    const s = ordered[i];
    const stepOrder = i + 1;
    const body = {
      authorizationId: Number(s.authorizationId),
      stepOrder,
    };
    if (s.id != null) {
      const prev = prevById.get(String(s.id));
      if (
        !prev ||
        String(prev.authorizationId) !== String(s.authorizationId) ||
        Number(prev.stepOrder) !== stepOrder
      ) {
        await apiFetch(`/admin/parcours/scenarios/${scenarioId}/steps/${s.id}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      }
    } else {
      await apiFetch(`/admin/parcours/scenarios/${scenarioId}/steps`, {
        method: "POST",
        body: JSON.stringify(body),
      });
    }
  }
}

export async function fetchParcoursItem(resource, id, hasGetById = true) {
  if (hasGetById) {
    try {
      return await apiFetch(`/admin/parcours/${resource}/${id}`);
    } catch (err) {
      // Only list-fallback when the dedicated GET is missing (404).
      if (err?.status !== 404) throw err;
    }
  }
  const rows = await pageAll(`/admin/parcours/${resource}`);
  const found = rows.find((r) => String(r.id) === String(id));
  if (!found) throw new Error("Élément introuvable.");
  return found;
}

const ID_KEYS = new Set([
  "sectorId",
  "activityId",
  "investmentProjectId",
  "landTypeId",
  "nationalityId",
  "administrationId",
]);

export function buildParcoursPayload(form, fields) {
  const payload = {};
  for (const f of fields || []) {
    if (f.type === "section") continue;
    let val = form[f.key];
    if (f.key === "usefulLinksText") {
      payload.usefulLinks = String(val || "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      continue;
    }
    if (f.type === "checkbox") {
      payload[f.key] = Boolean(val);
      continue;
    }
    if (f.type === "number" || ID_KEYS.has(f.key)) {
      payload[f.key] = val === "" || val == null ? null : Number(val);
      continue;
    }
    if (f.type === "multiselect") {
      payload[f.key] = Array.isArray(val) ? val.map((x) => Number(x)) : [];
      continue;
    }
    payload[f.key] = val ?? null;
  }
  if (form.active != null && payload.active == null) payload.active = Boolean(form.active);
  return payload;
}

export function prepareParcoursForm(item, emptyItem) {
  const base = emptyItem();
  if (!item) return base;
  const next = { ...base, ...item };
  if (Array.isArray(item.usefulLinks)) {
    next.usefulLinksText = item.usefulLinks.join("\n");
  }
  if (Array.isArray(item.documentIds)) {
    next.documentIds = item.documentIds;
  } else if (Array.isArray(item.documents)) {
    next.documentIds = item.documents.map((d) => d.id ?? d);
  }
  for (const k of ID_KEYS) {
    if (next[k] != null) next[k] = String(next[k]);
  }
  return next;
}
