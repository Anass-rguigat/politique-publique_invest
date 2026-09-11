package ma.gov.micepp.ims.observatoire.support;

import java.util.HashMap;
import java.util.Map;

public final class ObsAuditMeta {

    private ObsAuditMeta() {
    }

    public static Map<String, Object> of(Object... keyValues) {
        Map<String, Object> meta = new HashMap<>();
        for (int i = 0; i + 1 < keyValues.length; i += 2) {
            if (keyValues[i] != null) {
                meta.put(String.valueOf(keyValues[i]), keyValues[i + 1]);
            }
        }
        return meta;
    }
}
