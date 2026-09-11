package ma.gov.micepp.ims.observatoire.support;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

public final class ObsPortalPages {

    public static final Map<String, String> LABELS = new LinkedHashMap<>();

    static {
        LABELS.put("navbar", "Barre de navigation");
        LABELS.put("home", "Page d'accueil");
        LABELS.put("domaines", "Page domaines");
        LABELS.put("ministeres", "Page ministères");
        LABELS.put("cartographie", "Outil cartographie");
        LABELS.put("interdependances", "Outil interdépendances");
        LABELS.put("parties-prenantes", "Outil parties prenantes");
        LABELS.put("risques", "Outil matrice risques");
    }

    public static final Set<String> KEYS = LABELS.keySet();

    private ObsPortalPages() {
    }

    public static boolean isValid(String pageKey) {
        return pageKey != null && KEYS.contains(pageKey);
    }
}
