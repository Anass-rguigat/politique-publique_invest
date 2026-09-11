package ma.gov.micepp.ims.audit.service;

import java.util.List;
import ma.gov.micepp.ims.audit.dto.AuditLogFiltersResponse;
import ma.gov.micepp.ims.audit.dto.AuditLogResponse;

public interface AuditLogService {

    List<AuditLogResponse> listLogs(String q, String entityType, String action, Integer userId, Integer limit);

    AuditLogFiltersResponse logFilters();

    AuditLogResponse getLog(Integer logId);
}
