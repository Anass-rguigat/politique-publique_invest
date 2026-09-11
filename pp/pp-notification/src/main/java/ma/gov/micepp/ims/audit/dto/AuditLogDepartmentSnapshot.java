package ma.gov.micepp.ims.audit.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogDepartmentSnapshot {

    Integer id;
    String name;
}
