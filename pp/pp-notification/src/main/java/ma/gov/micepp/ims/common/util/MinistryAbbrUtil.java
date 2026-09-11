package ma.gov.micepp.ims.common.util;

import java.util.Map;
import java.util.Set;

public final class MinistryAbbrUtil {

    private static final Set<String> SKIP = Set.of(
            "de", "la", "le", "les", "du", "des", "et", "à", "l", "d", "chargé", "ministère", "délégué");

    private static final Map<String, String> MINISTRY_ABBREVIATIONS = Map.ofEntries(
            Map.entry("Ministère de l'Intérieur", "MI"),
            Map.entry(
                    "Ministère des Affaires étrangères, de la Coopération africaine "
                            + "et des Marocains résidant à l'étranger",
                    "MAEC"),
            Map.entry("Ministère de la Justice", "MJ"),
            Map.entry("Ministère des Habous et des Affaires islamiques", "MHAI"),
            Map.entry("Ministère de l'Économie et des Finances", "MEF"),
            Map.entry("Ministère de l'Équipement et de l'Eau", "MEE"),
            Map.entry("Ministère de l'Éducation nationale, du Préscolaire et des Sports", "MENPS"),
            Map.entry("Ministère de la Santé et de la Protection sociale", "MSPS"),
            Map.entry(
                    "Ministère de l'Aménagement du territoire national, de l'Urbanisme, "
                            + "de l'Habitat et de la Politique de la ville",
                    "MATNUHP"),
            Map.entry(
                    "Ministère de l'Agriculture, de la Pêche maritime, du Développement rural "
                            + "et des Eaux et Forêts",
                    "MAPMDRF"),
            Map.entry(
                    "Ministère de l'Inclusion économique, de la Petite entreprise, "
                            + "de l'Emploi et des Compétences",
                    "MIEPEC"),
            Map.entry("Ministère de l'Industrie et du Commerce", "MIC"),
            Map.entry(
                    "Ministère du Tourisme, de l'Artisanat et de l'Économie sociale et solidaire",
                    "MTAESS"),
            Map.entry(
                    "Ministère de l'Enseignement supérieur, de la Recherche scientifique et de l'Innovation",
                    "MESRSI"),
            Map.entry("Ministère de la Jeunesse, de la Culture et de la Communication", "MJCC"),
            Map.entry(
                    "Ministère de la Transition numérique et de la Réforme de l'administration",
                    "MTNRA"),
            Map.entry("Ministère de la Transition énergétique et du Développement durable", "MTEDD"),
            Map.entry("Ministère du Transport et de la Logistique", "MTL"),
            Map.entry("Ministère de la Solidarité, de l'Insertion sociale et de la Famille", "MSISF"),
            Map.entry("Ministère délégué chargé du Budget", "MDB"),
            Map.entry(
                    "Ministère délégué chargé de l'Investissement, de la Convergence "
                            + "et de l'Évaluation des politiques publiques",
                    "MDICPEP"),
            Map.entry("Ministère délégué chargé des Relations avec le Parlement", "MDRP"));

    private MinistryAbbrUtil() {
    }

    public static String ministryAbbr(String label) {
        String key = label == null ? "" : label.strip();
        if (MINISTRY_ABBREVIATIONS.containsKey(key)) {
            return MINISTRY_ABBREVIATIONS.get(key);
        }
        String cleaned = key.replace("Ministère délégué chargé ", "")
                .replace("Ministère ", "")
                .replace("Ministère de ", "")
                .replace("Ministère du ", "")
                .replace("Ministère des ", "");
        String[] parts = cleaned.replace(",", " ").replace("'", " ").split("\\s+");
        StringBuilder letters = new StringBuilder();
        for (String part : parts) {
            if (part.isEmpty() || SKIP.contains(part.toLowerCase())) {
                continue;
            }
            letters.append(Character.toUpperCase(part.charAt(0)));
            if (letters.length() >= 6) {
                break;
            }
        }
        return letters.isEmpty() ? "DEPT" : letters.toString();
    }
}
