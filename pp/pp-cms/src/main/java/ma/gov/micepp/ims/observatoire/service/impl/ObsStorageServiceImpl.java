package ma.gov.micepp.ims.observatoire.service.impl;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.config.ImsProperties;
import ma.gov.micepp.ims.observatoire.service.ObsStorageService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ObsStorageServiceImpl implements ObsStorageService {

    private static final Set<String> PDF_MIMES = Set.of("application/pdf", "application/x-pdf");
    private static final Set<String> IMAGE_EXT = Set.of(".jpg", ".jpeg", ".png", ".webp", ".gif");

    private final ImsProperties imsProperties;

    public ObsStorageServiceImpl(ImsProperties imsProperties) {
        this.imsProperties = imsProperties;
    }

    @Override
    public Map<String, Object> savePolicyPdf(Integer policyId, MultipartFile file) {
        validatePdf(file);
        String displayName = safeFilename(file.getOriginalFilename(), "document.pdf");
        String rel = "policies/" + policyId + "/" + UUID.randomUUID().toString().substring(0, 12) + "-" + displayName;
        writeBytes(rel, readBytes(file));
        // String file_size: Jackson/JSON round-trip would turn Long→Integer and dirty AuditLog → @PreUpdate.
        return Map.of(
                "file_path",
                rel,
                "file_name",
                displayName,
                "file_size",
                String.valueOf(file.getSize()));
    }

    @Override
    public Path resolveRelativePath(String relativeKey) {
        if (relativeKey == null || relativeKey.isBlank()) {
            throw new ValidationException("Chemin invalide");
        }
        String key = relativeKey.replace("\\", "/").strip().replaceAll("^/+", "");
        if (key.contains("..")) {
            throw new ValidationException("Chemin invalide");
        }
        Path root = uploadRoot();
        Path resolved = root.resolve(key).normalize();
        if (!resolved.startsWith(root)) {
            throw new ValidationException("Chemin invalide");
        }
        return resolved;
    }

    @Override
    public Resource loadAsResource(String relativeKey) {
        Path path = resolveRelativePath(relativeKey);
        if (!Files.isRegularFile(path)) {
            throw new ValidationException("Fichier introuvable");
        }
        return new FileSystemResource(path);
    }

    @Override
    public String mimeForPath(String path) {
        String lower = (path == null ? "" : path).toLowerCase(Locale.ROOT);
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".gif")) return "image/gif";
        if (lower.endsWith(".pdf")) return "application/pdf";
        return "image/jpeg";
    }

    @Override
    public Map<String, Object> savePortalNewsImage(Integer itemId, MultipartFile file) {
        validateImage(file);
        String name = safeFilename(file.getOriginalFilename(), "image.jpg");
        String rel = "portal-news/" + itemId + "/img-" + UUID.randomUUID().toString().substring(0, 8) + "-" + name;
        writeBytes(rel, readBytes(file));
        return Map.of("path", rel, "file_name", name);
    }

    @Override
    public Map<String, Object> savePortalNewsDocument(Integer itemId, MultipartFile file) {
        validatePdf(file);
        String name = safeFilename(file.getOriginalFilename(), "document.pdf");
        String rel = "portal-news/" + itemId + "/doc-" + UUID.randomUUID().toString().substring(0, 8) + "-" + name;
        writeBytes(rel, readBytes(file));
        return Map.of("path", rel, "file_name", name);
    }

    @Override
    public Map<String, Object> savePortalContentAsset(String pageKey, String assetKey, MultipartFile file) {
        validateImage(file);
        String name = safeFilename(file.getOriginalFilename(), "asset.jpg");
        String rel = "portal-content/" + pageKey + "/" + assetKey + "-" + UUID.randomUUID().toString().substring(0, 8) + "-" + name;
        writeBytes(rel, readBytes(file));
        return Map.of("path", rel, "file_name", name);
    }

    @Override
    public void deleteStoredFile(String relativeKey) {
        if (relativeKey == null || relativeKey.isBlank()) return;
        try {
            Path p = resolveRelativePath(relativeKey);
            Files.deleteIfExists(p);
        } catch (Exception ignored) {
        }
    }

    public static String publicDocumentUrl(Integer documentId) {
        return "/api/obs/public/documents/" + documentId + "/file";
    }

    private Path uploadRoot() {
        Path root = Path.of(imsProperties.getUploads().getObsRoot()).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot create upload root", e);
        }
        return root;
    }

    private void writeBytes(String rel, byte[] data) {
        Path dest = resolveRelativePath(rel);
        try {
            Files.createDirectories(dest.getParent());
            Files.write(dest, data);
        } catch (IOException e) {
            throw new ValidationException("Échec enregistrement fichier");
        }
    }

    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new ValidationException("Fichier illisible");
        }
    }

    private void validatePdf(MultipartFile file) {
        if (file == null || file.isEmpty() || !StringUtils.hasText(file.getOriginalFilename())) {
            throw new ValidationException("Fichier PDF requis");
        }
        String name = safeFilename(file.getOriginalFilename(), "document.pdf");
        if (!name.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ValidationException("Seuls les fichiers PDF sont acceptés");
        }
        String mime = file.getContentType() == null ? "" : file.getContentType().split(";")[0].strip().toLowerCase(Locale.ROOT);
        if (!mime.isEmpty() && !PDF_MIMES.contains(mime)) {
            throw new ValidationException("Le fichier doit être au format PDF");
        }
        byte[] data = readBytes(file);
        long max = imsProperties.getUploads().getDocumentMaxBytes();
        if (data.length > max) {
            throw new ValidationException("PDF trop volumineux (max " + (max / (1024 * 1024)) + " Mo)");
        }
        if (data.length < 4 || !new String(data, 0, 4).equals("%PDF")) {
            throw new ValidationException("Fichier PDF invalide");
        }
    }

    private void validateImage(MultipartFile file) {
        if (file == null || file.isEmpty() || !StringUtils.hasText(file.getOriginalFilename())) {
            throw new ValidationException("Fichier image requis");
        }
        String name = file.getOriginalFilename().toLowerCase(Locale.ROOT);
        boolean ok = IMAGE_EXT.stream().anyMatch(name::endsWith);
        if (!ok) {
            throw new ValidationException("Format image non supporté");
        }
    }

    private String safeFilename(String original, String fallback) {
        String base = StringUtils.cleanPath(original == null ? fallback : original);
        if (base.contains("..")) base = fallback;
        int slash = Math.max(base.lastIndexOf('/'), base.lastIndexOf('\\'));
        if (slash >= 0) base = base.substring(slash + 1);
        return base.isBlank() ? fallback : base;
    }
}
