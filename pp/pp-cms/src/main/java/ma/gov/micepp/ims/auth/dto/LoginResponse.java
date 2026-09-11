package ma.gov.micepp.ims.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

import java.util.Map;

@Getter
@Builder
public class LoginResponse {

    @JsonProperty("access_token")
    private String accessToken;

    private UserDto user;

    @JsonProperty("connection_audit")
    private Map<String, Object> connectionAudit;
}
