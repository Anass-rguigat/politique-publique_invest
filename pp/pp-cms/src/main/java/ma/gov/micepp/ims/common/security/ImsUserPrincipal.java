package ma.gov.micepp.ims.common.security;

import java.util.Collection;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

@Getter
public class ImsUserPrincipal implements UserDetails {

    private final Integer userId;
    private final String username;
    private final boolean active;
    private final Collection<? extends GrantedAuthority> authorities;

    public ImsUserPrincipal(
            Integer userId,
            String username,
            boolean active,
            Collection<? extends GrantedAuthority> authorities) {
        this.userId = userId;
        this.username = username;
        this.active = active;
        this.authorities = authorities;
    }

    @Override
    public String getPassword() {
        return "";
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    public Integer userId() {
        return userId;
    }

    @Override
    public boolean isEnabled() {
        return active;
    }
}
