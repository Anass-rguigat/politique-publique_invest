package ma.gov.micepp.ims.common.security;

import ma.gov.micepp.ims.auth.exception.UnauthorizedException;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.stereotype.Component;

@Component
public class SecurityUtils {

    private final CurrentUserService currentUserService;

    public SecurityUtils(CurrentUserService currentUserService) {
        this.currentUserService = currentUserService;
    }

    public User currentUser() {
        return currentUserService.requireCurrentUser();
    }

    public void assertActiveActor(User user) {
        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new UnauthorizedException("User inactive");
        }
        if (user.getRole() == null) {
            throw new UnauthorizedException("Role missing");
        }
    }
}
