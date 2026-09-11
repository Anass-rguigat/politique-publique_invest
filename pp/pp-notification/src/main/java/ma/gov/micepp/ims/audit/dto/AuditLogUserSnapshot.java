package ma.gov.micepp.ims.audit.dto;

import java.util.Map;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogUserSnapshot {

    Integer id;
    String username;
    String fullName;
    String email;
    Boolean isActive;
    AuditLogRoleSnapshot role;
    AuditLogDepartmentSnapshot department;
    String createdAt;
    String updatedAt;
}
