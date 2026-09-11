package ma.gov.micepp.ims.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserDto {

    private Integer id;
    private String username;

    @JsonProperty("full_name")
    private String fullName;

    private String email;

    @JsonProperty("is_active")
    private boolean active;

    private String role;

    @JsonProperty("department_id")
    private Integer departmentId;

    @JsonProperty("department_name")
    private String departmentName;

    @JsonProperty("department_abbr")
    private String departmentAbbr;
}
