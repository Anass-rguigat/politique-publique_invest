package ma.gov.micepp.ims.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class UserIdResponse {

    Integer id;

    @JsonProperty("is_active")
    Boolean isActive;
}
