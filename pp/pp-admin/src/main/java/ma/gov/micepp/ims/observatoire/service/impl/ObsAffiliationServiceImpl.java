package ma.gov.micepp.ims.observatoire.service.impl;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.common.exception.ValidationException;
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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ObsAffiliationServiceImpl implements ObsAffiliationService {

    private final ObsDomainRepository obsDomainRepository;
    private final ObsMinistryRepository obsMinistryRepository;
    private final ObsPolicyDomainLinkRepository domainLinkRepository;
    private final ObsPolicyMinistryLinkRepository ministryLinkRepository;

    public ObsAffiliationServiceImpl(
            ObsDomainRepository obsDomainRepository,
            ObsMinistryRepository obsMinistryRepository,
            ObsPolicyDomainLinkRepository domainLinkRepository,
            ObsPolicyMinistryLinkRepository ministryLinkRepository) {
        this.obsDomainRepository = obsDomainRepository;
        this.obsMinistryRepository = obsMinistryRepository;
        this.domainLinkRepository = domainLinkRepository;
        this.ministryLinkRepository = ministryLinkRepository;
    }

    @Override
    public Map<String, Object> affiliationsPayload(ObsPolicy policy) {
        List<Map<String, Object>> domainItems = new ArrayList<>();
        List<ObsPolicyDomainLink> domainLinks = policy.getDomainLinks() == null
                ? List.of()
                : policy.getDomainLinks().stream()
                        .sorted(Comparator.comparingInt(l -> l.getSortOrder() == null ? 0 : l.getSortOrder()))
                        .toList();
        if (!domainLinks.isEmpty()) {
            for (ObsPolicyDomainLink link : domainLinks) {
                ObsDomain d = link.getDomain();
                if (d != null) {
                    domainItems.add(Map.of("id", d.getId(), "slug", d.getSlug(), "label", d.getLabel()));
                }
            }
        } else if (policy.getDomain() != null) {
            ObsDomain d = policy.getDomain();
            domainItems.add(Map.of("id", d.getId(), "slug", d.getSlug(), "label", d.getLabel()));
        }

        List<Map<String, Object>> ministryItems = new ArrayList<>();
        List<ObsPolicyMinistryLink> ministryLinks = policy.getMinistryLinks() == null
                ? List.of()
                : policy.getMinistryLinks().stream()
                        .sorted(Comparator.comparingInt(l -> l.getSortOrder() == null ? 0 : l.getSortOrder()))
                        .toList();
        if (!ministryLinks.isEmpty()) {
            for (ObsPolicyMinistryLink link : ministryLinks) {
                ObsMinistry m = link.getMinistry();
                if (m != null) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", m.getId());
                    row.put("slug", m.getSlug());
                    row.put("label", m.getLabel());
                    row.put("abbr", m.getAbbr());
                    ministryItems.add(row);
                }
            }
        } else if (policy.getMinistry() != null) {
            ObsMinistry m = policy.getMinistry();
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", m.getId());
            row.put("slug", m.getSlug());
            row.put("label", m.getLabel());
            row.put("abbr", m.getAbbr());
            ministryItems.add(row);
        }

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
        if (policy.getDomainLinks() != null && !policy.getDomainLinks().isEmpty()) {
            return policy.getDomainLinks().stream()
                    .sorted(Comparator.comparingInt(l -> l.getSortOrder() == null ? 0 : l.getSortOrder()))
                    .map(l -> l.getId().getDomainId())
                    .toList();
        }
        return policy.getDomainId() == null ? List.of() : List.of(policy.getDomainId());
    }

    private List<Integer> policyMinistryIds(ObsPolicy policy) {
        if (policy.getMinistryLinks() != null && !policy.getMinistryLinks().isEmpty()) {
            return policy.getMinistryLinks().stream()
                    .sorted(Comparator.comparingInt(l -> l.getSortOrder() == null ? 0 : l.getSortOrder()))
                    .map(l -> l.getId().getMinistryId())
                    .toList();
        }
        return policy.getMinistryId() == null ? List.of() : List.of(policy.getMinistryId());
    }
}
