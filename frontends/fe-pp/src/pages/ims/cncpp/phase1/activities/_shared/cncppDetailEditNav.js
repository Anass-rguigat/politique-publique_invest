import { normalizePhase1PolitiqueId } from "../validationProblematiquesBridge";

/**
 * Id politique depuis une fiche détail CNCPP (API snake_case ou snapshot).
 */
export function politiqueIdFromCncppDetail(detail) {
  return normalizePhase1PolitiqueId(
    detail?.politique_publique_id ?? detail?.politiquePubliqueId ?? detail?.politique?.id
  );
}
