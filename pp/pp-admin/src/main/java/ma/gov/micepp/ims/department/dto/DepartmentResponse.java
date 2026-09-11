package ma.gov.micepp.ims.department.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class DepartmentResponse {

    Integer id;
    String name;
    String abbr;

    @JsonProperty("is_archived")
    Boolean isArchived;

    @JsonProperty("archived_at")
    String archivedAt;

    @JsonProperty("created_at")
    String createdAt;
}
