import { apiUpload } from "./api";
import { adminToastError } from "./notify";
import { mediaUrl, resolveFileUrl } from "../utils/fileUrl";

export { mediaUrl, resolveFileUrl };

export async function uploadMediaImage(file) {
  const form = new FormData();
  form.append("file", file);
  const data = await apiUpload("/admin/donnees/fichier", form);
  return {
    path: data.path || "",
    url: mediaUrl(data.url || data.path || ""),
  };
}

export async function uploadMediaDocument(file) {
  const form = new FormData();
  form.append("file", file);
  const data = await apiUpload("/admin/donnees/fichier-document", form);
  return {
    path: data.path || "",
    url: mediaUrl(data.url || data.path || ""),
  };
}

export function mediaUploadError(err) {
  return adminToastError(err);
}
