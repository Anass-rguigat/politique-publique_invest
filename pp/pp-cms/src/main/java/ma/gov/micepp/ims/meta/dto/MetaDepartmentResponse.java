package ma.gov.micepp.ims.meta.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class MetaDepartmentResponse {

    Integer id;
    String name;
}
