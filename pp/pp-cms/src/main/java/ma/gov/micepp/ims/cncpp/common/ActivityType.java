package ma.gov.micepp.ims.cncpp.common;

public enum ActivityType {
    INTERDEPENDANCES("interdependances", "INT", "Interdépendances", "phase1:interdependances"),
    PARTIES_PRENANTES("parties-prenantes", "PP", "Parties prenantes", "phase1:parties-prenantes"),
    RISQUES("risques", "RSK", "Risques", "phase1:risques"),
    VALIDATION_CADRAGE("validation-cadrage", "VCD", "Validation cadrage", "phase1:validation-cadrage"),
    PROBLEMATIQUES("problematiques", "OBJ", "Problématiques", "phase1:problematiques"),
    EVALUATION_NOTE("evaluation-note", "EVN", "Évaluation ex ante", "phase2:evaluation-note"),
    FORMALISATION_EX_ANTE("formalisation-ex-ante", "FRM", "Formalisation ex ante", "phase2:formalisation-ex-ante"),
    CHECKLIST_ADOPTION("checklist-adoption", "CHK", "Checklist adoption", "phase3:checklist-adoption");

    private final String slug;
    private final String publicPrefix;
    private final String label;
    private final String entityType;

    ActivityType(String slug, String publicPrefix, String label, String entityType) {
        this.slug = slug;
        this.publicPrefix = publicPrefix;
        this.label = label;
        this.entityType = entityType;
    }

    public String slug() {
        return slug;
    }

    public String publicPrefix() {
        return publicPrefix;
    }

    public String label() {
        return label;
    }

    public String entityType() {
        return entityType;
    }

    public static ActivityType fromSlug(String slug) {
        for (ActivityType t : values()) {
            if (t.slug.equals(slug)) {
                return t;
            }
        }
        return null;
    }

    public static ActivityType fromPhase1Slug(String slug) {
        ActivityType t = fromSlug(slug);
        if (t == null || !t.entityType.startsWith("phase1:")) {
            return null;
        }
        return t;
    }

    public String publicId(int id) {
        return publicPrefix + "-" + id;
    }
}
