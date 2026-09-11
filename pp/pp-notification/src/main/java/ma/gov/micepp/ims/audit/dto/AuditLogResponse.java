package ma.gov.micepp.ims.audit.dto;

import java.util.Map;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogResponse {

    Integer id;
    Integer userId;
    AuditLogUserSnapshot user;
    String action;
    String entityType;
    String entityId;
    String timestamp;
    Map<String, Object> meta;
}
