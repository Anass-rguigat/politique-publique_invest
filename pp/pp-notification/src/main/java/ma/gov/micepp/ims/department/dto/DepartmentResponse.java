package ma.gov.micepp.ims.department.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class DepartmentResponse {

    Integer id;
    String name;
    String abbr;
    Boolean isArchived;
    String archivedAt;
    String createdAt;
}
