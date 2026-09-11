package ma.gov.platform.audit.web;

import lombok.RequiredArgsConstructor;
import ma.gov.platform.audit.domain.AuditEventEntity;
import ma.gov.platform.audit.service.AuditIngestService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditIngestService ingestService;

    /** Ingest from S2S / BFF (authenticated JWT). */
    @PostMapping("/events")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> ingest(@RequestBody Map<String, Object> body) {
        AuditEventEntity saved = ingestService.ingest(body);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", saved != null ? saved.getId() : null);
        out.put("status", "accepted");
        return out;
    }

    @GetMapping("/events")
    @PreAuthorize("hasAnyRole('ADMIN','VALIDATOR')")
    public Map<String, Object> list(
        @RequestParam(required = false) String source,
        @RequestParam(required = false) String action,
        @RequestParam(required = false) String entityType,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        Page<Map<String, Object>> result = ingestService.search(source, action, entityType, page, size);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("items", result.getContent());
        out.put("total", result.getTotalElements());
        out.put("page", result.getNumber());
        out.put("size", result.getSize());
        return out;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN','VALIDATOR')")
    public Map<String, Object> stats() {
        return ingestService.stats();
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "audit-logging");
    }
}
