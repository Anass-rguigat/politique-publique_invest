package ma.gov.micepp.ims.observatoire.support;

import java.util.LinkedHashMap;
import java.util.Map;
import ma.gov.micepp.ims.domain.entity.Department;

/** Portail public : un département IMS est exposé comme entrée « ministère ». */
public final class ObsDepartmentPortal {

    private ObsDepartmentPortal() {}

    public static String slug(Department department) {
        if (department == null) {
            return "";
        }
        String abbr = ObsTextUtils.strip(department.getAbbr());
        String name = ObsTextUtils.strip(department.getName());
        return ObsTextUtils.slugify(!abbr.isEmpty() ? abbr : name);
    }

    public static Map<String, Object> asMinistryRow(Department department) {
        Map<String, Object> row = asMinistryItem(department);
        if (row.isEmpty()) {
            return row;
        }
        row.put("icon_key", "account_balance");
        row.put("usage", Map.of("total", 0));
        return row;
    }

    public static Map<String, Object> asMinistryItem(Department department) {
        Map<String, Object> row = new LinkedHashMap<>();
        if (department == null || department.getId() == null) {
            return row;
        }
        row.put("id", department.getId());
        row.put("slug", slug(department));
        row.put("abbr", department.getAbbr() == null ? "" : department.getAbbr());
        row.put("label", department.getName());
        return row;
    }
}
