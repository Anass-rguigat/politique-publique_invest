package ma.gov.micepp.ims.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserStatusRequest {

    @NotNull
    @JsonProperty("is_active")
    private Boolean isActive;
}
