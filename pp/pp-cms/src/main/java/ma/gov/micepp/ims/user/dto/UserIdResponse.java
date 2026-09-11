package ma.gov.micepp.ims.user.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class UserIdResponse {

    Integer id;
    Boolean isActive;
}
