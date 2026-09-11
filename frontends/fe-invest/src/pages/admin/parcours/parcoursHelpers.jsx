import { apiFetch } from "../../../admin/api";

/** Delete helper — surfaces 409 as blocked message. */
export async function deleteParcoursResource(path) {
  try {
    await apiFetch(path, { method: "DELETE" });
    return {};
  } catch (err) {
    if (err?.status === 409) {
      return { blocked: err.message };
    }
    return { error: err?.message || "Erreur" };
  }
}
