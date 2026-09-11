package ma.gov.micepp.ims.cncpp.common;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.politique.support.PolitiqueMetaSupport;

public final class SubmissionSerializationHelper {

    private static final DateTimeFormatter HISTORY_TS =
            DateTimeFormatter.ofPattern("dd/MM/yyyy, HH:mm").withZone(ZoneOffset.UTC);

    private SubmissionSerializationHelper() {}

    public static Map<String, Object> payloadForResponse(CncppSubmissionView sub) {
        Map<String, Object> payload = sub.getPayload() == null ? Map.of() : new LinkedHashMap<>(sub.getPayload());
        payload.remove("policyMeta");
        return payload;
    }

    public static Map<String, Object> politiqueSnapshot(Integer pid, PolitiquePublique pol) {
        if (pid == null) {
            return null;
        }
        if (pol == null) {
            return null;
        }
        Map<String, Object> pmRaw = pol.getPolicyMeta() == null ? Map.of() : pol.getPolicyMeta();
        Map<String, Object> pm = PolitiqueMetaSupport.publicPolicyMeta(pmRaw);
        String title = PolitiqueMetaSupport.resolvedIntitule(pmRaw);
        if (title.isBlank()) {
            title = pol.getReferentielTitle() != null ? pol.getReferentielTitle().strip() : "—";
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", pol.getId());
        out.put("title", title.isBlank() ? "—" : title);
        out.put("policyMeta", pm);
        out.put("isArchived", pol.getDeletedAt() != null);
        return out;
    }

    public static Map<String, Object> listItem(ActivityType type, CncppSubmissionView sub, String title) {
        User u = sub.getUser();
        Department d = sub.getDepartment();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", sub.getId());
        out.put("publicId", type.publicId(sub.getId()));
        out.put("activity_type", type.slug());
        out.put("author", displayName(u));
        out.put("department", d != null ? d.getName() : "—");
        out.put("status", sub.getStatus());
        out.put("title", title != null ? title : "—");
        out.put("created_at", ts(sub.getCreatedAt()));
        out.put("updated_at", ts(sub.getUpdatedAt()));
        out.put("deleted_at", ts(sub.getDeletedAt()));
        return out;
    }

    public static Map<String, Object> detail(
            ActivityType type, CncppSubmissionView sub, String title, Map<String, Object> workflowFields) {
        Map<String, Object> out = new LinkedHashMap<>(listItem(type, sub, title));
        out.put("payload", payloadForResponse(sub));
        out.put("politique_publique_id", sub.getPolitiquePubliqueId());
        out.put("politique", politiqueSnapshot(sub.getPolitiquePubliqueId(), sub.getRefPolitiquePublique()));
        out.put("is_archived", sub.getDeletedAt() != null);
        if (workflowFields != null) {
            out.putAll(workflowFields);
        }
        return out;
    }

    public static void appendHistory(
            Map<String, Object> payload, String action, User user, String summary, List<Map<String, Object>> changes) {
        List<Map<String, Object>> hist = new ArrayList<>();
        Object existing = payload.get("history");
        if (existing instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?> map) {
                    hist.add(new LinkedHashMap<>((Map<String, Object>) map));
                }
            }
        }
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("id", "H-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10));
        entry.put("action", action);
        entry.put("actor", displayName(user));
        entry.put("actorDept", user.getDepartment() != null ? user.getDepartment().getName() : "—");
        entry.put("timestamp", HISTORY_TS.format(Instant.now()));
        entry.put("summary", summary);
        if (changes != null && !changes.isEmpty()) {
            entry.put("changes", changes);
        }
        hist.add(entry);
        payload.put("history", hist);
    }

    public static Map<String, Object> itemsWrapper(List<Map<String, Object>> items) {
        return Map.of("items", items);
    }

    public static String displayName(User u) {
        if (u == null) {
            return "—";
        }
        if (u.getFullName() != null && !u.getFullName().isBlank()) {
            return u.getFullName();
        }
        return u.getUsername() != null ? u.getUsername() : "—";
    }

    private static String ts(Instant instant) {
        return instant != null ? instant.toString() : null;
    }
}
