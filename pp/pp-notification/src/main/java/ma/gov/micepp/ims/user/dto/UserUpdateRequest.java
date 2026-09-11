package ma.gov.micepp.ims.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserUpdateRequest {

    @Size(min = 3, max = 80)
    private String username;

    @Size(max = 120)
    private String fullName;

    @Email
    private String email;

    private Integer roleId;

    private Integer departmentId;
}
