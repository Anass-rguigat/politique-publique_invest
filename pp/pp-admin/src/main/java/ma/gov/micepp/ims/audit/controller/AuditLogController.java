package ma.gov.micepp.ims.audit.controller;

import java.util.List;
import ma.gov.micepp.ims.audit.dto.AuditLogFiltersResponse;
import ma.gov.micepp.ims.audit.dto.AuditLogResponse;
import ma.gov.micepp.ims.audit.service.AuditLogService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/logs")
@PreAuthorize("hasAuthority('ADMIN')")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping
    public List<AuditLogResponse> listLogs(
            @RequestParam(required = false) String q,
            @RequestParam(name = "entity_type", required = false) String entityType,
            @RequestParam(required = false) String action,
            @RequestParam(name = "user_id", required = false) Integer userId,
            @RequestParam(required = false, defaultValue = "500") Integer limit) {
        return auditLogService.listLogs(q, entityType, action, userId, limit);
    }

    @GetMapping("/filters")
    public AuditLogFiltersResponse logFilters() {
        return auditLogService.logFilters();
    }

    @GetMapping("/{logId}")
    public AuditLogResponse getLog(@PathVariable Integer logId) {
        return auditLogService.getLog(logId);
    }
}
