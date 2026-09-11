package ma.gov.micepp.ims.politique.support;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

public final class PolitiqueMetaSupport {

    public static final String INTITULE_AUTRE = "__autre__";

    private static final Pattern WS = Pattern.compile("\\s+");

    private PolitiqueMetaSupport() {}

    public static Map<String, Object> publicPolicyMeta(Map<String, Object> pm) {
        if (pm == null) {
            return Map.of();
        }
        Map<String, Object> out = new LinkedHashMap<>();
        for (Map.Entry<String, Object> e : pm.entrySet()) {
            if (!e.getKey().startsWith("_")) {
                out.put(e.getKey(), e.getValue());
            }
        }
        return out;
    }

    public static String resolvedIntitule(Map<String, Object> pm) {
        if (pm == null) {
            return "";
        }
        if (INTITULE_AUTRE.equals(String.valueOf(pm.get("intituleSelection")))) {
            String autre = stringVal(pm.get("intituleAutre"));
            if (!autre.isBlank()) {
                return autre;
            }
            return stringVal(pm.get("intitulePolitique"));
        }
        String sel = stringVal(pm.get("intituleSelection"));
        if (!sel.isBlank()) {
            return sel;
        }
        return stringVal(pm.get("intitulePolitique"));
    }

    public static String normalizeIntituleForCompare(String title) {
        String s = title == null ? "" : title.strip();
        if (s.isEmpty()) {
            return "";
        }
        return WS.matcher(s.toLowerCase(Locale.ROOT)).replaceAll(" ");
    }

    public static CanonicalResult canonicalFromPolicyMeta(Map<String, Object> pm) {
        Map<String, Object> meta = pm == null ? Map.of() : pm;
        String sel = stringVal(meta.get("intituleSelection"));
        if (INTITULE_AUTRE.equals(sel)) {
            String domainPart = stringVal(meta.get("domainId"));
            if (domainPart.isBlank()) {
                domainPart = stringVal(meta.get("domain_id"));
            }
            if (domainPart.isBlank()) {
                domainPart = stringVal(meta.get("domainePolitique"));
            }
            String parts = String.join(
                    "|",
                    resolvedIntitule(meta).toLowerCase(Locale.ROOT),
                    domainPart,
                    stringVal(meta.get("horizonTemporelDebut")),
                    stringVal(meta.get("horizonTemporelFin")));
            String h = sha256Hex(parts).substring(0, 28);
            return new CanonicalResult("custom:" + h, "custom");
        }
        String title = sel.strip();
        if (title.isEmpty()) {
            return new CanonicalResult("draft:empty", "referentiel");
        }
        String norm = WS.matcher(title.toLowerCase(Locale.ROOT)).replaceAll(" ");
        return new CanonicalResult("ref:" + norm.substring(0, Math.min(norm.length(), 480)), "referentiel");
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static String stringVal(Object v) {
        return v == null ? "" : String.valueOf(v).strip();
    }

    public record CanonicalResult(String canonicalKey, String source) {}
}
