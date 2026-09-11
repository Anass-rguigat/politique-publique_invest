package ma.gov.invest.pfe.dto;

import lombok.Builder;
import lombok.Getter;
import ma.gov.invest.pfe.entity.User;

@Getter
@Builder
public class UserResponse {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private boolean isActive;
    private String role;

    public static UserResponse from(User user) {
        return UserResponse.builder()
            .id(user.getId())
            .username(user.getUsername())
            .fullName(user.getFullName())
            .email(user.getEmail())
            .isActive(user.isActive())
            .role(user.getRole().name())
            .build();
    }
}
