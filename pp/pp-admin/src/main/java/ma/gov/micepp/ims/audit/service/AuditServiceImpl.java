package ma.gov.micepp.ims.audit.service;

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
        AuditLog saved = auditLogRepository.save(log);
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

    @Override
    @Transactional
    public void ingestExternalEvent(Map<String, Object> payload) {
        if (payload == null || payload.isEmpty()) {
            return;
        }
        String action = stringVal(payload.get("action"));
        String entityType = stringVal(payload.get("entityType"));
        String entityId = stringVal(payload.get("entityId"));
        if (action == null || entityType == null) {
            return;
        }
        Map<String, Object> meta = new HashMap<>();
        Object rawMeta = payload.get("meta");
        if (rawMeta instanceof Map<?, ?> m) {
            m.forEach((k, v) -> meta.put(String.valueOf(k), v));
        }
        String sourceService = stringVal(payload.get("sourceService"));
        if (sourceService != null) {
            meta.putIfAbsent("source_service", sourceService);
        }
        String kafkaEventId = stringVal(payload.get("legacyId"));
        if (kafkaEventId == null) {
            kafkaEventId = stringVal(payload.get("correlationId"));
        }
        if (kafkaEventId != null) {
            meta.putIfAbsent("kafka_event_id", kafkaEventId);
        }
        String username = stringVal(payload.get("username"));
        if (username == null) {
            username = stringVal(meta.get("actor_username"));
        }
        if (username != null) {
            meta.putIfAbsent("username", username);
        }
        Integer userId = parseInt(payload.get("userId"));
        if (userId == null) {
            userId = parseInt(meta.get("actor_id"));
        }
        User matched = null;
        if (userId != null) {
            matched = userRepository.findById(userId).orElse(null);
        }
        if (matched == null && username != null) {
            matched = userRepository.findByUsername(username).orElse(null);
        }
        enrichActor(meta, matched);
        AuditLog log = new AuditLog();
        if (matched != null) {
            log.setUserId(matched.getId());
        }
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId != null ? entityId : "unknown");
        log.setMeta(meta);
        auditLogRepository.save(log);
        markRequestAudited();
    }

    private static void markRequestAudited() {
        var attrs = RequestContextHolder.getRequestAttributes();
        if (attrs instanceof ServletRequestAttributes sra && sra.getRequest() != null) {
            sra.getRequest().setAttribute(AUDIT_WRITTEN_ATTR, Boolean.TRUE);
        }
    }

    private static Integer parseInt(Object v) {
        String s = stringVal(v);
        if (s == null) {
            return null;
        }
        try {
            return Integer.valueOf(s);
        } catch (NumberFormatException ex) {
            return null;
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
