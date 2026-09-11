package ma.gov.micepp.ims.audit.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import ma.gov.micepp.ims.audit.kafka.PlatformAuditPublisher;
import ma.gov.micepp.ims.audit.repository.AuditLogRepository;
import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.Role;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {

    public static final String AUDIT_WRITTEN_ATTR = "PP_AUDIT_WRITTEN";

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final PlatformAuditPublisher platformAuditPublisher;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public void writeAuditLog(Integer userId, String action, String entityType, String entityId, Map<String, Object> meta) {
        Map<String, Object> payload = new HashMap<>();
        if (meta != null) {
            payload.putAll(meta);
        }
        User actor = userId != null ? userRepository.findById(userId).orElse(null) : null;
        enrichActor(payload, actor);
        enrichRequest(payload);

        AuditLog log = new AuditLog();
        log.setUserId(userId);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId != null ? entityId : "unknown");
        log.setMeta(payload);
        AuditLog saved = auditLogRepository.saveAndFlush(log);
        entityManager.detach(saved);
        markRequestAudited();

        platformAuditPublisher.publish(
                saved.getId(),
                userId,
                actor != null ? actor.getUsername() : stringVal(payload.get("username")),
                action,
                entityType,
                entityId,
                payload);
    }

    @Override
    @Transactional
    public void auditLoginFailed(Integer userId, String username, Map<String, Object> meta) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("username", username);
        if (meta != null) {
            payload.putAll(meta);
        }
        writeAuditLog(userId, "login_failed", "auth", String.valueOf(username != null ? username : userId), payload);
    }

    private static void markRequestAudited() {
        var attrs = RequestContextHolder.getRequestAttributes();
        if (attrs instanceof ServletRequestAttributes sra && sra.getRequest() != null) {
            sra.getRequest().setAttribute(AUDIT_WRITTEN_ATTR, Boolean.TRUE);
        }
    }

    private static void enrichActor(Map<String, Object> payload, User actor) {
        if (actor == null) {
            return;
        }
        payload.put("actor_id", actor.getId());
        payload.put("actor_username", actor.getUsername());
        payload.put("actor_full_name", actor.getFullName());
        payload.put("actor_email", actor.getEmail());
        payload.put("actor_active", actor.getActive());
        Role role = actor.getRole();
        if (role != null) {
            payload.put("actor_role", role.getName());
            payload.put("actor_role_label", role.getDescription() != null ? role.getDescription() : role.getName());
        }
        Department dept = actor.getDepartment();
        if (dept != null) {
            payload.put("actor_department_id", dept.getId());
            payload.put("actor_department", dept.getName());
            payload.put("actor_department_abbr", dept.getAbbr());
        } else if (actor.getDepartmentId() != null) {
            payload.put("actor_department_id", actor.getDepartmentId());
        }
    }

    private static void enrichRequest(Map<String, Object> payload) {
        var attrs = RequestContextHolder.getRequestAttributes();
        if (!(attrs instanceof ServletRequestAttributes sra)) {
            return;
        }
        HttpServletRequest req = sra.getRequest();
        if (req == null) {
            return;
        }
        payload.putIfAbsent("ip_address", clientIp(req));
        payload.putIfAbsent("user_agent", req.getHeader("User-Agent"));
        payload.putIfAbsent("accept_language", req.getHeader("Accept-Language"));
        payload.putIfAbsent("referer_header", req.getHeader("Referer"));
        payload.putIfAbsent("request_method", req.getMethod());
        payload.putIfAbsent("request_path", req.getRequestURI());
    }

    private static String clientIp(HttpServletRequest req) {
        String forwarded = req.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return req.getRemoteAddr();
    }

    private static String stringVal(Object v) {
        if (v == null) {
            return null;
        }
        String s = String.valueOf(v).trim();
        return s.isEmpty() || "null".equalsIgnoreCase(s) ? null : s;
    }
}
