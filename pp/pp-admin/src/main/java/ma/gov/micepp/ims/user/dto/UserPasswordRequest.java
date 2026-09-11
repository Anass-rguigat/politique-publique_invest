package ma.gov.micepp.ims.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserPasswordRequest {

    @NotBlank
    @Size(min = 12, max = 128)
    private String password;

    /** When true (default), Keycloak forces UPDATE_PASSWORD on next login. */
    @JsonProperty("temporary")
    private Boolean temporary = Boolean.TRUE;
}
