package ma.gov.micepp.ims.auth.security;

import lombok.Getter;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

@Getter
public class AuthenticatedUser extends UsernamePasswordAuthenticationToken {

    private final Integer userId;
    private final String username;
    private final String role;

    public AuthenticatedUser(Integer userId, String username, String role) {
        super(userId, null, List.of(new SimpleGrantedAuthority(role)));
        this.userId = userId;
        this.username = username;
        this.role = role;
    }
}
