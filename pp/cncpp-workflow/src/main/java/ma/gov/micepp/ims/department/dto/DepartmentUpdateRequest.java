package ma.gov.micepp.ims.department.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DepartmentUpdateRequest {

    @Size(min = 2, max = 512)
    private String name;

    @Size(min = 2, max = 16)
    private String abbr;

    private Boolean isArchived;
}
