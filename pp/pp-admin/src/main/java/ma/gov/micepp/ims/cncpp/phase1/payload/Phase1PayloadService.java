package ma.gov.micepp.ims.cncpp.phase1.payload;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import ma.gov.micepp.ims.common.exception.UnprocessableEntityException;
import org.springframework.stereotype.Component;

@Component
public class Phase1PayloadService {

    public static final String RISQUES_DUPLICATE_MSG =
            "Cette catégorie est déjà utilisée pour un autre risque de cette politique publique.";

    private static final Set<String> NOTE_CAIDRAGE_ALLOWED = Set.of(
            "champApplication", "champSecteursTerritoiresPopulations", "champElementsExclus",
            "pilotage", "coordination", "acteursAssocies", "budgetPrevisionnel", "id");

    public Map<String, Object> emptyPayload(String activityType) {
        Map<String, Object> base = new LinkedHashMap<>();
        base.put("history", new ArrayList<>());
        switch (activityType) {
            case "interdependances" -> base.put("entries", new ArrayList<>());
            case "parties-prenantes" -> base.put("parties", new ArrayList<>());
            case "validation-cadrage" -> base.put("notesCadrage", new ArrayList<>());
            case "problematiques" -> base.put("contenu", new LinkedHashMap<>());
            case "risques" -> base.put("risques", new ArrayList<>());
            default -> {}
        }
        return base;
    }

    public Map<String, Object> mergePayload(String activityType, Map<String, Object> body) {
        Map<String, Object> out = emptyPayload(activityType);
        switch (activityType) {
            case "interdependances" -> copyList(body, out, "entries");
            case "parties-prenantes" -> copyList(body, out, "parties");
            case "validation-cadrage" -> mergeValidationCadrage(body, out);
            case "problematiques" -> copyMap(body, out, "contenu");
            case "risques" -> copyList(body, out, "risques");
            default -> {}
        }
        return out;
    }

    public void ensureRisquesValid(String activityType, Map<String, Object> payload) {
        if (!"risques".equals(activityType)) {
            return;
        }
        Map<String, String> errors = validateRisquesUniqueCategories(payload.get("risques"));
        if (errors != null) {
            throw new UnprocessableEntityException(
                    "Chaque risque doit avoir une catégorie unique pour cette politique publique.",
                    "risques_categorie_duplicate",
                    Map.of("risques", errors));
        }
    }

    public Map<String, String> validateRisquesUniqueCategories(Object risquesObj) {
        if (!(risquesObj instanceof List<?> risques)) {
            return null;
        }
        Map<String, Integer> counts = new HashMap<>();
        List<Map.Entry<String, String>> rows = new ArrayList<>();
        for (int i = 0; i < risques.size(); i++) {
            Object row = risques.get(i);
            if (!(row instanceof Map<?, ?> map)) continue;
            String cat = String.valueOf(map.get("categorie")).strip();
            if (cat.isEmpty()) continue;
            String key = map.get("id") != null ? String.valueOf(map.get("id")) : "idx:" + i;
            counts.merge(cat, 1, Integer::sum);
            rows.add(Map.entry(key, cat));
        }
        Set<String> dup = counts.entrySet().stream()
                .filter(e -> e.getValue() > 1)
                .map(Map.Entry::getKey)
                .collect(java.util.stream.Collectors.toSet());
        if (dup.isEmpty()) return null;
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (Map.Entry<String, String> row : rows) {
            if (dup.contains(row.getValue())) {
                fieldErrors.put(row.getKey(), RISQUES_DUPLICATE_MSG);
            }
        }
        return fieldErrors;
    }

    private void mergeValidationCadrage(Map<String, Object> body, Map<String, Object> out) {
        if (body.get("notesCadrage") instanceof List<?> notes) {
            out.put("notesCadrage", sanitizeNotesCadrage(notes));
        } else if (body.get("noteCadrage") instanceof Map<?, ?> note) {
            out.put("notesCadrage", sanitizeNotesCadrage(List.of(note)));
        }
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> sanitizeNotesCadrage(List<?> notes) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Object row : notes) {
            if (!(row instanceof Map<?, ?> map)) continue;
            Map<String, Object> clean = new LinkedHashMap<>();
            map.forEach((k, v) -> {
                if (NOTE_CAIDRAGE_ALLOWED.contains(String.valueOf(k))) {
                    clean.put(String.valueOf(k), v);
                }
            });
            out.add(clean);
        }
        return out;
    }

    @SuppressWarnings("unchecked")
    private void copyList(Map<String, Object> body, Map<String, Object> out, String key) {
        if (body.get(key) instanceof List<?> list) {
            out.put(key, new ArrayList<>(list));
        }
    }

    @SuppressWarnings("unchecked")
    private void copyMap(Map<String, Object> body, Map<String, Object> out, String key) {
        if (body.get(key) instanceof Map<?, ?> map) {
            out.put(key, new LinkedHashMap<>((Map<String, Object>) map));
        }
    }
}
