package ma.gov.micepp.ims.audit.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogRoleSnapshot {

    Integer id;
    String name;
    String description;
}
