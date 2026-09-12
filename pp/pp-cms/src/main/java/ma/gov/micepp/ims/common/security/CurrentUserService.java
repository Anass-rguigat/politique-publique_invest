package ma.gov.micepp.ims.common.security;

import java.util.Optional;
import ma.gov.micepp.ims.auth.exception.UnauthorizedException;
import ma.gov.micepp.ims.auth.security.AuthenticatedUser;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final UserRepository userRepository;

    public CurrentUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User requireCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() == null) {
            throw new UnauthorizedException("Authentification requise.");
        }
        Object principal = auth.getPrincipal();
        if (principal instanceof AuthenticatedUser authUser) {
            return userRepository.findById(authUser.getUserId())
                    .filter(user -> Boolean.TRUE.equals(user.getActive()))
                    .orElseThrow(() -> new UnauthorizedException("Utilisateur introuvable ou inactif."));
        }
        if (principal instanceof ImsUserPrincipal ims) {
            return userRepository.findById(ims.getUserId())
                    .filter(user -> Boolean.TRUE.equals(user.getActive()))
                    .orElseThrow(() -> new UnauthorizedException("Utilisateur introuvable ou inactif."));
        }
        if (principal instanceof Jwt jwt) {
            return resolveFromJwt(jwt);
        }
        if (principal instanceof Integer id) {
            return userRepository.findById(id)
                    .filter(user -> Boolean.TRUE.equals(user.getActive()))
                    .orElseThrow(() -> new UnauthorizedException("Utilisateur introuvable ou inactif."));
        }
        throw new UnauthorizedException("Session invalide.");
    }

    private User resolveFromJwt(Jwt jwt) {
        String username = jwt.getClaimAsString("preferred_username");
        if (username == null || username.isBlank()) {
            username = jwt.getClaimAsString("preferredUsername");
        }
        String email = jwt.getClaimAsString("email");

        Optional<User> found = Optional.empty();
        if (username != null && !username.isBlank()) {
            found = userRepository.findByUsernameIgnoreCase(username.trim());
        }
        if (found.isEmpty() && email != null && !email.isBlank()) {
            found = userRepository.findByEmailIgnoreCase(email.trim());
        }
        // Last resort: some tokens only expose sub as a local username
        if (found.isEmpty()) {
            String sub = jwt.getSubject();
            if (sub != null && !sub.isBlank() && !sub.contains("-")) {
                found = userRepository.findByUsernameIgnoreCase(sub.trim());
            }
        }

        String key = username != null && !username.isBlank()
                ? username
                : (email != null && !email.isBlank() ? email : jwt.getSubject());
        return found
                .filter(user -> Boolean.TRUE.equals(user.getActive()))
                .orElseThrow(() -> new UnauthorizedException(
                        "Profil local introuvable pour " + key
                                + ". Vérifiez que l'utilisateur existe dans pp_admin_db.users."));
    }
}
