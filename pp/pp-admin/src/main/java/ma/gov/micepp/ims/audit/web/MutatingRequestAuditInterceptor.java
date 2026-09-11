package ma.gov.micepp.ims.audit.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.audit.service.AuditServiceImpl;
import ma.gov.micepp.ims.common.security.CurrentUserService;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Safety net: any successful mutating IMS call is written to the journal
 * if a métier service did not already call writeAuditLog.
 */
@Component
public class MutatingRequestAuditInterceptor implements HandlerInterceptor {

    private static final Set<String> MUTATING = Set.of("POST", "PUT", "PATCH", "DELETE");

    private final AuditService auditService;
    private final CurrentUserService currentUserService;

    public MutatingRequestAuditInterceptor(AuditService auditService, CurrentUserService currentUserService) {
        this.auditService = auditService;
        this.currentUserService = currentUserService;
    }

    @Override
    public void afterCompletion(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler,
            Exception ex) {
        if (ex != null || response.getStatus() >= 400) {
            return;
        }
        String method = request.getMethod();
        if (method == null || !MUTATING.contains(method.toUpperCase(Locale.ROOT))) {
            return;
        }
        if (request.getAttribute(AuditServiceImpl.AUDIT_WRITTEN_ATTR) != null) {
            return;
        }
        String path = request.getRequestURI();
        if (path == null || skip(path)) {
            return;
        }
        User actor;
        try {
            actor = currentUserService.requireCurrentUser();
        } catch (Exception ignored) {
            return;
        }
        String action = switch (method.toUpperCase(Locale.ROOT)) {
            case "POST" -> "create";
            case "DELETE" -> "delete";
            default -> "update";
        };
        String[] parsed = parseResource(path);
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("request_method", method);
        meta.put("request_path", path);
        meta.put("catch_all", true);
        auditService.writeAuditLog(actor.getId(), action, parsed[0], parsed[1], meta);
    }

    private static boolean skip(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        return p.contains("/api/health")
                || p.contains("/actuator")
                || p.contains("/api/logs")
                || p.contains("/api/internal/")
                || p.contains("/api/csrf")
                || p.contains("/error")
                || p.contains("/swagger")
                || p.contains("/api-docs")
                || p.contains("/uploads/");
    }

    /** Returns [entityType, entityId]. */
    static String[] parseResource(String path) {
        String trimmed = path;
        int q = trimmed.indexOf('?');
        if (q >= 0) {
            trimmed = trimmed.substring(0, q);
        }
        if (trimmed.startsWith("/api/")) {
            trimmed = trimmed.substring(5);
        } else if (trimmed.startsWith("/")) {
            trimmed = trimmed.substring(1);
        }
        String[] parts = trimmed.split("/");
        String type = parts.length > 0 && !parts[0].isBlank() ? parts[0].replace('-', '_') : "resource";
        String id = "unknown";
        for (int i = 1; i < parts.length; i++) {
            if (parts[i].matches("\\d+") || parts[i].length() > 8) {
                id = parts[i];
                if (i > 1) {
                    type = parts[i - 1].replace('-', '_');
                }
                break;
            }
        }
        return new String[] {type, id};
    }
}
