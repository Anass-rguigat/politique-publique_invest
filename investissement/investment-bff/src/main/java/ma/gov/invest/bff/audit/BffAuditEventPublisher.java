package ma.gov.invest.bff.audit;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import jakarta.servlet.http.HttpServletRequest;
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

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/**
 * Publishes Invest login/logout audit events to Kafka (never includes tokens).
 * Send is asynchronous so a down broker cannot delay Keycloak login/logout.
 */
@Component
public class BffAuditEventPublisher {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;
    private final ExecutorService auditExecutor = Executors.newSingleThreadExecutor(r -> {
        Thread thread = new Thread(r, "invest-bff-audit");
        thread.setDaemon(true);
        return thread;
    });

    public BffAuditEventPublisher(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper,
            @Value("${app.kafka.topics.audit-events:pfe.audit.events}") String topic) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.topic = topic;
    }

    @EventListener
    public void onLogin(AuthenticationSuccessEvent event) {
        publish("login", event.getAuthentication());
    }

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
            body.put("sourceSystem", "INVEST");
            body.put("sourceService", "investment-bff");
            body.put("action", action);
            body.put("entityType", "auth");
            body.put("eventAt", Instant.now().toString());
            body.put("correlationId", correlationId);
            body.put("legacyId", "investment-bff:" + action + ":" + correlationId);
            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("source_service", "investment-bff");
            if (auth.getPrincipal() instanceof OidcUser oidc) {
                String username = oidc.getPreferredUsername();
                body.put("username", username);
                body.put("userId", oidc.getSubject());
                body.put("entityId", username != null ? username : "session");
                meta.put("actor_username", username);
                meta.put("actor_full_name", oidc.getFullName() != null ? oidc.getFullName() : oidc.getName());
                meta.put("actor_email", oidc.getEmail());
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
            auditExecutor.execute(() -> {
                try {
                    kafkaTemplate.send(topic, action, json).get(2, TimeUnit.SECONDS);
                } catch (Exception ignored) {
                    /* Audit must never break auth flows */
                }
            });
        } catch (Exception ignored) {
            // Audit must never break auth flows
        }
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
