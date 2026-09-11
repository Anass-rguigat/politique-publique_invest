package ma.gov.micepp.ims.audit.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogUserSnapshot {

    Integer id;
    String username;

    @JsonProperty("full_name")
    String fullName;

    String email;

    @JsonProperty("is_active")
    Boolean isActive;

    AuditLogRoleSnapshot role;
    AuditLogDepartmentSnapshot department;

    @JsonProperty("created_at")
    String createdAt;

    @JsonProperty("updated_at")
    String updatedAt;
}
