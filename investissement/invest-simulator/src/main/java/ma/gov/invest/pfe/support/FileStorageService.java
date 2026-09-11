package ma.gov.invest.pfe.support;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.config.AppProperties;

@Service
@RequiredArgsConstructor
public class FileStorageService {

    private final AppProperties appProperties;

    public Path uploadRoot() {
        return Path.of(appProperties.getPortail().getFileUploadDir()).toAbsolutePath().normalize();
    }

    public Optional<Path> resolveReadableFile(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            return Optional.empty();
        }
        Path base = uploadRoot();
        String decoded = decodePath(relativePath).replace('\\', '/').replaceAll("^/+", "");
        if (decoded.isBlank()) {
            return Optional.empty();
        }

        Path file = base.resolve(decoded).normalize();
        if (!file.startsWith(base)) {
            return Optional.empty();
        }
        if (Files.isRegularFile(file)) {
            return Optional.of(file);
        }
        return Optional.empty();
    }

    private String decodePath(String path) {
        try {
            return URLDecoder.decode(path.trim(), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            return path.trim();
        }
    }
}
