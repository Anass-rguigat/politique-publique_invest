package ma.gov.micepp.ims.cncpp.common;

import java.util.HashMap;
import java.util.Map;
import ma.gov.micepp.ims.audit.service.AuditService;
import org.springframework.stereotype.Component;

@Component
public class CncppAuditHelper {

    private static final Map<String, String> DECISION_STATUS_TO_AUDIT_ACTION = Map.of(
            "validated", "accepted",
            "rejected", "rejected",
            "in_review", "pending");

    private final AuditService auditService;

    public CncppAuditHelper(AuditService auditService) {
        this.auditService = auditService;
    }

    public void auditPolitique(Integer userId, String action, Integer politiqueId, Map<String, Object> meta) {
        auditService.writeAuditLog(userId, action, "politique_publique", String.valueOf(politiqueId), meta);
    }

    public void auditSubmission(
            Integer userId, String action, String entityType, Integer submissionId, Map<String, Object> meta) {
        auditService.writeAuditLog(userId, action, entityType, String.valueOf(submissionId), meta);
    }

    public void auditSubmissionDecision(
            Integer userId, String entityType, Integer submissionId, String decisionStatus, Map<String, Object> meta) {
        String auditAction = DECISION_STATUS_TO_AUDIT_ACTION.getOrDefault(decisionStatus, "update");
        Map<String, Object> payload = new HashMap<>(meta == null ? Map.of() : meta);
        payload.put("decision_status", decisionStatus);
        auditService.writeAuditLog(userId, auditAction, entityType, String.valueOf(submissionId), payload);
    }

    public String submissionActionForSave(
            boolean isCreate, String initialOrPreviousStatus, boolean reopenedAfterRejection) {
        if (isCreate) {
            return "in_review".equals(initialOrPreviousStatus) ? "submitted" : "create";
        }
        if (reopenedAfterRejection) {
            return "submitted";
        }
        return "update";
    }

    public Map<String, Object> submissionAuditMeta(CncppSubmissionView sub, Map<String, Object> extra) {
        Map<String, Object> meta = new HashMap<>();
        if (sub.getStatus() != null) {
            meta.put("status", sub.getStatus());
        }
        if (sub.getPolitiquePubliqueId() != null) {
            meta.put("politique_publique_id", sub.getPolitiquePubliqueId());
        }
        if (sub.getDepartmentId() != null) {
            meta.put("department_id", sub.getDepartmentId());
        }
        if (sub.getDepartment() != null && sub.getDepartment().getName() != null) {
            meta.put("department", sub.getDepartment().getName());
        }
        if (extra != null) {
            meta.putAll(extra);
        }
        Object activityType = meta.get("activity_type");
        if (activityType != null) {
            ActivityType t = ActivityType.fromSlug(String.valueOf(activityType));
            if (t != null) {
                meta.putIfAbsent("activity_label", t.label());
            }
        }
        return meta;
    }
}
