package ma.gov.pp.bff.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.client.OAuth2AuthorizeRequest;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientManager;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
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
    private final OAuth2AuthorizedClientManager authorizedClientManager;

    public SessionController(
            ma.gov.pp.bff.config.AppProperties appProperties,
            OAuth2AuthorizedClientManager authorizedClientManager) {
        this.realm = appProperties.getBff().getRealm();
        this.authorizedClientManager = authorizedClientManager;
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

    private OAuth2AuthorizedClient resolveClient(Authentication authentication) {
        if (!(authentication instanceof OAuth2AuthenticationToken)) {
            return null;
        }
        try {
            OAuth2AuthorizeRequest request = OAuth2AuthorizeRequest
                    .withClientRegistrationId("keycloak")
                    .principal(authentication)
                    .build();
            return authorizedClientManager.authorize(request);
        } catch (Exception ignored) {
            return null;
        }
    }

    @GetMapping("/auth/keepalive")
    public ResponseEntity<Map<String, Object>> keepalive(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return ResponseEntity.status(401).body(Map.of("ok", false, "authenticated", false));
        }
        OAuth2AuthorizedClient client = resolveClient(authentication);
        if (client == null || client.getAccessToken() == null) {
            return ResponseEntity.status(401).body(Map.of("ok", false, "authenticated", true, "token", false));
        }
        Instant exp = client.getAccessToken().getExpiresAt();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("ok", true);
        body.put("authenticated", true);
        body.put("accessTokenExpiresAt", exp != null ? exp.toString() : null);
        return ResponseEntity.ok(body);
    }

    @GetMapping("/auth/socket-token")
    public ResponseEntity<Map<String, Object>> socketToken(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return ResponseEntity.status(401).body(Map.of("error", "unauthorized"));
        }
        OAuth2AuthorizedClient client = resolveClient(authentication);
        if (client == null || client.getAccessToken() == null) {
            return ResponseEntity.status(401).body(Map.of("error", "no_token"));
        }
        return ResponseEntity.ok(Map.of("token", client.getAccessToken().getTokenValue()));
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
                "service", "pp-bff",
                "realm", realm
        );
    }
}
