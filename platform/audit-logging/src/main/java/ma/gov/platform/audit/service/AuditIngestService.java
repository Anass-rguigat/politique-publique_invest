package ma.gov.platform.audit.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.platform.audit.domain.AuditEventEntity;
import ma.gov.platform.audit.domain.AuditEventRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditIngestService {

    private final AuditEventRepository repository;
    private final ObjectMapper objectMapper;

    @Transactional
    public AuditEventEntity ingest(Map<String, Object> payload) {
        String source = str(payload.get("sourceSystem"), str(payload.get("source"), "PLATFORM"));
        String legacyId = str(payload.get("legacyId"), null);
        if (legacyId != null && repository.existsBySourceSystemAndLegacyId(source, legacyId)) {
            return repository.findBySourceSystemAndLegacyId(source, legacyId).orElse(null);
        }

        AuditEventEntity e = new AuditEventEntity();
        e.setSourceSystem(source.toUpperCase());
        e.setLegacyId(legacyId);
        e.setUserId(str(payload.get("userId"), null));
        e.setUsername(str(payload.get("username"), null));
        e.setAction(str(payload.get("action"), "unknown"));
        e.setEntityType(str(payload.get("entityType"), null));
        e.setEntityId(str(payload.get("entityId"), null));
        e.setCorrelationId(str(payload.get("correlationId"), null));
        e.setEventAt(parseInstant(payload.get("eventAt")));
        Object meta = payload.get("meta");
        if (meta != null) {
            try {
                e.setMeta(meta instanceof String s ? s : objectMapper.writeValueAsString(meta));
            } catch (Exception ex) {
                e.setMeta(String.valueOf(meta));
            }
        }
        return repository.save(e);
    }

    @Transactional
    public void ingestJson(String json) {
        try {
            JsonNode node = objectMapper.readTree(json);
            @SuppressWarnings("unchecked")
            Map<String, Object> map = objectMapper.convertValue(node, Map.class);
            ingest(map);
        } catch (Exception ex) {
            log.warn("Failed to ingest audit JSON: {}", ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public Page<Map<String, Object>> search(String source, String action, String entityType, int page, int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        return repository.search(
                blankToNull(source),
                blankToNull(action),
                blankToNull(entityType),
                PageRequest.of(safePage, safeSize)
            ).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("total", repository.count());
        out.put("pp", repository.search("PP", null, null, PageRequest.of(0, 1)).getTotalElements());
        out.put("invest", repository.search("INVEST", null, null, PageRequest.of(0, 1)).getTotalElements());
        out.put("platform", repository.search("PLATFORM", null, null, PageRequest.of(0, 1)).getTotalElements());
        return out;
    }

    private Map<String, Object> toDto(AuditEventEntity e) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", e.getId());
        m.put("sourceSystem", e.getSourceSystem());
        m.put("legacyId", e.getLegacyId());
        m.put("userId", e.getUserId());
        m.put("username", e.getUsername());
        m.put("action", e.getAction());
        m.put("entityType", e.getEntityType());
        m.put("entityId", e.getEntityId());
        m.put("eventAt", e.getEventAt() != null ? e.getEventAt().toString() : null);
        m.put("meta", e.getMeta());
        m.put("correlationId", e.getCorrelationId());
        return m;
    }

    private static String str(Object v, String def) {
        if (v == null) return def;
        String s = String.valueOf(v).trim();
        return s.isEmpty() || "null".equalsIgnoreCase(s) ? def : s;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static Instant parseInstant(Object v) {
        if (v == null) return Instant.now();
        try {
            if (v instanceof Number n) {
                long epoch = n.longValue();
                if (epoch > 1_000_000_000_000L) return Instant.ofEpochMilli(epoch);
                return Instant.ofEpochSecond(epoch);
            }
            return Instant.parse(String.valueOf(v));
        } catch (Exception ex) {
            return Instant.now();
        }
    }
}
