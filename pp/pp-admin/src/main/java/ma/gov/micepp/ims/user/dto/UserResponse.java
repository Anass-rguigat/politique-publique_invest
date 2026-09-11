package ma.gov.micepp.ims.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class UserResponse {

    Integer id;
    String username;

    @JsonProperty("full_name")
    String fullName;

    String email;
    String role;

    @JsonProperty("role_id")
    Integer roleId;

    @JsonProperty("department_id")
    Integer departmentId;

    @JsonProperty("department_name")
    String departmentName;

    @JsonProperty("department_abbr")
    String departmentAbbr;

    @JsonProperty("is_active")
    Boolean isActive;

    @JsonProperty("created_at")
    String createdAt;

    @JsonProperty("updated_at")
    String updatedAt;
}
