package ma.gov.micepp.ims.audit.service;

import java.util.Map;

public interface AuditService {

    void writeAuditLog(Integer userId, String action, String entityType, String entityId, Map<String, Object> meta);

    void auditLoginFailed(Integer userId, String username, Map<String, Object> meta);
}
