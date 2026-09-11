package ma.gov.micepp.ims.user.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class UserResponse {

    Integer id;
    String username;
    String fullName;
    String email;
    String role;
    Integer roleId;
    Integer departmentId;
    String departmentName;
    String departmentAbbr;
    Boolean isActive;
    String createdAt;
    String updatedAt;
}
