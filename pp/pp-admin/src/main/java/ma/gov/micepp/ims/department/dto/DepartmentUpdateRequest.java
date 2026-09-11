package ma.gov.micepp.ims.department.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DepartmentUpdateRequest {

    @Size(min = 2, max = 512)
    private String name;

    @Size(min = 2, max = 16)
    private String abbr;

    @JsonProperty("is_archived")
    private Boolean isArchived;
}
