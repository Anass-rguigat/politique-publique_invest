package ma.gov.pp.bff.audit;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.event.EventListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/**
 * Publishes login/logout audit events to Kafka (and HTTP fallback to IMS journal).
 * Never includes tokens. Send is asynchronous so a down broker cannot delay auth.
 */
@Component
public class BffAuditEventPublisher {

    static final String ATTR_SILENT = "OAUTH_SILENT";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;
    private final String sourceSystem;
    private final String sourceService;
    private final String journalIngestUrl;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofMillis(800))
            .build();
    private final ExecutorService auditExecutor = Executors.newSingleThreadExecutor(r -> {
        Thread thread = new Thread(r, "pp-bff-audit");
        thread.setDaemon(true);
        return thread;
    });

    public BffAuditEventPublisher(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper,
            @Value("${app.kafka.topics.audit-events:pfe.audit.events}") String topic,
            @Value("${app.bff.realm:PP-REALM}") String realm,
            @Value("${spring.application.name:pp-bff}") String sourceService,
            @Value("${app.downstream.admin:http://127.0.0.1:8094}") String adminBaseUrl) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.topic = topic;
        this.sourceSystem = realm != null && realm.toUpperCase().contains("INVEST") ? "INVEST" : "PP";
        this.sourceService = sourceService;
        String base = adminBaseUrl.endsWith("/") ? adminBaseUrl.substring(0, adminBaseUrl.length() - 1) : adminBaseUrl;
        this.journalIngestUrl = "PP".equals(sourceSystem) ? base + "/api/internal/audit-events" : null;
    }

    @EventListener
    public void onLogin(AuthenticationSuccessEvent event) {
        if (isSilentLogin()) {
            return;
        }
        publish("login", event.getAuthentication());
    }

    /** Called from the logout filter so journal is written even if LogoutSuccessEvent is skipped. */
    public void publishLogout(Authentication authentication) {
        publish("logout", authentication);
    }

    private void publish(String action, Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            return;
        }
        if (!(auth.getPrincipal() instanceof OidcUser) && !(auth.getPrincipal() instanceof OAuth2User)) {
            return;
        }
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            String correlationId = UUID.randomUUID().toString();
            body.put("sourceSystem", sourceSystem);
            body.put("sourceService", sourceService);
            body.put("action", action);
            body.put("entityType", "auth");
            body.put("eventAt", Instant.now().toString());
            body.put("correlationId", correlationId);
            body.put("legacyId", sourceService + ":" + action + ":" + correlationId);
            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("source_service", sourceService);
            if (auth.getPrincipal() instanceof OidcUser oidc) {
                String username = oidc.getPreferredUsername();
                body.put("username", username);
                body.put("userId", oidc.getSubject());
                body.put("entityId", username != null ? username : "session");
                meta.put("actor_username", username);
                meta.put("actor_full_name", oidc.getFullName() != null ? oidc.getFullName() : oidc.getName());
                meta.put("actor_email", oidc.getEmail());
                meta.put("actor_given_name", oidc.getGivenName());
                meta.put("actor_family_name", oidc.getFamilyName());
                if (oidc.getSubject() != null) {
                    meta.put("keycloak_sub", oidc.getSubject());
                }
            } else if (auth.getPrincipal() instanceof OAuth2User oauth) {
                body.put("username", oauth.getName());
                body.put("userId", oauth.getAttribute("sub"));
                body.put("entityId", oauth.getName() != null ? oauth.getName() : "session");
                meta.put("actor_username", oauth.getName());
            }
            String roles = auth.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.joining(", "));
            if (!roles.isBlank()) {
                meta.put("actor_roles", roles);
            }
            enrichRequest(meta);
            body.put("meta", meta);
            String json = objectMapper.writeValueAsString(body);
            auditExecutor.execute(() -> deliver(action, json));
        } catch (Exception ignored) {
            // Audit must never break auth flows
        }
    }

    private void deliver(String action, String json) {
        boolean kafkaOk = false;
        try {
            kafkaTemplate.send(topic, action, json).get(2, TimeUnit.SECONDS);
            kafkaOk = true;
        } catch (Exception ignored) {
            kafkaOk = false;
        }
        if (!kafkaOk && journalIngestUrl != null) {
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(journalIngestUrl))
                        .timeout(Duration.ofSeconds(2))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(json))
                        .build();
                httpClient.send(request, HttpResponse.BodyHandlers.discarding());
            } catch (Exception ignored) {
                /* last-resort ingest failed — never break auth */
            }
        }
    }

    private static boolean isSilentLogin() {
        var attrs = RequestContextHolder.getRequestAttributes();
        if (!(attrs instanceof ServletRequestAttributes sra)) {
            return false;
        }
        HttpServletRequest req = sra.getRequest();
        if (req == null) {
            return false;
        }
        HttpSession session = req.getSession(false);
        return session != null && "1".equals(session.getAttribute(ATTR_SILENT));
    }

    private static void enrichRequest(Map<String, Object> meta) {
        var attrs = RequestContextHolder.getRequestAttributes();
        if (!(attrs instanceof ServletRequestAttributes sra)) {
            return;
        }
        HttpServletRequest req = sra.getRequest();
        if (req == null) {
            return;
        }
        String forwarded = req.getHeader("X-Forwarded-For");
        meta.put("ip_address", forwarded != null && !forwarded.isBlank()
                ? forwarded.split(",")[0].trim()
                : req.getRemoteAddr());
        meta.put("user_agent", req.getHeader("User-Agent"));
        meta.put("accept_language", req.getHeader("Accept-Language"));
        meta.put("referer_header", req.getHeader("Referer"));
    }

    @PreDestroy
    void shutdown() {
        auditExecutor.shutdownNow();
    }
}
