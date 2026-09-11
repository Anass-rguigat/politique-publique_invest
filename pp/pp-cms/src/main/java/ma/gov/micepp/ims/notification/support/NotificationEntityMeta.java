package ma.gov.micepp.ims.notification.support;

import java.util.Map;
import java.util.Optional;

public final class NotificationEntityMeta {

    private record Meta(String phase, String segment, String prefix, String label) {
    }

    private static final Map<String, Meta> ENTITY_META = Map.ofEntries(
            Map.entry("phase1:interdependances", new Meta("phase1", "interdependances", "INT", "Interdépendances")),
            Map.entry("phase1:parties-prenantes", new Meta("phase1", "parties-prenantes", "PP", "Parties prenantes")),
            Map.entry("phase1:risques", new Meta("phase1", "risques", "RSK", "Risques")),
            Map.entry("phase1:validation-cadrage", new Meta("phase1", "validation", "VCD", "Validation cadrage")),
            Map.entry(
                    "phase1:problematiques",
                    new Meta("phase1", "problematiques-et-objectifs", "OBJ", "Problématiques")),
            Map.entry("phase2:evaluation-note", new Meta("phase2", "evaluation-note", "EVN", "Évaluation ex ante")),
            Map.entry(
                    "phase2:formalisation-ex-ante",
                    new Meta("phase2", "formalisation-ex-ante", "FRM", "Formalisation")),
            Map.entry("phase3:checklist-adoption", new Meta("phase3", "checklist-adoption", "CHK", "Checklist adoption")),
            Map.entry("obs:indicateur", new Meta("obs", "indicateur", "IND", "Indicateur politique")));

    private NotificationEntityMeta() {
    }

    public static String publicIdFor(String entityType, Integer entityId) {
        return Optional.ofNullable(ENTITY_META.get(entityType))
                .map(meta -> meta.prefix() + "-" + entityId)
                .orElse(String.valueOf(entityId));
    }

    public static String notificationLinkPath(String entityType, Integer entityId) {
        Meta meta = ENTITY_META.get(entityType);
        if (meta == null) {
            return null;
        }
        if ("obs:indicateur".equals(entityType)) {
            return "/ims/observatoire/politiques/" + entityId;
        }
        return "/ims/cncpp/" + meta.phase() + "/" + meta.segment() + "/" + meta.prefix() + "-" + entityId;
    }

    public static String notificationObjectLabelFr(String entityType, Integer entityId) {
        Meta meta = ENTITY_META.get(entityType);
        String label = meta == null ? "Saisie" : meta.label();
        return label + " — " + publicIdFor(entityType, entityId);
    }
}
