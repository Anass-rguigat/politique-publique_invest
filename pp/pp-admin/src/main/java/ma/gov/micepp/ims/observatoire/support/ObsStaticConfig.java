package ma.gov.micepp.ims.observatoire.support;

import java.util.Map;

public final class ObsStaticConfig {

    public static final int PORTAL_ANALYSIS_TOOLS_COUNT = 4;
    public static final int PORTAL_POLICIES_PREVIEW_LIMIT = 9;

    public static Map<String, Object> cartographyStatic() {
        return Map.of(
                "root_label", "INVESTISSEMENT",
                "root_color_hex", "#18181b",
                "hero_title", "Cartographie des politiques publiques",
                "hero_description", "Découvrez l'architecture des politiques publiques au Maroc.",
                "map_title", "Cartographie Stratégique",
                "map_description", "Explorez les interdépendances entre les domaines et les politiques publiques.");
    }

    private ObsStaticConfig() {
    }
}
