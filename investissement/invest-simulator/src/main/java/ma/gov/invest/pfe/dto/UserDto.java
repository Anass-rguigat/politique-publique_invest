package ma.gov.invest.pfe.dto;

import java.time.Instant;

import lombok.Builder;
import lombok.Getter;
import ma.gov.invest.pfe.entity.User;

@Getter
@Builder
public class UserDto {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private String role;
    private boolean active;
    private Instant lastLoginAt;

    public static UserDto from(User user) {
        return UserDto.builder()
            .id(user.getId())
            .username(user.getUsername())
            .fullName(user.getFullName())
            .email(user.getEmail())
            .role(user.getRole().name())
            .active(user.isActive())
            .lastLoginAt(user.getLastLoginAt())
            .build();
    }
}
