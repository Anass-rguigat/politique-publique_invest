package ma.gov.micepp.ims.politique.support;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;

public final class PolitiqueHistorySupport {

    public static final String META_KEY = "_politiqueHistory";

    private static final DateTimeFormatter HISTORY_TS =
            DateTimeFormatter.ofPattern("dd/MM/yyyy, HH:mm").withZone(ZoneOffset.UTC);

    private PolitiqueHistorySupport() {}

    public static void append(
            PolitiquePublique pol, String action, User user, String summary, List<Map<String, Object>> changes) {
        Map<String, Object> meta = pol.getPolicyMeta() == null ? new LinkedHashMap<>() : new LinkedHashMap<>(pol.getPolicyMeta());
        List<Map<String, Object>> hist = copyHistory(meta.get(META_KEY));
        hist.add(entry(action, user, summary, changes, Instant.now()));
        meta.put(META_KEY, hist);
        pol.setPolicyMeta(meta);
    }

    public static List<Map<String, Object>> copyHistory(Object raw) {
        List<Map<String, Object>> hist = new ArrayList<>();
        if (raw instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?> map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> row = (Map<String, Object>) map;
                    hist.add(new LinkedHashMap<>(row));
                }
            }
        }
        return hist;
    }

    public static Map<String, Object> entry(
            String action, User user, String summary, List<Map<String, Object>> changes, Instant at) {
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("id", "H-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10));
        entry.put("action", action);
        entry.put("actor", displayName(user));
        entry.put(
                "actorDept",
                user != null && user.getDepartment() != null ? user.getDepartment().getName() : "—");
        entry.put("timestamp", HISTORY_TS.format(at == null ? Instant.now() : at));
        entry.put("summary", summary);
        if (changes != null && !changes.isEmpty()) {
            entry.put("changes", changes);
        }
        return entry;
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

    public static String uiAction(String auditAction) {
        if (auditAction == null) {
            return "updated";
        }
        return switch (auditAction) {
            case "create" -> "created";
            case "update" -> "updated";
            case "archive", "delete" -> "deleted";
            case "restore" -> "restored";
            default -> auditAction;
        };
    }

    public static String summaryFor(String uiAction, String title) {
        String t = title == null || title.isBlank() ? "" : " « " + title + " »";
        return switch (uiAction) {
            case "created" -> "Politique publique créée" + t + ".";
            case "updated" -> "Politique publique modifiée" + t + ".";
            case "deleted" -> "Politique publique archivée" + t + ".";
            case "restored" -> "Politique publique restaurée" + t + ".";
            default -> "Mise à jour" + t + ".";
        };
    }
}
