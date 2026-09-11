package ma.gov.micepp.ims.observatoire.service.impl;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.domain.constants.ObsIndicatorStatus;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsCartographyNode;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsMinistry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDocument;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDomainLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyInterdependenceEntry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyMinistryLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRiskEntry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyStakeholderEntry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalNewsItem;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalPageContent;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsReferenceYear;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsRegion;
import ma.gov.micepp.ims.observatoire.repository.ObsCartographyNodeRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsDomainRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsMinistryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyDocumentRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyDomainLinkRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyInterdependenceEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyMinistryLinkRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRiskEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyStakeholderEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPortalNewsItemRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPortalPageContentRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsReferenceYearRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsRegionRepository;
import ma.gov.micepp.ims.observatoire.service.ObsAffiliationService;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoirePublicService;
import ma.gov.micepp.ims.observatoire.service.ObsStorageService;
import ma.gov.micepp.ims.observatoire.support.ObsPortalPages;
import ma.gov.micepp.ims.observatoire.support.ObsStaticConfig;
import ma.gov.micepp.ims.observatoire.support.ObsTextUtils;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ObsObservatoirePublicServiceImpl implements ObsObservatoirePublicService {

    private final ObsDomainRepository domainRepository;
    private final ObsMinistryRepository ministryRepository;
    private final ObsPolicyRepository policyRepository;
    private final ObsPolicyDomainLinkRepository domainLinkRepository;
    private final ObsPolicyMinistryLinkRepository ministryLinkRepository;
    private final ObsPolicyDocumentRepository documentRepository;
    private final ObsReferenceYearRepository referenceYearRepository;
    private final ObsRegionRepository regionRepository;
    private final ObsPortalNewsItemRepository newsRepository;
    private final ObsPortalPageContentRepository pageContentRepository;
    private final ObsCartographyNodeRepository cartographyNodeRepository;
    private final ObsPolicyInterdependenceEntryRepository interdependenceRepository;
    private final ObsPolicyStakeholderEntryRepository stakeholderRepository;
    private final ObsPolicyRiskEntryRepository riskRepository;
    private final ObsAffiliationService affiliationService;
    private final ObsStorageService storageService;

    public ObsObservatoirePublicServiceImpl(
            ObsDomainRepository domainRepository,
            ObsMinistryRepository ministryRepository,
            ObsPolicyRepository policyRepository,
            ObsPolicyDomainLinkRepository domainLinkRepository,
            ObsPolicyMinistryLinkRepository ministryLinkRepository,
            ObsPolicyDocumentRepository documentRepository,
            ObsReferenceYearRepository referenceYearRepository,
            ObsRegionRepository regionRepository,
            ObsPortalNewsItemRepository newsRepository,
            ObsPortalPageContentRepository pageContentRepository,
            ObsCartographyNodeRepository cartographyNodeRepository,
            ObsPolicyInterdependenceEntryRepository interdependenceRepository,
            ObsPolicyStakeholderEntryRepository stakeholderRepository,
            ObsPolicyRiskEntryRepository riskRepository,
            ObsAffiliationService affiliationService,
            ObsStorageService storageService) {
        this.domainRepository = domainRepository;
        this.ministryRepository = ministryRepository;
        this.policyRepository = policyRepository;
        this.domainLinkRepository = domainLinkRepository;
        this.ministryLinkRepository = ministryLinkRepository;
        this.documentRepository = documentRepository;
        this.referenceYearRepository = referenceYearRepository;
        this.regionRepository = regionRepository;
        this.newsRepository = newsRepository;
        this.pageContentRepository = pageContentRepository;
        this.cartographyNodeRepository = cartographyNodeRepository;
        this.interdependenceRepository = interdependenceRepository;
        this.stakeholderRepository = stakeholderRepository;
        this.riskRepository = riskRepository;
        this.affiliationService = affiliationService;
        this.storageService = storageService;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildNavigation() {
        List<Map<String, Object>> outDomains = new ArrayList<>();
        for (ObsDomain d : domainRepository.findAll().stream().sorted(Comparator.comparing(ObsDomain::getLabel)).toList()) {
            List<ObsPolicy> policies = publishedPoliciesForDomain(d.getId());
            if (policies.isEmpty()) continue;
            outDomains.add(Map.of(
                    "key", d.getSlug(),
                    "label", d.getLabel(),
                    "icon", d.getIconKey(),
                    "policies", policies.stream().map(this::policyNav).toList()));
        }
        List<Map<String, Object>> outMinistries = new ArrayList<>();
        for (ObsMinistry m : ministryRepository.findAll().stream().sorted(Comparator.comparing(ObsMinistry::getLabel)).toList()) {
            List<ObsPolicy> policies = publishedPoliciesForMinistry(m.getId());
            if (policies.isEmpty()) continue;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("key", m.getSlug());
            row.put("abbr", m.getAbbr());
            row.put("label", m.getLabel());
            row.put("icon", m.getIconKey());
            row.put("dashboardScope", "ministry");
            row.put("policies", policies.stream().map(this::policyNav).toList());
            outMinistries.add(row);
        }
        return Map.of("domains", outDomains, "ministries", outMinistries);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildPortalStats() {
        long policies = policyRepository.countByWorkflowStatus(ObsIndicatorStatus.PUBLISHED);
        long ministries = ministryRepository.count();
        long domains = domainRepository.count();
        long documents = documentRepository.countPublishedDocuments();
        return Map.of(
                "policiesCount", policies,
                "ministriesCount", ministries,
                "domainsCount", domains,
                "analysisToolsCount", ObsStaticConfig.PORTAL_ANALYSIS_TOOLS_COUNT,
                "documentsCount", documents);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildPortalDomains() {
        List<Map<String, Object>> out = new ArrayList<>();
        for (ObsDomain d : domainRepository.findAll().stream().sorted(Comparator.comparing(ObsDomain::getLabel)).toList()) {
            List<ObsPolicy> policies = publishedPoliciesForDomain(d.getId());
            if (policies.isEmpty()) continue;
            out.add(Map.of(
                    "slug", d.getSlug(),
                    "label", d.getLabel(),
                    "description", ObsTextUtils.strip(d.getIntroShort()),
                    "icon", d.getIconKey(),
                    "firstPolicySlug", policies.get(0).getSlug()));
        }
        return Map.of("domains", out, "count", out.size());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildPortalPoliciesPreview() {
        List<ObsPolicy> policies = policyRepository.findAll().stream()
                .filter(p -> ObsIndicatorStatus.PUBLISHED.equals(p.getWorkflowStatus()))
                .sorted(Comparator.comparing(ObsPolicy::getTitle))
                .limit(ObsStaticConfig.PORTAL_POLICIES_PREVIEW_LIMIT)
                .toList();
        List<Map<String, Object>> items = new ArrayList<>();
        for (ObsPolicy p : policies) {
            Map<String, Object> aff = affiliationService.affiliationsPayload(p);
            items.add(Map.of(
                    "slug", p.getSlug(),
                    "title", p.getTitle(),
                    "href", policyPortalHref(aff, p.getSlug()),
                    "description", previewDescription(p),
                    "kpis", previewKpis(p)));
        }
        return Map.of("items", items);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> listPublicNews() {
        List<Map<String, Object>> items =
                newsRepository.findAllByOrderByPublishedOnDesc().stream().map(this::serializePublicNews).toList();
        return Map.of("items", items, "count", items.size());
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listReferenceYears() {
        return referenceYearRepository.findAllByOrderByYearDesc().stream().map(this::yearRow).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listRegions() {
        return regionRepository.findAllByOrderBySortOrderAscIdAsc().stream().map(this::regionRow).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getPublicPolicyBundle(String slug, Integer year) {
        ObsPolicy policy = policyRepository.findBySlug(slug).orElse(null);
        if (policy == null || !ObsIndicatorStatus.PUBLISHED.equals(policy.getWorkflowStatus())) {
            return null;
        }
        return assemblePreviewBundle(policy, year);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildCartographyPayload() {
        Map<String, Object> staticCfg = ObsStaticConfig.cartographyStatic();
        String rootLabel = String.valueOf(staticCfg.get("root_label"));
        String rootColor = String.valueOf(staticCfg.get("root_color_hex"));
        Map<String, Object> portalConfig = getPageContent("cartographie");

        List<Integer> domainIds = cartographyNodeRepository.findDomainIdsWithRootNodes();
        List<Map<String, Object>> domainNodes = new ArrayList<>();
        List<Map<String, Object>> domainOptions = new ArrayList<>();
        Map<String, Object> statsByDomain = new LinkedHashMap<>();

        for (Integer domainId : domainIds) {
            ObsDomain d = domainRepository.findById(domainId).orElse(null);
            if (d == null) {
                continue;
            }
            List<ObsCartographyNode> nodes = cartographyNodeRepository.findByObsDomainIdOrderByIdAsc(domainId);
            List<Map<String, Object>> treeNodes = serializeNodeTree(nodes);
            if (treeNodes.isEmpty()) {
                continue;
            }
            String slug = d.getSlug();
            Map<String, Object> domainNode = new LinkedHashMap<>();
            domainNode.put("id", slug);
            domainNode.put("slug", slug);
            domainNode.put("obsDomainId", d.getId());
            domainNode.put("label", d.getLabel());
            domainNode.put("children", treeNodes);
            domainNodes.add(domainNode);
            domainOptions.add(Map.of("id", slug, "slug", slug, "label", d.getLabel(), "obsDomainId", d.getId()));
            statsByDomain.put(slug, Map.of("levelCounts", countLevelCounts(treeNodes)));
        }

        String defaultDomainId = domainOptions.isEmpty() ? null : String.valueOf(domainOptions.get(0).get("id"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> defaultLevelCounts = defaultDomainId != null
                ? (List<Map<String, Object>>) ((Map<String, Object>) statsByDomain.get(defaultDomainId)).get("levelCounts")
                : List.of();

        List<Map<String, Object>> branchSummaries = new ArrayList<>();
        for (Map<String, Object> dn : domainNodes) {
            @SuppressWarnings("unchecked")
            Map<String, Object> domainStats =
                    (Map<String, Object>) statsByDomain.getOrDefault(dn.get("slug"), Map.of("levelCounts", List.of()));
            branchSummaries.add(Map.of("domainLabel", dn.get("label"), "levelCounts", domainStats.get("levelCounts")));
        }

        Map<String, Object> tree = new LinkedHashMap<>();
        tree.put("id", "root");
        tree.put("label", rootLabel);
        tree.put("color", rootColor);
        tree.put("children", domainNodes);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("config", portalConfig.isEmpty() ? staticCfg : portalConfig);
        out.put("stats", Map.of("levelCounts", defaultLevelCounts));
        out.put("statsByDomain", statsByDomain);
        out.put("tree", tree);
        out.put("domainOptions", domainOptions);
        out.put("defaultDomainId", defaultDomainId);
        out.put("branchSummaries", branchSummaries);
        return out;
    }

    private List<Map<String, Object>> countLevelCounts(List<Map<String, Object>> rootNodes) {
        Map<Integer, Integer> counts = new LinkedHashMap<>();
        countLevelsRecursive(rootNodes, 1, counts);
        if (counts.isEmpty()) {
            return List.of();
        }
        int max = counts.keySet().stream().max(Integer::compareTo).orElse(1);
        List<Map<String, Object>> out = new ArrayList<>();
        for (int lvl = 1; lvl <= max; lvl++) {
            out.add(Map.of("level", lvl, "count", counts.getOrDefault(lvl, 0)));
        }
        return out;
    }

    @SuppressWarnings("unchecked")
    private void countLevelsRecursive(List<Map<String, Object>> nodes, int depth, Map<Integer, Integer> counts) {
        for (Map<String, Object> node : nodes) {
            counts.merge(depth, 1, Integer::sum);
            countLevelsRecursive((List<Map<String, Object>>) node.getOrDefault("children", List.of()), depth + 1, counts);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildInterdependenceNavigation() {
        return matrixNavigation(interdependenceRepository.findAll().stream()
                .map(ObsPolicyInterdependenceEntry::getObsPolicyId).collect(Collectors.toSet()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildInterdependenceMatrix(String policyKey) {
        ObsPolicy policy = resolvePolicyByKey(policyKey);
        if (policy == null || !ObsIndicatorStatus.PUBLISHED.equals(policy.getWorkflowStatus())) {
            return null;
        }
        List<Map<String, Object>> entries = interdependenceRepository.findByObsPolicyIdOrderBySortOrderAsc(policy.getId())
                .stream().map(this::interdependenceRow).toList();
        if (entries.isEmpty()) {
            return null;
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policyId", policy.getId());
        out.put("policySlug", policy.getSlug());
        out.put("policyTitle", policy.getTitle());
        out.put("entries", entries);
        out.put("source", "cms");
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildStakeholderNavigation() {
        return matrixNavigation(stakeholderRepository.findAll().stream()
                .map(ObsPolicyStakeholderEntry::getObsPolicyId).collect(Collectors.toSet()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildStakeholderMatrix(String policyKey) {
        ObsPolicy policy = resolvePolicyByKey(policyKey);
        if (policy == null || !ObsIndicatorStatus.PUBLISHED.equals(policy.getWorkflowStatus())) {
            return null;
        }
        List<Map<String, Object>> entries = stakeholderRepository.findByObsPolicyIdOrderBySortOrderAsc(policy.getId())
                .stream().map(this::stakeholderRow).toList();
        if (entries.isEmpty()) {
            return null;
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policyId", policy.getId());
        out.put("policySlug", policy.getSlug());
        out.put("policyTitle", policy.getTitle());
        out.put("entries", entries);
        out.put("source", "cms");
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildRiskNavigation() {
        return matrixNavigation(riskRepository.findAll().stream()
                .map(ObsPolicyRiskEntry::getObsPolicyId).collect(Collectors.toSet()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildRiskMatrix(String policyKey) {
        ObsPolicy policy = resolvePolicyByKey(policyKey);
        if (policy == null || !ObsIndicatorStatus.PUBLISHED.equals(policy.getWorkflowStatus())) {
            return null;
        }
        List<Map<String, Object>> entries = riskRepository.findByObsPolicyIdOrderBySortOrderAsc(policy.getId())
                .stream().map(this::riskRow).toList();
        if (entries.isEmpty()) {
            return null;
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policyId", policy.getId());
        out.put("policySlug", policy.getSlug());
        out.put("policyTitle", policy.getTitle());
        out.put("entries", entries);
        out.put("source", "cms");
        return out;
    }

    private ObsPolicy resolvePolicyByKey(String policyKey) {
        if (policyKey == null || policyKey.isBlank()) {
            return null;
        }
        return policyRepository.findBySlug(policyKey).orElseGet(() -> {
            try {
                return policyRepository.findById(Integer.parseInt(policyKey)).orElse(null);
            } catch (NumberFormatException ex) {
                return null;
            }
        });
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getAllPageContent() {
        Map<String, Object> out = new LinkedHashMap<>();
        for (String key : ObsPortalPages.KEYS) {
            out.put(key, pageContentBody(key));
        }
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getPageContent(String pageKey) {
        if (!ObsPortalPages.isValid(pageKey)) {
            throw new NotFoundException("Page introuvable");
        }
        return pageContentBody(pageKey);
    }

    @Override
    public Resource resolvePortalAsset(String path) {
        return storageService.loadAsResource(path);
    }

    @Override
    @Transactional(readOnly = true)
    public Resource resolveNewsImage(Integer itemId) {
        ObsPortalNewsItem item = newsRepository.findById(itemId).orElseThrow(() -> new NotFoundException("Image introuvable"));
        if (!ObsTextUtils.hasText(item.getImagePath())) {
            throw new NotFoundException("Image introuvable");
        }
        return storageService.loadAsResource(item.getImagePath());
    }

    @Override
    @Transactional(readOnly = true)
    public Resource resolveNewsDocument(Integer itemId) {
        ObsPortalNewsItem item = newsRepository.findById(itemId).orElseThrow(() -> new NotFoundException("Document introuvable"));
        if (!"document".equals(item.getResourceType()) || !ObsTextUtils.hasText(item.getDocumentPath())) {
            throw new NotFoundException("Document introuvable");
        }
        return storageService.loadAsResource(item.getDocumentPath());
    }

    @Override
    @Transactional(readOnly = true)
    public Resource resolvePolicyDocumentFile(Integer documentId) {
        ObsPolicyDocument doc = documentRepository.findById(documentId).orElseThrow(() -> new NotFoundException("Document introuvable"));
        if (!"pdf".equalsIgnoreCase(doc.getSourceType()) || !ObsTextUtils.hasText(doc.getFilePath())) {
            throw new NotFoundException("Document introuvable");
        }
        ObsPolicy policy = doc.getPolicy();
        if (policy == null) {
            throw new NotFoundException("Document introuvable");
        }
        return storageService.loadAsResource(doc.getFilePath());
    }

    @Override
    public Map<String, Object> assemblePreviewBundle(ObsPolicy policy, Integer year) {
        Map<String, Object> aff = affiliationService.affiliationsPayload(policy);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policy", Map.of(
                "id", policy.getSlug(),
                "slug", policy.getSlug(),
                "title", policy.getTitle(),
                "context", ObsTextUtils.hasText(policy.getPolicyContextPlain()) ? policy.getPolicyContextPlain() : null,
                "strategicHorizon", ObsTextUtils.hasText(policy.getStrategicHorizon()) ? policy.getStrategicHorizon().strip() : null));
        out.put("domain", domainDto(aff));
        out.put("ministry", ministryDto(aff));
        out.put("domains", aff.get("domains"));
        out.put("ministries", aff.get("ministries"));
        out.put("indicator", Map.of("label", policy.getTitle(), "referenceYear", year != null ? year : 2024));
        out.put("visibility", Map.of("hero", true));
        out.put("regionalWorkspace", null);
        out.put("displayProfile", policy.getDisplayProfile());
        out.put("documents", List.of());
        out.put("workflow_status", policy.getWorkflowStatus());
        out.put("rejection_reason", policy.getRejectionReason());
        return out;
    }

    private Map<String, Object> pageContentBody(String pageKey) {
        return pageContentRepository.findByPageKey(pageKey)
                .map(ObsPortalPageContent::getContentJson)
                .orElseGet(HashMap::new);
    }

    private Map<String, Object> matrixNavigation(java.util.Set<Integer> policyIds) {
        List<Map<String, Object>> policies = policyIds.stream()
                .map(policyRepository::findById)
                .filter(java.util.Optional::isPresent)
                .map(java.util.Optional::get)
                .filter(p -> ObsIndicatorStatus.PUBLISHED.equals(p.getWorkflowStatus()))
                .sorted(Comparator.comparing(ObsPolicy::getTitle))
                .map(p -> Map.<String, Object>of("key", p.getSlug(), "title", p.getTitle()))
                .toList();
        return Map.of("policies", policies);
    }

    private List<ObsPolicy> publishedPoliciesForDomain(Integer domainId) {
        return domainLinkRepository.findByIdDomainIdOrderBySortOrderAsc(domainId).stream()
                .map(ObsPolicyDomainLink::getPolicy)
                .filter(p -> p != null && ObsIndicatorStatus.PUBLISHED.equals(p.getWorkflowStatus()))
                .sorted(Comparator.comparing(ObsPolicy::getTitle))
                .toList();
    }

    private List<ObsPolicy> publishedPoliciesForMinistry(Integer ministryId) {
        return ministryLinkRepository.findByIdMinistryIdOrderBySortOrderAsc(ministryId).stream()
                .map(ObsPolicyMinistryLink::getPolicy)
                .filter(p -> p != null && ObsIndicatorStatus.PUBLISHED.equals(p.getWorkflowStatus()))
                .sorted(Comparator.comparing(ObsPolicy::getTitle))
                .toList();
    }

    private Map<String, Object> policyNav(ObsPolicy p) {
        return Map.of("id", p.getSlug(), "slug", p.getSlug(), "title", p.getTitle());
    }

    private String policyPortalHref(Map<String, Object> aff, String slug) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> domains = (List<Map<String, Object>>) aff.get("domains");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> ministries = (List<Map<String, Object>>) aff.get("ministries");
        if (domains != null && !domains.isEmpty()) {
            return "/politiques/domaines/" + domains.get(0).get("slug") + "/" + slug;
        }
        if (ministries != null && !ministries.isEmpty()) {
            return "/politiques/ministeres/" + ministries.get(0).get("slug") + "/" + slug;
        }
        return "/politiques/domaines/" + slug;
    }

    private String previewDescription(ObsPolicy policy) {
        if (ObsTextUtils.hasText(policy.getPolicyContextPlain())) {
            String t = policy.getPolicyContextPlain();
            return t.length() > 160 ? t.substring(0, 157) + "..." : t;
        }
        return "";
    }

    private List<Map<String, Object>> previewKpis(ObsPolicy policy) {
        return List.of();
    }

    private Map<String, Object> serializePublicNews(ObsPortalNewsItem item) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", item.getId());
        row.put("title", item.getTitle());
        row.put("publishedOn", item.getPublishedOn() != null ? item.getPublishedOn().toString() : null);
        row.put("dateLabel", item.getPublishedOn() != null ? item.getPublishedOn().toString() : "");
        row.put("imageUrl", "/api/obs/public/news/" + item.getId() + "/image");
        row.put("resourceType", item.getResourceType());
        row.put("href", "document".equals(item.getResourceType()) && ObsTextUtils.hasText(item.getDocumentPath())
                ? "/api/obs/public/news/" + item.getId() + "/document" : (item.getExternalUrl() != null ? item.getExternalUrl() : "#"));
        row.put("openInNewTab", "link".equals(item.getResourceType()));
        return row;
    }

    private Map<String, Object> yearRow(ObsReferenceYear r) {
        return Map.of("id", r.getId(), "year", r.getYear(), "is_default", Boolean.TRUE.equals(r.getIsDefault()));
    }

    private Map<String, Object> regionRow(ObsRegion r) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", r.getId());
        row.put("slug", r.getSlug());
        row.put("mapKey", r.getMapKey());
        row.put("label", r.getLabel());
        return row;
    }

    private List<Map<String, Object>> serializeNodeTree(List<ObsCartographyNode> nodes) {
        Map<Integer, List<ObsCartographyNode>> byParent = nodes.stream()
                .collect(Collectors.groupingBy(n -> n.getParentId() == null ? -1 : n.getParentId()));
        return buildChildren(byParent, -1);
    }

    private List<Map<String, Object>> buildChildren(Map<Integer, List<ObsCartographyNode>> byParent, int parentKey) {
        return byParent.getOrDefault(parentKey, List.of()).stream().sorted(Comparator.comparing(ObsCartographyNode::getId)).map(n -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", "node-" + n.getId());
            m.put("nodeId", n.getId());
            m.put("label", n.getLabel());
            m.put("description", n.getDescription());
            m.put("children", buildChildren(byParent, n.getId()));
            return m;
        }).toList();
    }

    private Map<String, Object> domainDto(Map<String, Object> aff) {
        @SuppressWarnings("unchecked")
        Map<String, Object> d = (Map<String, Object>) aff.get("domain");
        if (d == null) return null;
        return Map.of("key", d.get("slug"), "label", d.get("label"), "icon", "folder", "dashboardScope", "domain");
    }

    private Map<String, Object> ministryDto(Map<String, Object> aff) {
        @SuppressWarnings("unchecked")
        Map<String, Object> m = (Map<String, Object>) aff.get("ministry");
        if (m == null) return null;
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("key", m.get("slug"));
        row.put("abbr", m.get("abbr"));
        row.put("label", m.get("label"));
        row.put("icon", "account_balance");
        row.put("dashboardScope", "ministry");
        return row;
    }

    private Map<String, Object> interdependenceRow(ObsPolicyInterdependenceEntry e) {
        return Map.of("id", e.getId(), "label", e.getLabel(), "department", e.getDepartment(),
                "linkType", e.getLinkType(), "description", e.getDescription(), "sortOrder", e.getSortOrder());
    }

    private Map<String, Object> stakeholderRow(ObsPolicyStakeholderEntry e) {
        return Map.of("id", e.getId(), "ringLevel", e.getRingLevel(), "actorCode", e.getActorCode(),
                "description", e.getDescription(), "sortOrder", e.getSortOrder());
    }

    private Map<String, Object> riskRow(ObsPolicyRiskEntry e) {
        return Map.of("id", e.getId(), "title", e.getTitle(), "impact", e.getImpact(),
                "probability", e.getProbability(), "description", e.getDescription(), "sortOrder", e.getSortOrder());
    }
}
