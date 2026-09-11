package ma.gov.micepp.ims.audit.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PreDestroy;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Publishes domain audit events to the platform journal topic (never tokens/passwords).
 * Send is asynchronous so a down Kafka broker cannot delay métier APIs.
 */
@Component
public class PlatformAuditPublisher {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;
    private final String sourceService;
    private final ExecutorService auditExecutor = Executors.newSingleThreadExecutor(r -> {
        Thread thread = new Thread(r, "pp-audit-kafka");
        thread.setDaemon(true);
        return thread;
    });

    public PlatformAuditPublisher(
            ObjectProvider<KafkaTemplate<String, String>> kafkaTemplate,
            ObjectMapper objectMapper,
            @Value("${app.kafka.topics.audit-events:pfe.audit.events}") String topic,
            @Value("${spring.application.name:pp}") String sourceService) {
        this.kafkaTemplate = kafkaTemplate.getIfAvailable();
        this.objectMapper = objectMapper;
        this.topic = topic;
        this.sourceService = sourceService;
    }

    public void publish(
            Integer localId,
            Integer userId,
            String username,
            String action,
            String entityType,
            String entityId,
            Map<String, Object> meta) {
        if (kafkaTemplate == null) {
            return;
        }
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("sourceSystem", "PP");
            body.put("sourceService", sourceService);
            body.put("legacyId", sourceService + ":" + (localId != null ? localId : UUID.randomUUID()));
            body.put("userId", userId != null ? String.valueOf(userId) : null);
            body.put("username", username);
            body.put("action", action);
            body.put("entityType", entityType);
            body.put("entityId", entityId);
            body.put("eventAt", Instant.now().toString());
            body.put("correlationId", UUID.randomUUID().toString());
            if (meta != null && !meta.isEmpty()) {
                body.put("meta", meta);
            }
            String json = objectMapper.writeValueAsString(body);
            String key = action != null ? action : "audit";
            auditExecutor.execute(() -> {
                try {
                    kafkaTemplate.send(topic, key, json);
                } catch (Exception ignored) {
                    /* Audit must never break métier flows */
                }
            });
        } catch (Exception ignored) {
            // Audit must never break métier flows
        }
    }

    @PreDestroy
    void shutdown() {
        auditExecutor.shutdownNow();
    }
}
