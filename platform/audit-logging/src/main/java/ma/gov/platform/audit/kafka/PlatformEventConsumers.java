package ma.gov.platform.audit.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.platform.audit.service.AuditIngestService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class PlatformEventConsumers {

    private final AuditIngestService ingestService;

    @KafkaListener(topics = "${app.kafka.topics.audit-events}")
    public void onAuditEvent(String payload) {
        log.debug("audit event received");
        ingestService.ingestJson(payload);
    }

    @KafkaListener(topics = "${app.kafka.topics.policy-published}")
    public void onPolicyPublished(String payload) {
        Map<String, Object> wrap = new HashMap<>();
        wrap.put("sourceSystem", "PP");
        wrap.put("action", "policy_published");
        wrap.put("entityType", "politique_publique");
        wrap.put("meta", payload);
        wrap.put("eventAt", java.time.Instant.now().toString());
        try {
            var node = new com.fasterxml.jackson.databind.ObjectMapper().readTree(payload);
            if (node.has("entityId")) wrap.put("entityId", node.get("entityId").asText());
            if (node.has("politiqueId")) wrap.put("entityId", node.get("politiqueId").asText());
            if (node.has("username")) wrap.put("username", node.get("username").asText());
            if (node.has("correlationId")) wrap.put("correlationId", node.get("correlationId").asText());
        } catch (Exception ignored) {
            wrap.put("entityId", "unknown");
        }
        ingestService.ingest(wrap);
    }

    @KafkaListener(topics = "${app.kafka.topics.notification-events}")
    public void onNotification(String payload) {
        Map<String, Object> wrap = new HashMap<>();
        wrap.put("sourceSystem", "PP");
        wrap.put("action", "notification_event");
        wrap.put("entityType", "notification");
        wrap.put("meta", payload);
        wrap.put("eventAt", java.time.Instant.now().toString());
        ingestService.ingest(wrap);
    }

    @KafkaListener(topics = "${app.kafka.topics.user-provisioned}")
    public void onUserProvisioned(String payload) {
        Map<String, Object> wrap = new HashMap<>();
        wrap.put("sourceSystem", "PLATFORM");
        wrap.put("action", "user_provisioned");
        wrap.put("entityType", "user");
        wrap.put("meta", payload);
        wrap.put("eventAt", java.time.Instant.now().toString());
        try {
            var node = new com.fasterxml.jackson.databind.ObjectMapper().readTree(payload);
            if (node.has("username")) {
                wrap.put("username", node.get("username").asText());
                wrap.put("entityId", node.get("username").asText());
            }
        } catch (Exception ignored) {
            wrap.put("entityId", "unknown");
        }
        ingestService.ingest(wrap);
    }
}
