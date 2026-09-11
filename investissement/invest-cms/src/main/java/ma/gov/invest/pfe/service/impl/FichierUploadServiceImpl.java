package ma.gov.invest.pfe.service.impl;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.config.AppProperties;
import ma.gov.invest.pfe.service.FichierUploadService;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Service
@RequiredArgsConstructor
public class FichierUploadServiceImpl implements FichierUploadService {

    /** High-quality CMS images — aligned with Spring multipart max (50 Mo). */
    private static final long MAX_BYTES = 50L * 1024 * 1024;

    private static final Set<String> ALLOWED_TYPES = Set.of(
        "image/jpeg",
        "image/jpg",
        "image/pjpeg",
        "image/png",
        "image/x-png",
        "image/webp",
        "image/gif",
        "image/bmp",
        "image/x-ms-bmp",
        "image/x-windows-bmp",
        "image/avif",
        "image/tiff",
        "image/x-tiff"
    );

    private static final Set<String> ALLOWED_DOC_TYPES = Set.of(
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    private static final long MAX_DOC_BYTES = 50L * 1024 * 1024;

    private final AppProperties appProperties;
    private final FichierPathResolver fichierPathResolver;

    @Override
    public Map<String, String> uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier requis");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Image trop volumineuse (max 50 Mo). Compressez-la ou choisissez un autre fichier.");
        }
        String mime = resolveImageMime(file);
        if (!ALLOWED_TYPES.contains(mime)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Format image non supporté. Utilisez JPEG, PNG, WebP, GIF, BMP, AVIF ou TIFF.");
        }

        String ext = extensionFor(mime, file.getOriginalFilename());
        String storageRelative = "images/" + UUID.randomUUID() + ext;
        Path dest = Path.of(appProperties.getPortail().getFileUploadDir(), storageRelative);
        try {
            Files.createDirectories(dest.getParent());
            file.transferTo(dest);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Échec enregistrement fichier");
        }

        String storedPath = "/uploads/" + storageRelative;
        return Map.of(
            "path", storedPath,
            "url", fichierPathResolver.toApiUrl(storedPath),
            "originalName", file.getOriginalFilename() != null ? file.getOriginalFilename() : dest.getFileName().toString()
        );
    }

    @Override
    public Map<String, String> uploadDocument(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier requis");
        }
        if (file.getSize() > MAX_DOC_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Document trop volumineux (max 50 Mo)");
        }
        String mime = file.getContentType() != null ? file.getContentType().toLowerCase(Locale.ROOT) : "";
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "document";
        String ext = documentExtensionFor(mime, original);
        if (!ALLOWED_DOC_TYPES.contains(mime) && !ext.matches("\\.(pdf|docx?|xlsx?|csv)")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Format document non supporté");
        }

        String storageRelative = "documents/" + UUID.randomUUID() + ext;
        Path dest = Path.of(appProperties.getPortail().getFileUploadDir(), storageRelative);
        try {
            Files.createDirectories(dest.getParent());
            file.transferTo(dest);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Échec enregistrement document");
        }

        String storedPath = "/uploads/" + storageRelative;
        return Map.of(
            "path", storedPath,
            "url", fichierPathResolver.toApiUrl(storedPath),
            "originalName", original
        );
    }

    /**
     * Prefer Content-Type; fall back to file extension when the browser sends
     * {@code application/octet-stream} or an empty type (common on Windows).
     */
    private static String resolveImageMime(MultipartFile file) {
        String mime = file.getContentType() != null ? file.getContentType().toLowerCase(Locale.ROOT).trim() : "";
        if (ALLOWED_TYPES.contains(mime)) {
            return mime;
        }
        String name = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase(Locale.ROOT) : "";
        if (name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".jfif")) {
            return "image/jpeg";
        }
        if (name.endsWith(".png")) {
            return "image/png";
        }
        if (name.endsWith(".webp")) {
            return "image/webp";
        }
        if (name.endsWith(".gif")) {
            return "image/gif";
        }
        if (name.endsWith(".bmp") || name.endsWith(".dib")) {
            return "image/bmp";
        }
        if (name.endsWith(".avif")) {
            return "image/avif";
        }
        if (name.endsWith(".tif") || name.endsWith(".tiff")) {
            return "image/tiff";
        }
        return mime;
    }

    private static String documentExtensionFor(String mime, String originalName) {
        return switch (mime) {
            case "application/pdf" -> ".pdf";
            case "application/msword" -> ".doc";
            case "application/vnd.openxmlformats-officedocument.wordprocessingml.document" -> ".docx";
            case "application/vnd.ms-excel" -> ".xls";
            case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" -> ".xlsx";
            default -> {
                if (originalName != null && originalName.contains(".")) {
                    String ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase(Locale.ROOT);
                    if (ext.matches("\\.(pdf|docx?|xlsx?|csv)")) {
                        yield ext;
                    }
                }
                yield ".pdf";
            }
        };
    }

    private static String extensionFor(String mime, String originalName) {
        return switch (mime) {
            case "image/png", "image/x-png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            case "image/bmp", "image/x-ms-bmp", "image/x-windows-bmp" -> ".bmp";
            case "image/avif" -> ".avif";
            case "image/tiff", "image/x-tiff" -> ".tiff";
            default -> {
                if (originalName != null && originalName.contains(".")) {
                    String ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase(Locale.ROOT);
                    if (ext.matches("\\.(jpe?g|jfif|png|webp|gif|bmp|dib|avif|tiff?)")) {
                        yield ext.equals(".jpeg") || ext.equals(".jfif") ? ".jpg" : ext;
                    }
                }
                yield ".jpg";
            }
        };
    }
}
