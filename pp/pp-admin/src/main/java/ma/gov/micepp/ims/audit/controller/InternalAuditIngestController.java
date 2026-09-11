package ma.gov.micepp.ims.audit.controller;

import java.net.InetAddress;
import java.util.Map;
import jakarta.servlet.http.HttpServletRequest;
import ma.gov.micepp.ims.audit.service.AuditService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Loopback-only ingest used by pp-bff when Kafka is unavailable,
 * so login/logout still appear in the IMS journal.
 */
@RestController
@RequestMapping("/api/internal/audit-events")
public class InternalAuditIngestController {

    private final AuditService auditService;

    public InternalAuditIngestController(AuditService auditService) {
        this.auditService = auditService;
    }

    @PostMapping
    public Map<String, String> ingest(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        if (!isLoopback(request)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        auditService.ingestExternalEvent(body);
        return Map.of("status", "accepted");
    }

    private static boolean isLoopback(HttpServletRequest request) {
        try {
            String addr = request.getRemoteAddr();
            if (addr == null || addr.isBlank()) {
                return false;
            }
            return InetAddress.getByName(addr.split("%")[0]).isLoopbackAddress();
        } catch (Exception ex) {
            return false;
        }
    }
}
