package ma.gov.micepp.ims.observatoire.service.impl;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsMinistry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDomainLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDomainLinkId;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyMinistryLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyMinistryLinkId;
import ma.gov.micepp.ims.observatoire.repository.ObsDomainRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsMinistryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyDomainLinkRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyMinistryLinkRepository;
import ma.gov.micepp.ims.observatoire.service.ObsAffiliationService;
import ma.gov.micepp.ims.observatoire.support.ObsTextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ObsAffiliationServiceImpl implements ObsAffiliationService {

    private final ObsDomainRepository obsDomainRepository;
    private final ObsMinistryRepository obsMinistryRepository;
    private final ObsPolicyDomainLinkRepository domainLinkRepository;
    private final ObsPolicyMinistryLinkRepository ministryLinkRepository;
    private final DepartmentRepository departmentRepository;

    public ObsAffiliationServiceImpl(
            ObsDomainRepository obsDomainRepository,
            ObsMinistryRepository obsMinistryRepository,
            ObsPolicyDomainLinkRepository domainLinkRepository,
            ObsPolicyMinistryLinkRepository ministryLinkRepository,
            DepartmentRepository departmentRepository) {
        this.obsDomainRepository = obsDomainRepository;
        this.obsMinistryRepository = obsMinistryRepository;
        this.domainLinkRepository = domainLinkRepository;
        this.ministryLinkRepository = ministryLinkRepository;
        this.departmentRepository = departmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> affiliationsPayload(ObsPolicy policy) {
        List<Map<String, Object>> domainItems = new ArrayList<>();
        List<Map<String, Object>> ministryItems = new ArrayList<>();
        if (policy == null) {
            return affiliationMap(domainItems, ministryItems);
        }
        Integer policyId = policy.getId();
        if (policyId != null) {
            for (ObsPolicyDomainLink link : domainLinkRepository.findByIdPolicyIdOrderBySortOrderAsc(policyId)) {
                Integer dId = link.getId() != null ? link.getId().getDomainId() : null;
                if (dId == null) continue;
                obsDomainRepository.findById(dId).ifPresent(d ->
                        domainItems.add(Map.of("id", d.getId(), "slug", d.getSlug(), "label", d.getLabel())));
            }
        }
        if (domainItems.isEmpty() && policy.getDomainId() != null) {
            obsDomainRepository.findById(policy.getDomainId()).ifPresent(d ->
                    domainItems.add(Map.of("id", d.getId(), "slug", d.getSlug(), "label", d.getLabel())));
        }
        Department dept = policy.getDepartment();
        if (dept == null && policy.getDepartmentId() != null) {
            dept = departmentRepository.findById(policy.getDepartmentId()).orElse(null);
        }
        if (dept != null) {
            ministryItems.add(ma.gov.micepp.ims.observatoire.support.ObsDepartmentPortal.asMinistryItem(dept));
        }
        return affiliationMap(domainItems, ministryItems);
    }

    private static Map<String, Object> affiliationMap(
            List<Map<String, Object>> domainItems, List<Map<String, Object>> ministryItems) {
        List<Integer> dIds = domainItems.stream().map(r -> (Integer) r.get("id")).toList();
        List<Integer> mIds = ministryItems.stream().map(r -> (Integer) r.get("id")).toList();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("domain_ids", dIds);
        out.put("ministry_ids", mIds);
        out.put("domains", domainItems);
        out.put("ministries", ministryItems);
        out.put("domain_id", dIds.isEmpty() ? null : dIds.get(0));
        out.put("ministry_id", mIds.isEmpty() ? null : mIds.get(0));
        out.put("domain", domainItems.isEmpty() ? null : domainItems.get(0));
        out.put("ministry", ministryItems.isEmpty() ? null : ministryItems.get(0));
        out.put("domain_label", domainItems.isEmpty() ? null : domainItems.get(0).get("label"));
        out.put("ministry_label", ministryItems.isEmpty() ? null : ministryItems.get(0).get("label"));
        return out;
    }

    @Override
    public List<Integer> normalizeIdList(Object raw) {
        if (raw == null) {
            return List.of();
        }
        List<?> items;
        if (raw instanceof List<?> list) {
            items = list;
        } else {
            items = List.of(raw);
        }
        List<Integer> out = new ArrayList<>();
        for (Object item : items) {
            try {
                int n = Integer.parseInt(String.valueOf(item));
                if (n > 0 && !out.contains(n)) {
                    out.add(n);
                }
            } catch (NumberFormatException ignored) {
            }
        }
        return out;
    }

    @Override
    public void validateAffiliationIds(List<Integer> domainIds, List<Integer> ministryIds) {
        if ((domainIds == null || domainIds.isEmpty()) && (ministryIds == null || ministryIds.isEmpty())) {
            throw new ValidationException("Au moins un domaine ou un ministère est requis.");
        }
        if (domainIds != null && !domainIds.isEmpty()) {
            long found = obsDomainRepository.findAllById(domainIds).size();
            if (found != domainIds.size()) {
                throw new ValidationException("Un ou plusieurs domaines sont introuvables.");
            }
        }
        if (ministryIds != null && !ministryIds.isEmpty()) {
            long found = obsMinistryRepository.findAllById(ministryIds).size();
            if (found != ministryIds.size()) {
                throw new ValidationException("Un ou plusieurs ministères sont introuvables.");
            }
        }
    }

    @Override
    public Map<String, Object> primaryAffiliationFields(List<Integer> domainIds, List<Integer> ministryIds) {
        Map<String, Object> out = new HashMap<>();
        out.put("domain_id", domainIds == null || domainIds.isEmpty() ? null : domainIds.get(0));
        out.put("ministry_id", ministryIds == null || ministryIds.isEmpty() ? null : ministryIds.get(0));
        boolean ministryOnly = ministryIds != null && !ministryIds.isEmpty() && (domainIds == null || domainIds.isEmpty());
        out.put("display_profile", ministryOnly ? "ministere" : "observatoire");
        return out;
    }

    @Override
    @Transactional
    public void syncPolicyAffiliations(ObsPolicy policy, List<Integer> domainIds, List<Integer> ministryIds) {
        List<Integer> dIds = domainIds != null ? domainIds : policyDomainIds(policy);
        List<Integer> mIds = ministryIds != null ? ministryIds : policyMinistryIds(policy);
        validateAffiliationIds(dIds, mIds);

        domainLinkRepository.deleteByPolicyId(policy.getId());
        ministryLinkRepository.deleteByPolicyId(policy.getId());

        int sort = 0;
        for (Integer dId : dIds) {
            ObsPolicyDomainLink link = new ObsPolicyDomainLink();
            link.setId(new ObsPolicyDomainLinkId(policy.getId(), dId));
            link.setPolicy(policy);
            link.setDomain(obsDomainRepository.getReferenceById(dId));
            link.setSortOrder(sort++);
            domainLinkRepository.save(link);
        }
        sort = 0;
        for (Integer mId : mIds) {
            ObsPolicyMinistryLink link = new ObsPolicyMinistryLink();
            link.setId(new ObsPolicyMinistryLinkId(policy.getId(), mId));
            link.setPolicy(policy);
            link.setMinistry(obsMinistryRepository.getReferenceById(mId));
            link.setSortOrder(sort++);
            ministryLinkRepository.save(link);
        }

        Map<String, Object> primary = primaryAffiliationFields(dIds, mIds);
        if (!dIds.isEmpty()) {
            policy.setDomain(obsDomainRepository.getReferenceById(dIds.get(0)));
        } else {
            policy.setDomain(null);
        }
        if (!mIds.isEmpty()) {
            policy.setMinistry(obsMinistryRepository.getReferenceById(mIds.get(0)));
        } else {
            policy.setMinistry(null);
        }
        if (domainIds != null || ministryIds != null) {
            policy.setDisplayProfile(String.valueOf(primary.get("display_profile")));
        }
    }

    private List<Integer> policyDomainIds(ObsPolicy policy) {
        if (policy.getId() != null) {
            List<Integer> fromDb = domainLinkRepository.findByIdPolicyIdOrderBySortOrderAsc(policy.getId()).stream()
                    .map(l -> l.getId().getDomainId())
                    .toList();
            if (!fromDb.isEmpty()) return fromDb;
        }
        if (policy.getDomain() != null && policy.getDomain().getId() != null) {
            return List.of(policy.getDomain().getId());
        }
        return policy.getDomainId() == null ? List.of() : List.of(policy.getDomainId());
    }

    private List<Integer> policyMinistryIds(ObsPolicy policy) {
        if (policy.getId() != null) {
            List<Integer> fromDb = ministryLinkRepository.findByIdPolicyIdOrderBySortOrderAsc(policy.getId()).stream()
                    .map(l -> l.getId().getMinistryId())
                    .toList();
            if (!fromDb.isEmpty()) return fromDb;
        }
        if (policy.getMinistry() != null && policy.getMinistry().getId() != null) {
            return List.of(policy.getMinistry().getId());
        }
        return policy.getMinistryId() == null ? List.of() : List.of(policy.getMinistryId());
    }

    @Override
    @Transactional
    public Integer ensureMinistryFromDepartment(Department department) {
        if (department == null) return null;
        String abbr = ObsTextUtils.strip(department.getAbbr());
        String name = ObsTextUtils.strip(department.getName());
        if (!abbr.isEmpty()) {
            ObsMinistry byAbbr = obsMinistryRepository.findFirstByAbbrIgnoreCase(abbr).orElse(null);
            if (byAbbr != null) return byAbbr.getId();
        }
        if (!name.isEmpty()) {
            ObsMinistry byName = obsMinistryRepository.findFirstByLabelIgnoreCase(name).orElse(null);
            if (byName != null) return byName.getId();
        }
        if (name.isEmpty() && abbr.isEmpty()) return null;
        String slug = ObsTextUtils.slugify(!abbr.isEmpty() ? abbr : name);
        if (!ObsTextUtils.hasText(slug)) {
            slug = "ministere-" + department.getId();
        }
        ObsMinistry bySlug = obsMinistryRepository.findFirstBySlugIgnoreCase(slug).orElse(null);
        if (bySlug != null) return bySlug.getId();
        ObsMinistry m = new ObsMinistry();
        m.setLabel(name.isEmpty() ? abbr : name);
        m.setAbbr(abbr.isEmpty() ? name.substring(0, Math.min(16, name.length())) : abbr);
        String finalSlug = slug;
        boolean slugTaken = obsMinistryRepository.findAll().stream()
                .anyMatch(x -> finalSlug.equalsIgnoreCase(x.getSlug()));
        m.setSlug(slugTaken ? slug + "-" + department.getId() : slug);
        m.setIconKey("account_balance");
        try {
            obsMinistryRepository.saveAndFlush(m);
            return m.getId();
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            ObsMinistry existing = obsMinistryRepository.findFirstBySlugIgnoreCase(m.getSlug()).orElse(null);
            if (existing != null) return existing.getId();
            throw ex;
        }
    }

    @Override
    @Transactional
    public void ensurePublicAffiliations(ObsPolicy policy) {
        if (policy == null || policy.getId() == null) return;
        List<Integer> dIds = policyDomainIds(policy);
        if (dIds.isEmpty() && policy.getDomainId() != null) {
            dIds = List.of(policy.getDomainId());
        }
        List<Integer> mIds = policyMinistryIds(policy);
        if (mIds.isEmpty() && policy.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(policy.getDepartmentId()).orElse(null);
            Integer ensured = ensureMinistryFromDepartment(dept);
            if (ensured != null) mIds = List.of(ensured);
        }
        if (dIds.isEmpty() && mIds.isEmpty()) return;
        syncPolicyAffiliations(policy, dIds, mIds);
    }
}
