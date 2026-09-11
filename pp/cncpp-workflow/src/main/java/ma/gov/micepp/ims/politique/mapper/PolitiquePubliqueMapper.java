package ma.gov.micepp.ims.politique.mapper;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import ma.gov.micepp.ims.politique.support.PolitiqueMetaSupport;
import ma.gov.micepp.ims.politique.support.PolitiqueHistorySupport;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PolitiquePubliqueMapper {

    default Map<String, Object> toListItem(PolitiquePublique p) {
        Map<String, Object> pmRaw = p.getPolicyMeta() == null ? Map.of() : p.getPolicyMeta();
        Map<String, Object> pm = PolitiqueMetaSupport.publicPolicyMeta(pmRaw);
        User u = p.getCreatedBy();
        Department d = p.getDepartment();
        ObsDomain dom = p.getDomain();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", p.getId());
        out.put("publicId", "POL-" + p.getId());
        out.put("source", p.getSource());
        out.put("canonicalKey", p.getCanonicalKey());
        out.put("title", resolveTitle(pmRaw, p.getReferentielTitle()));
        out.put("policyMeta", pm);
        out.put("author", displayName(u));
        out.put("department", d != null ? d.getName() : "—");
        out.put("department_id", p.getDepartmentId());
        out.put("department_abbr", d != null ? d.getAbbr() : null);
        out.put("domain_id", p.getDomainId());
        out.put("domain_label", dom != null ? dom.getLabel() : pm.get("domainePolitique"));
        out.put("created_at", p.getCreatedAt() != null ? p.getCreatedAt().toString() : null);
        out.put("updated_at", p.getUpdatedAt() != null ? p.getUpdatedAt().toString() : null);
        out.put("deleted_at", p.getDeletedAt() != null ? p.getDeletedAt().toString() : null);
        out.put("is_archived", p.getDeletedAt() != null);
        return out;
    }

    default Map<String, Object> toDetail(PolitiquePublique p) {
        Map<String, Object> out = new LinkedHashMap<>(toListItem(p));
        User u = p.getCreatedBy();
        Map<String, Object> createdBy = new LinkedHashMap<>();
        createdBy.put("full_name", displayName(u));
        createdBy.put("username", u != null ? u.getUsername() : null);
        out.put("created_by", createdBy);
        if (u != null && (out.get("author") == null || "—".equals(out.get("author")))) {
            out.put("author", displayName(u));
        }
        List<Map<String, Object>> history = PolitiqueHistorySupport.copyHistory(
                p.getPolicyMeta() != null ? p.getPolicyMeta().get(PolitiqueHistorySupport.META_KEY) : null);
        List<Map<String, Object>> reversed = new ArrayList<>(history);
        java.util.Collections.reverse(reversed);
        out.put("history", reversed);
        return out;
    }

    private static String resolveTitle(Map<String, Object> pmRaw, String referentielTitle) {
        String t = PolitiqueMetaSupport.resolvedIntitule(pmRaw);
        if (t != null && !t.isBlank()) {
            return t;
        }
        return referentielTitle != null && !referentielTitle.isBlank() ? referentielTitle : "—";
    }

    private static String displayName(User u) {
        if (u == null) {
            return "—";
        }
        if (u.getFullName() != null && !u.getFullName().isBlank()) {
            return u.getFullName();
        }
        return u.getUsername() != null ? u.getUsername() : "—";
    }
}
