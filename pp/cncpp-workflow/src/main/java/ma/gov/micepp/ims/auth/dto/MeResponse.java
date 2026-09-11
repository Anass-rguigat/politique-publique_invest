package ma.gov.micepp.ims.auth.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MeResponse {

    private UserDto user;
}
