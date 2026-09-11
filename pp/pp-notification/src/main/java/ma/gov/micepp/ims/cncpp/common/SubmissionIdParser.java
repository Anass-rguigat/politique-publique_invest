package ma.gov.micepp.ims.cncpp.common;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class SubmissionIdParser {

    private SubmissionIdParser() {}

    public static int parse(ActivityType type, String raw) {
        if (raw == null) {
            throw new IllegalArgumentException("missing id");
        }
        String s = raw.strip();
        if (s.chars().allMatch(Character::isDigit)) {
            return Integer.parseInt(s);
        }
        Pattern pattern = Pattern.compile("^" + type.publicPrefix() + "-(\\d+)$", Pattern.CASE_INSENSITIVE);
        Matcher m = pattern.matcher(s);
        if (m.matches()) {
            return Integer.parseInt(m.group(1));
        }
        throw new IllegalArgumentException("invalid id");
    }
}
