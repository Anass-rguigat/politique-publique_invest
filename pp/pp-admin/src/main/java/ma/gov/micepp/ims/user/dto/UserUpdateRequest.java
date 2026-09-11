package ma.gov.micepp.ims.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserUpdateRequest {

    @Size(min = 3, max = 80)
    private String username;

    @JsonProperty("full_name")
    @Size(max = 120)
    private String fullName;

    @Email
    private String email;

    @JsonProperty("role_id")
    private Integer roleId;

    @JsonProperty("department_id")
    private Integer departmentId;
}
