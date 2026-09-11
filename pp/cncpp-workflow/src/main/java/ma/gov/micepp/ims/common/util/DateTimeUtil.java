package ma.gov.micepp.ims.common.util;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

public final class DateTimeUtil {

    private static final DateTimeFormatter ISO_FORMATTER =
            DateTimeFormatter.ISO_INSTANT.withZone(ZoneOffset.UTC);

    private DateTimeUtil() {
    }

    public static String toIso(Instant instant) {
        return instant == null ? null : ISO_FORMATTER.format(instant);
    }
}
