package ma.gov.invest.pfe.controller;

import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.support.FileStorageService;

@RestController
@RequestMapping("/api/portail/file")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    @GetMapping("/**")
    public ResponseEntity<Resource> serve(jakarta.servlet.http.HttpServletRequest request) throws Exception {
        String path = request.getRequestURI().replaceFirst(".*/api/portail/file/", "");
        return fileStorageService.resolveReadableFile(path)
            .map(this::okFile)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private ResponseEntity<Resource> okFile(Path filePath) {
        try {
            String contentType = Files.probeContentType(filePath);
            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filePath.getFileName() + "\"")
                .contentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"))
                .body(new FileSystemResource(filePath));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
