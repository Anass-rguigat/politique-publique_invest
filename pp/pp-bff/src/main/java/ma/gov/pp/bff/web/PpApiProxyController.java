package ma.gov.pp.bff.web;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.OAuth2AuthorizeRequest;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientManager;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.util.Collections;
import java.util.Enumeration;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Routes PP API calls to admin / cncpp / cms / notification resource servers.
 * Relays Keycloak access token from Redis session when present — never to browser.
 */
@RestController
public class PpApiProxyController {

    private static final Logger log = LoggerFactory.getLogger(PpApiProxyController.class);

    private static final Set<String> HOP_BY_HOP = Set.of(
            "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
            "te", "trailers", "transfer-encoding", "upgrade", "host", "content-length"
    );

    private final RestClient restClient = RestClient.create();
    private final OAuth2AuthorizedClientManager authorizedClientManager;
    private final String adminBase;
    private final String cncppBase;
    private final String cmsBase;
    private final String notificationBase;

    public PpApiProxyController(
            OAuth2AuthorizedClientManager authorizedClientManager,
            @Value("${app.downstream.admin:http://127.0.0.1:8094}") String adminBase,
            @Value("${app.downstream.cncpp:http://127.0.0.1:8095}") String cncppBase,
            @Value("${app.downstream.cms:http://127.0.0.1:8096}") String cmsBase,
            @Value("${app.downstream.notification:http://127.0.0.1:8097}") String notificationBase) {
        this.authorizedClientManager = authorizedClientManager;
        this.adminBase = adminBase;
        this.cncppBase = cncppBase;
        this.cmsBase = cmsBase;
        this.notificationBase = notificationBase;
    }

    @RequestMapping({
            "/api/users/**",
            "/api/roles/**",
            "/api/departments/**",
            "/api/admin/**",
            "/api/meta/**",
            "/api/logs/**",
            "/api/phase1/**",
            "/api/phase2/**",
            "/api/phase3/**",
            "/api/obs/**",
            "/api/notifications/**",
            "/api/health"
    })
    public ResponseEntity<byte[]> proxy(HttpServletRequest request) throws IOException {
        String path = request.getRequestURI();
        String query = request.getQueryString();
        String base = resolveBase(path);
        String target = base + path + (query != null ? "?" + query : "");
        HttpMethod method = HttpMethod.valueOf(request.getMethod());
        byte[] payload = StreamUtils.copyToByteArray(request.getInputStream());
        String contentType = request.getContentType();
        if (contentType != null
                && contentType.toLowerCase(Locale.ROOT).startsWith("multipart/")
                && payload.length == 0) {
            log.warn(
                    "Multipart proxy body empty for {} {} — enable spring.servlet.multipart.enabled=false on BFF",
                    method,
                    path);
        }

        String token = currentAccessToken();
        ResponseEntity<byte[]> first = forward(request, method, target, payload, token);
        if (first.getStatusCode().value() == 401) {
            String retried = currentAccessToken();
            if (retried != null && !retried.equals(token)) {
                return forward(request, method, target, payload, retried);
            }
        }
        return first;
    }

    private ResponseEntity<byte[]> forward(
            HttpServletRequest request,
            HttpMethod method,
            String target,
            byte[] payload,
            String bearer) {
        RestClient.RequestBodySpec spec = restClient.method(method).uri(URI.create(target));
        spec.headers(headers -> {
            copyHeaders(request, headers);
            if (bearer != null && !bearer.isBlank()) {
                headers.setBearerAuth(bearer);
            }
        });
        if (payload.length > 0 || method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.PATCH) {
            spec.body(payload);
        }
        return spec.exchange((req, res) -> {
            byte[] bytes;
            try (InputStream in = res.getBody()) {
                bytes = in != null ? in.readAllBytes() : new byte[0];
            }
            HttpHeaders out = new HttpHeaders();
            res.getHeaders().forEach((k, v) -> {
                if (!HOP_BY_HOP.contains(k.toLowerCase(Locale.ROOT))) {
                    out.put(k, v);
                }
            });
            return ResponseEntity.status(res.getStatusCode()).headers(out).body(bytes);
        });
    }

    private String currentAccessToken() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!(auth instanceof OAuth2AuthenticationToken oauth)) {
            return null;
        }
        try {
            OAuth2AuthorizeRequest authorizeRequest = OAuth2AuthorizeRequest
                    .withClientRegistrationId(oauth.getAuthorizedClientRegistrationId())
                    .principal(oauth)
                    .build();
            OAuth2AuthorizedClient client = authorizedClientManager.authorize(authorizeRequest);
            if (client != null && client.getAccessToken() != null) {
                return client.getAccessToken().getTokenValue();
            }
        } catch (Exception ex) {
            log.debug("Unable to authorize OAuth2 client for proxy: {}", ex.toString());
        }
        return null;
    }

    private void copyHeaders(HttpServletRequest request, HttpHeaders headers) {
        Enumeration<String> names = request.getHeaderNames();
        if (names == null) {
            return;
        }
        while (names.hasMoreElements()) {
            String name = names.nextElement();
            if (HOP_BY_HOP.contains(name.toLowerCase(Locale.ROOT))
                    || HttpHeaders.COOKIE.equalsIgnoreCase(name)
                    || HttpHeaders.AUTHORIZATION.equalsIgnoreCase(name)) {
                continue;
            }
            List<String> values = Collections.list(request.getHeaders(name));
            headers.put(name, values);
        }
    }

    String resolveBase(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.startsWith("/api/obs/")) {
            return cmsBase;
        }
        if (p.startsWith("/api/phase1") || p.startsWith("/api/phase2") || p.startsWith("/api/phase3")
                || p.startsWith("/api/politiques")) {
            return cncppBase;
        }
        if (p.startsWith("/api/notifications")) {
            return notificationBase;
        }
        if (p.startsWith("/api/users") || p.startsWith("/api/roles") || p.startsWith("/api/departments")
                || p.startsWith("/api/admin") || p.startsWith("/api/meta") || p.startsWith("/api/logs")) {
            return adminBase;
        }
        if (p.equals("/api/health") || p.startsWith("/api/health/")) {
            return adminBase;
        }
        return adminBase;
    }
}
