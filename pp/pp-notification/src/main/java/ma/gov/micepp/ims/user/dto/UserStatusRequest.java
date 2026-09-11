package ma.gov.micepp.ims.user.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserStatusRequest {

    @NotNull
    private Boolean isActive;
}
