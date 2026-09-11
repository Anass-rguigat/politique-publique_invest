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

    private static final Set<String> ALLOWED_TYPES = Set.of(
        "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"
    );
    private static final long MAX_BYTES = 8 * 1024 * 1024;

    private final AppProperties appProperties;
    private final FichierPathResolver fichierPathResolver;

    private static final Set<String> ALLOWED_DOC_TYPES = Set.of(
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    private static final long MAX_DOC_BYTES = 50 * 1024 * 1024;

    @Override
    public Map<String, String> uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier requis");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image trop volumineuse (max 8 Mo)");
        }
        String mime = file.getContentType() != null ? file.getContentType().toLowerCase(Locale.ROOT) : "";
        if (!ALLOWED_TYPES.contains(mime)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Format image non supporté");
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
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> {
                if (originalName != null && originalName.contains(".")) {
                    String ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase(Locale.ROOT);
                    if (ext.matches("\\.(jpe?g|png|webp|gif)")) {
                        yield ext;
                    }
                }
                yield ".jpg";
            }
        };
    }
}
