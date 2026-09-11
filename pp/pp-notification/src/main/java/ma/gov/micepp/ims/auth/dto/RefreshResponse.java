package ma.gov.micepp.ims.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class RefreshResponse {

    @JsonProperty("access_token")
    private String accessToken;
}
