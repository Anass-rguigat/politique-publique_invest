package ma.gov.micepp.ims.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserCreateRequest {

    @NotBlank
    @Size(min = 3, max = 80)
    private String username;

    @JsonProperty("full_name")
    @Size(max = 120)
    private String fullName;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 12, max = 128)
    private String password;

    @NotNull
    @JsonProperty("role_id")
    private Integer roleId;

    @NotNull
    @JsonProperty("department_id")
    private Integer departmentId;
}
