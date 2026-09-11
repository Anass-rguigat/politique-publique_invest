package ma.gov.micepp.ims.cncpp.phase2.payload;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import org.springframework.stereotype.Component;

@Component
public class EvaluationNotePayloadService {

    private static final Set<String> CONTENU_KEYS = Set.of(
            "contexteGeneral", "objectifPrincipal", "problematique", "initiativesPrecedentes",
            "initiativesPrecedentesDetail", "defisContraintes", "consultationsRealisees",
            "consultationsRealiseesDetail", "orientationsInterventions", "appuyeesDonnees",
            "appuyeesDonneesCommentaires", "consultationsPerspectives", "consultationsPerspectivesDetail",
            "estimationCout", "estimationCoutCommentaires", "adaptationsJuridiques",
            "adaptationsJuridiquesCommentaires", "partiesPrenantes", "rolesActeursDefinis",
            "rolesActeursCommentaires", "etapesMiseEnOeuvre", "etapesMiseEnOeuvreDetail",
            "calendrierResponsabilites", "calendrierResponsabilitesDetail", "objectifsSuiviEval",
            "objectifsSuiviEvalCommentaires", "indicateursSuivi", "indicateursSuiviCommentaires",
            "mecanismeGouvernance", "mecanismeGouvernanceCommentaires", "jalonsCles", "jalonsClesCommentaires");

    private static final Map<String, List<String>> CONDITIONAL_CLEAR = Map.ofEntries(
            Map.entry("initiativesPrecedentes", List.of("initiativesPrecedentesDetail")),
            Map.entry("consultationsRealisees", List.of("consultationsRealiseesDetail")),
            Map.entry("appuyeesDonnees", List.of("appuyeesDonneesCommentaires")),
            Map.entry("consultationsPerspectives", List.of("consultationsPerspectivesDetail")),
            Map.entry("estimationCout", List.of("estimationCoutCommentaires")),
            Map.entry("adaptationsJuridiques", List.of("adaptationsJuridiquesCommentaires")),
            Map.entry("rolesActeursDefinis", List.of("rolesActeursCommentaires")),
            Map.entry("etapesMiseEnOeuvre", List.of("etapesMiseEnOeuvreDetail")),
            Map.entry("calendrierResponsabilites", List.of("calendrierResponsabilitesDetail")),
            Map.entry("objectifsSuiviEval", List.of("objectifsSuiviEvalCommentaires")),
            Map.entry("indicateursSuivi", List.of("indicateursSuiviCommentaires")),
            Map.entry("mecanismeGouvernance", List.of("mecanismeGouvernanceCommentaires")),
            Map.entry("jalonsCles", List.of("jalonsClesCommentaires")));

    public Map<String, Object> mergeBody(Map<String, Object> body) {
        Map<String, Object> out = emptyPayload();
        Object cont = body.get("contenu");
        if (cont instanceof Map<?, ?> map) {
            out.put("contenu", sanitize((Map<String, Object>) map));
        }
        return out;
    }

    public Map<String, Object> emptyPayload() {
        return new LinkedHashMap<>(Map.of("contenu", new LinkedHashMap<>(), "history", new ArrayList<>()));
    }

    public Map<String, Object> sanitize(Map<String, Object> block) {
        Map<String, Object> copy = new LinkedHashMap<>(block == null ? Map.of() : block);
        CONDITIONAL_CLEAR.forEach((parent, children) -> {
            if (!"Oui".equals(String.valueOf(copy.getOrDefault(parent, "")).strip())) {
                children.forEach(c -> copy.put(c, ""));
            }
        });
        return copy;
    }

    public Map<String, String> normalize(Map<String, Object> block) {
        Map<String, Object> sanitized = sanitize(block);
        Map<String, String> out = new LinkedHashMap<>();
        for (String k : new TreeSet<>(CONTENU_KEYS)) {
            out.put(k, str(sanitized.get(k)));
        }
        return out;
    }

    private String str(Object v) {
        if (v == null) return "";
        return String.valueOf(v).strip();
    }
}
