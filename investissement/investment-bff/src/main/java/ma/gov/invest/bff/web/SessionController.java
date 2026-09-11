package ma.gov.invest.bff.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.annotation.RegisteredOAuth2AuthorizedClient;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Session-facing API. Never returns access_token / refresh_token to the browser.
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
            @RegisteredOAuth2AuthorizedClient("keycloak") OAuth2AuthorizedClient client,
            HttpSession session) {

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("authenticated", user != null);
        body.put("realm", realm);
        if (user != null) {
            body.put("sub", user.getSubject());
            body.put("username", user.getPreferredUsername());
            body.put("email", user.getEmail());
            body.put("name", user.getFullName());
            body.put("authorities", authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .sorted()
                    .collect(Collectors.toList()));
        }
        // Token metadata only — never raw tokens
        if (client != null && client.getAccessToken() != null) {
            Instant exp = client.getAccessToken().getExpiresAt();
            body.put("accessTokenExpiresAt", exp != null ? exp.toString() : null);
            body.put("tokenStoredInSession", true);
            body.put("sessionIdPresent", session != null && session.getId() != null);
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
