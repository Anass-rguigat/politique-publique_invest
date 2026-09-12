package ma.gov.invest.bff.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Session-facing API. Never returns access_token / refresh_token to the browser.
 * Do not use {@code @RegisteredOAuth2AuthorizedClient} here — it triggers OAuth redirects on fetch.
 */
@RestController
@RequestMapping("/api")
public class SessionController {

    private final String realm;

    public SessionController(ma.gov.invest.bff.config.AppProperties appProperties) {
        this.realm = appProperties.getBff().getRealm();
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(
            @AuthenticationPrincipal OidcUser user,
            Authentication authentication,
            HttpSession session) {

        Map<String, Object> body = new LinkedHashMap<>();
        boolean authenticated = user != null
                && authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);
        body.put("authenticated", authenticated);
        body.put("realm", realm);
        if (authenticated) {
            body.put("sub", user.getSubject());
            body.put("username", user.getPreferredUsername());
            body.put("email", user.getEmail());
            body.put("name", user.getFullName());
            body.put("authorities", authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .sorted()
                    .collect(Collectors.toList()));
            body.put("sessionIdPresent", session != null && session.getId() != null);
            body.put("tokenStoredInSession", true);
        }
        return ResponseEntity.ok(body);
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of(
                "headerName", token.getHeaderName(),
                "parameterName", token.getParameterName(),
                "token", token.getToken()
        );
    }

    @GetMapping("/public/health-bff")
    public Map<String, String> publicHealth(HttpServletRequest request) {
        return Map.of(
                "status", "UP",
                "service", "investment-bff",
                "realm", realm
        );
    }
}
