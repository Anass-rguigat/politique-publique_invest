package ma.gov.invest.pfe.support;

import java.nio.file.Path;
import java.util.Locale;
import java.util.Set;

import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FichierPathResolver {

    private static final Set<String> IMAGE_EXT = Set.of(".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg");

    private final FileStorageService fileStorageService;

    public String toFlatStoredPath(String storedPath) {
        if (storedPath == null || storedPath.isBlank()) {
            return "";
        }
        String normalized = storedPath.trim().replace('\\', '/');
        if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
            return normalized;
        }
        if (!normalized.startsWith("/uploads/")) {
            normalized = "/uploads/" + normalized.replaceAll("^/+", "");
        }
        String fileName = Path.of(normalized).getFileName().toString();
        if (fileName.isBlank() || ".".equals(fileName)) {
            return "";
        }
        return flatPathForFileName(fileName);
    }

    public String resolveApiUrl(String storedPath) {
        if (storedPath == null || storedPath.isBlank()) {
            return "";
        }
        if (storedPath.startsWith("http://") || storedPath.startsWith("https://")) {
            return storedPath.trim();
        }
        String relative = toStorageRelative(storedPath);
        if (relative.isBlank()) {
            return "";
        }
        // Prefer local file when present; otherwise still emit the public file URL
        // (BFF routes /api/portail/file/** to invest-cms which owns the shared uploads).
        return fileStorageService.resolveReadableFile(relative)
            .map(file -> "/api/portail/file/" + fileStorageService.uploadRoot()
                .relativize(file).toString().replace('\\', '/'))
            .orElse("/api/portail/file/" + relative.replace('\\', '/'));
    }

    public String toApiUrl(String storedPath) {
        return resolveApiUrl(storedPath);
    }

    public String toStorageRelative(String storedPath) {
        if (storedPath == null || storedPath.isBlank()) {
            return "";
        }
        String flat = toFlatStoredPath(storedPath);
        if (flat.startsWith("/uploads/")) {
            return flat.substring("/uploads/".length());
        }
        return flat.replaceAll("^/+", "");
    }

    private String flatPathForFileName(String fileName) {
        String folder = isImageFileName(fileName) ? "images" : "documents";
        return "/uploads/" + folder + "/" + fileName;
    }

    private boolean isImageFileName(String fileName) {
        int dot = fileName.lastIndexOf('.');
        if (dot < 0) {
            return false;
        }
        return IMAGE_EXT.contains(fileName.substring(dot).toLowerCase(Locale.ROOT));
    }
}
