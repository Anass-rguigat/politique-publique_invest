package ma.gov.micepp.ims.observatoire.support;

import java.util.Set;
import java.util.regex.Pattern;

public final class ObsTextUtils {

    private static final Pattern NON_SLUG = Pattern.compile("[^a-z0-9]+");
    private static final Pattern SCRIPT_TAG = Pattern.compile("<script[^>]*>.*?</script>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern ON_ATTR = Pattern.compile("on\\w+\\s*=\\s*[\"'][^\"']*[\"']", Pattern.CASE_INSENSITIVE);
    private static final Pattern BR_TAG = Pattern.compile("<br\\s*/?>", Pattern.CASE_INSENSITIVE);
    private static final Pattern CLOSE_P = Pattern.compile("</p>\\s*");
    private static final Pattern OPEN_P = Pattern.compile("<p[^>]*>");
    private static final Pattern HTML_TAG = Pattern.compile("<[^>]+>");
    private static final Pattern TRAILING_WS_NL = Pattern.compile("[ \\t]+\\n");
    private static final Pattern MULTI_NL = Pattern.compile("\\n{3,}");

    private static final Set<String> PLACEHOLDER_TEXT = Set.of(
            "—", "-", "–", "n/a", "na", "...", "contenu indicatif.", "à compléter", "non renseigné");

    private ObsTextUtils() {
    }

    public static String strip(String value) {
        return value == null ? "" : value.strip();
    }

    public static boolean hasText(String value) {
        return !strip(value).isEmpty();
    }

    public static boolean meaningfulText(String value) {
        String t = strip(value);
        if (t.isEmpty()) {
            return false;
        }
        return !PLACEHOLDER_TEXT.contains(t.toLowerCase());
    }

    public static String slugify(String label) {
        String s = strip(label).toLowerCase();
        s = NON_SLUG.matcher(s).replaceAll("-");
        s = s.replaceAll("^-+|-+$", "");
        return s.isEmpty() ? "item" : s;
    }

    public static String sanitizeRichHtml(String raw) {
        if (!hasText(raw)) {
            return "";
        }
        String text = raw;
        text = SCRIPT_TAG.matcher(text).replaceAll("");
        text = ON_ATTR.matcher(text).replaceAll("");
        return text;
    }

    public static String htmlToPlainText(String raw) {
        if (!hasText(raw)) {
            return "";
        }
        String text = raw;
        text = BR_TAG.matcher(text).replaceAll("\n");
        text = CLOSE_P.matcher(text).replaceAll("\n\n");
        text = OPEN_P.matcher(text).replaceAll("");
        text = HTML_TAG.matcher(text).replaceAll("");
        text = org.springframework.web.util.HtmlUtils.htmlUnescape(text);
        text = TRAILING_WS_NL.matcher(text).replaceAll("\n");
        text = MULTI_NL.matcher(text).replaceAll("\n\n");
        return text.strip();
    }

    public static String storePlainText(String raw) {
        if (!hasText(raw)) {
            return null;
        }
        String plain = raw.contains("<") ? htmlToPlainText(raw) : strip(raw);
        return plain.isEmpty() ? null : plain;
    }
}
