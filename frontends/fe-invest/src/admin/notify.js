import { getUserFacingErrorMessage, logErrorForDevelopers } from "./userFacingErrors";

export function adminToastSuccess() {
  /* Login success is handled by navigation; no toast dependency */
}

export function adminToastError(error, fallbackMessage = "") {
  logErrorForDevelopers(error, "toast");
  return getUserFacingErrorMessage(
    error,
    fallbackMessage?.trim() ? fallbackMessage : undefined
  );
}
