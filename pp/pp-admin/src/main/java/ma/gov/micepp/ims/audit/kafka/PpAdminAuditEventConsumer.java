package ma.gov.micepp.ims.audit.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.audit.service.AuditService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Merges CNCPP / CMS / notification / BFF audit events into the IMS journal (pp-admin).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PpAdminAuditEventConsumer {

    private final AuditService auditService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "${app.kafka.topics.audit-events:pfe.audit.events}")
    @Transactional
    public void onAuditEvent(String payload) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> map = objectMapper.readValue(payload, Map.class);
            String sourceService = str(map.get("sourceService"));
            if ("pp-admin".equalsIgnoreCase(sourceService)) {
                return;
            }
            String sourceSystem = str(map.get("sourceSystem"));
            if (sourceSystem != null && "INVEST".equalsIgnoreCase(sourceSystem)) {
                return;
            }
            auditService.ingestExternalEvent(map);
        } catch (Exception ex) {
            log.warn("Unable to merge remote audit event into journal: {}", ex.getMessage());
        }
    }

    private static String str(Object v) {
        if (v == null) {
            return null;
        }
        String s = String.valueOf(v).trim();
        return s.isEmpty() || "null".equalsIgnoreCase(s) ? null : s;
    }
}
