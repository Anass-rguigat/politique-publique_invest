package ma.gov.micepp.ims.cncpp.common;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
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

    public static List<Map<String, Object>> payloadChanges(
            Map<String, Object> previous, Map<String, Object> next) {
        List<Map<String, Object>> out = new ArrayList<>();
        diffNode("", previous, next, out);
        return out;
    }

    private static final Set<String> HISTORY_SKIP_KEYS =
            Set.of("history", "policyMeta", "rejection_parts", "rejection_parts_pending");
    private static final int MAX_HISTORY_CHANGES = 80;
    private static final int MAX_VALUE_LEN = 180;

    @SuppressWarnings("unchecked")
    private static void diffNode(String path, Object oldV, Object newV, List<Map<String, Object>> out) {
        if (out.size() >= MAX_HISTORY_CHANGES) {
            return;
        }
        if (oldV instanceof Map<?, ?> || newV instanceof Map<?, ?>) {
            Map<String, Object> oldM =
                    oldV instanceof Map<?, ?> ? (Map<String, Object>) oldV : Map.of();
            Map<String, Object> newM =
                    newV instanceof Map<?, ?> ? (Map<String, Object>) newV : Map.of();
            LinkedHashSet<Object> keys = new LinkedHashSet<>();
            keys.addAll(newM.keySet());
            keys.addAll(oldM.keySet());
            for (Object keyObj : keys) {
                if (out.size() >= MAX_HISTORY_CHANGES) {
                    return;
                }
                String key = String.valueOf(keyObj);
                if (path.isEmpty() && HISTORY_SKIP_KEYS.contains(key)) {
                    continue;
                }
                String child = path.isEmpty() ? key : path + "." + key;
                diffNode(child, oldM.get(keyObj), newM.get(keyObj), out);
            }
            return;
        }
        if (oldV instanceof List<?> || newV instanceof List<?>) {
            List<?> oldL = oldV instanceof List<?> ? (List<?>) oldV : List.of();
            List<?> newL = newV instanceof List<?> ? (List<?>) newV : List.of();
            int n = Math.max(oldL.size(), newL.size());
            for (int i = 0; i < n && out.size() < MAX_HISTORY_CHANGES; i++) {
                Object a = i < oldL.size() ? oldL.get(i) : null;
                Object b = i < newL.size() ? newL.get(i) : null;
                diffNode(path + "[" + (i + 1) + "]", a, b, out);
            }
            return;
        }
        String before = displayValue(oldV);
        String after = displayValue(newV);
        if (before.equals(after)) {
            return;
        }
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("field", humanField(path));
        row.put("before", before);
        row.put("after", after);
        out.add(row);
    }

    private static String displayValue(Object value) {
        if (value == null) {
            return "—";
        }
        String text = String.valueOf(value).strip();
        if (text.isEmpty()) {
            return "—";
        }
        if (text.length() > MAX_VALUE_LEN) {
            return text.substring(0, MAX_VALUE_LEN) + "…";
        }
        return text;
    }

    private static String humanField(String path) {
        if (path == null || path.isBlank()) {
            return "champ";
        }
        String label = path.startsWith("contenu.") ? path.substring("contenu.".length()) : path;
        if (label.endsWith("Reponse")) {
            return label.substring(0, label.length() - "Reponse".length()) + " — réponse";
        }
        if (label.endsWith("Commentaires")) {
            return label.substring(0, label.length() - "Commentaires".length()) + " — commentaires";
        }
        return label;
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
