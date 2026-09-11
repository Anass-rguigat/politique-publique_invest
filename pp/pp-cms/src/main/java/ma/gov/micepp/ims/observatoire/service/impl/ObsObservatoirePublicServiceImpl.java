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
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsCartographyNode;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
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
import ma.gov.micepp.ims.observatoire.client.CncppPublishedMatrixClient;
import ma.gov.micepp.ims.observatoire.service.ObsAffiliationService;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoirePublicService;
import ma.gov.micepp.ims.observatoire.service.ObsPolicyContentService;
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
    private final DepartmentRepository departmentRepository;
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
    private final ObsPolicyContentService policyContentService;
    private final CncppPublishedMatrixClient cncppPublishedMatrixClient;

    public ObsObservatoirePublicServiceImpl(
            ObsDomainRepository domainRepository,
            DepartmentRepository departmentRepository,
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
            ObsStorageService storageService,
            ObsPolicyContentService policyContentService,
            CncppPublishedMatrixClient cncppPublishedMatrixClient) {
        this.domainRepository = domainRepository;
        this.departmentRepository = departmentRepository;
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
        this.policyContentService = policyContentService;
        this.cncppPublishedMatrixClient = cncppPublishedMatrixClient;
    }

    @Override
    @Transactional
    public Map<String, Object> buildNavigation() {
        repairPublishedAffiliations();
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
        for (Department dept : departmentRepository.findByArchivedFalseOrderByNameAsc()) {
            List<ObsPolicy> policies = publishedPoliciesForDepartment(dept.getId());
            if (policies.isEmpty()) continue;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("key", ma.gov.micepp.ims.observatoire.support.ObsDepartmentPortal.slug(dept));
            row.put("abbr", dept.getAbbr());
            row.put("label", dept.getName());
            row.put("icon", "account_balance");
            row.put("dashboardScope", "ministry");
            row.put("policies", policies.stream().map(this::policyNav).toList());
            outMinistries.add(row);
        }
        return Map.of("domains", outDomains, "ministries", outMinistries);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildPortalStats() {
        java.util.Set<Integer> politiqueIds = new java.util.LinkedHashSet<>();
        java.util.Set<Integer> ministryIds = new java.util.LinkedHashSet<>();
        java.util.Set<Integer> domainIds = new java.util.LinkedHashSet<>();
        long resources = 0L;
        for (ObsPolicy published : policyRepository.findByWorkflowStatus(ObsIndicatorStatus.PUBLISHED)) {
            if (published.getPolitiquePubliqueId() != null) {
                politiqueIds.add(published.getPolitiquePubliqueId());
            }
            Map<String, Object> aff = affiliationService.affiliationsPayload(published);
            addNumericIds(domainIds, aff.get("domain_ids"));
            addNumericIds(ministryIds, aff.get("ministry_ids"));
            if (published.getDomainId() != null) {
                domainIds.add(published.getDomainId());
            }
            if (published.getDepartmentId() != null) {
                ministryIds.add(published.getDepartmentId());
            }
            for (ObsPolicyDocument doc : documentRepository.findByPolicyIdOrderByIdAsc(published.getId())) {
                boolean hasFile = ObsTextUtils.hasText(doc.getFilePath()) || ObsTextUtils.hasText(doc.getFileName());
                boolean hasUrl = ObsTextUtils.hasText(doc.getUrl());
                if (hasFile) {
                    resources++;
                }
                if (hasUrl) {
                    resources++;
                }
                if (!hasFile && !hasUrl) {
                    resources++;
                }
            }
        }
        return Map.of(
                "policiesCount", (long) politiqueIds.size(),
                "ministriesCount", (long) ministryIds.size(),
                "domainsCount", (long) domainIds.size(),
                "analysisToolsCount", ObsStaticConfig.PORTAL_ANALYSIS_TOOLS_COUNT,
                "documentsCount", resources);
    }

    @Override
    @Transactional
    public Map<String, Object> buildPortalDomains() {
        repairPublishedAffiliations();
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
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("slug", p.getSlug());
            row.put("title", p.getTitle());
            row.put("href", policyPortalHref(aff, p.getSlug()));
            row.put("description", previewDescription(p));
            List<Map<String, Object>> kpis = previewKpis(p);
            row.put("kpis", kpis);
            row.put("indicators", kpis);
            row.put("ministryLabel", affiliationLabel(aff.get("ministry")));
            row.put("tag", affiliationLabel(aff.get("domain")));
            row.put("strategicHorizon", p.getStrategicHorizon() == null ? "" : p.getStrategicHorizon());
            items.add(row);
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("items", items);
        out.put("policies", items);
        out.put("count", items.size());
        return out;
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
        Map<String, Object> portalConfig = overlayCartographyConfig(getPageContent("cartographie"));
        String rootLabel = String.valueOf(portalConfig.getOrDefault("root_label", "INVESTISSEMENT"));
        String rootColor = String.valueOf(portalConfig.getOrDefault("root_color_hex", "#18181b"));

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
        out.put("config", portalConfig);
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
        Map<String, Object> nav = matrixNavigation(
                interdependenceRepository.findAll().stream()
                        .map(ObsPolicyInterdependenceEntry::getObsPolicyId)
                        .collect(Collectors.toSet()),
                "interdependances");
        mergeCncppNavigation(nav, "interdependances");
        return nav;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildInterdependenceMatrix(String policyKey) {
        if (isCncppPolicyKey(policyKey)) {
            return cncppPublishedMatrixClient.get("interdependances", policyKey);
        }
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
        Map<String, Object> nav = matrixNavigation(
                stakeholderRepository.findAll().stream()
                        .map(ObsPolicyStakeholderEntry::getObsPolicyId)
                        .collect(Collectors.toSet()),
                "parties-prenantes");
        mergeCncppNavigation(nav, "parties-prenantes");
        return nav;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildStakeholderMatrix(String policyKey) {
        if (isCncppPolicyKey(policyKey)) {
            return cncppPublishedMatrixClient.get("parties-prenantes", policyKey);
        }
        ObsPolicy policy = resolvePolicyByKey(policyKey);
        if (policy == null || !ObsIndicatorStatus.PUBLISHED.equals(policy.getWorkflowStatus())) {
            return null;
        }
        List<ObsPolicyStakeholderEntry> rows =
                stakeholderRepository.findByObsPolicyIdOrderBySortOrderAsc(policy.getId());
        if (rows.isEmpty()) {
            return null;
        }
        List<String> r1 = new ArrayList<>();
        List<String> r2 = new ArrayList<>();
        List<String> r3 = new ArrayList<>();
        List<String> r4 = new ArrayList<>();
        Map<String, Object> actorDescriptions = new LinkedHashMap<>();
        for (ObsPolicyStakeholderEntry e : rows) {
            String name = e.getActorCode() == null ? "" : e.getActorCode().trim();
            if (name.isEmpty()) continue;
            int ring = e.getRingLevel() == null ? 0 : e.getRingLevel();
            if (ring == 1) r1.add(name);
            else if (ring == 2) r2.add(name);
            else if (ring == 3) r3.add(name);
            else if (ring == 4) r4.add(name);
            if (e.getDescription() != null && !e.getDescription().isBlank()) {
                actorDescriptions.put(name, e.getDescription());
            }
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policyId", policy.getId());
        out.put("policySlug", policy.getSlug());
        out.put("policyTitle", policy.getTitle());
        out.put("primarie", r1);
        out.put("secondaire", r2);
        out.put("tertiaire", r3);
        out.put("outer", r4);
        out.put("actorDescriptions", actorDescriptions);
        out.put("source", "cms");
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildRiskNavigation() {
        Map<String, Object> nav = matrixNavigation(
                riskRepository.findAll().stream()
                        .map(ObsPolicyRiskEntry::getObsPolicyId)
                        .collect(Collectors.toSet()),
                "risques");
        mergeCncppNavigation(nav, "risques");
        return nav;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildRiskMatrix(String policyKey) {
        if (isCncppPolicyKey(policyKey)) {
            return cncppPublishedMatrixClient.get("risques", policyKey);
        }
        ObsPolicy policy = resolvePolicyByKey(policyKey);
        if (policy == null || !ObsIndicatorStatus.PUBLISHED.equals(policy.getWorkflowStatus())) {
            return null;
        }
        List<Map<String, Object>> risks = riskRepository.findByObsPolicyIdOrderBySortOrderAsc(policy.getId())
                .stream().map(this::riskRow).toList();
        if (risks.isEmpty()) {
            return null;
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policyId", policy.getId());
        out.put("policySlug", policy.getSlug());
        out.put("policyTitle", policy.getTitle());
        out.put("risks", risks);
        out.put("entries", risks);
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
        Map<String, Object> policyDto = new LinkedHashMap<>();
        policyDto.put("id", policy.getSlug());
        policyDto.put("slug", policy.getSlug());
        policyDto.put("title", policy.getTitle());
        policyDto.put(
                "context",
                ObsTextUtils.hasText(policy.getPolicyContextPlain()) ? policy.getPolicyContextPlain() : null);
        policyDto.put(
                "strategicHorizon",
                ObsTextUtils.hasText(policy.getStrategicHorizon()) ? policy.getStrategicHorizon().strip() : null);

        Map<String, Object> indicator = policyContentService.buildPreviewIndicator(policy, year);
        if (aff.get("domains") instanceof List<?> domains && !domains.isEmpty() && domains.get(0) instanceof Map<?, ?> d) {
            if (indicator.get("domain") == null && d.get("label") != null) {
                indicator.put("parentLabel", String.valueOf(d.get("label")));
            }
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("policy", policyDto);
        out.put("domain", domainDto(aff));
        out.put("ministry", ministryDto(aff));
        out.put("domains", aff.get("domains"));
        out.put("ministries", aff.get("ministries"));
        out.put("indicator", indicator);
        out.put("visibility", policyContentService.buildPreviewVisibility(indicator));
        out.put("regionalWorkspace", policyContentService.buildRegionalWorkspace(policy, year));
        out.put("displayProfile", policy.getDisplayProfile());
        out.put("documents", policyContentService.buildPreviewDocuments(policy));
        out.put("workflow_status", policy.getWorkflowStatus());
        out.put("rejection_reason", policy.getRejectionReason());
        out.put("available_years", policyContentService.collectUsedYears(policy));
        return out;
    }

    private static Map<String, Object> overlayCartographyConfig(Map<String, Object> portalConfig) {
        Map<String, Object> config = new LinkedHashMap<>(ObsStaticConfig.cartographyStatic());
        if (portalConfig != null) {
            for (Map.Entry<String, Object> e : portalConfig.entrySet()) {
                if (e.getValue() == null) continue;
                if (e.getValue() instanceof String s && s.isBlank()) continue;
                config.put(e.getKey(), e.getValue());
            }
        }
        aliasCartographyKey(config, "hero_title", "heroTitle");
        aliasCartographyKey(config, "hero_description", "heroDescription");
        aliasCartographyKey(config, "map_title", "mapTitle");
        aliasCartographyKey(config, "map_description", "mapDescription");
        aliasCartographyKey(config, "root_label", "rootLabel");
        aliasCartographyKey(config, "root_color_hex", "rootColor");
        return config;
    }

    private static void aliasCartographyKey(Map<String, Object> config, String snake, String camel) {
        Object value = config.get(snake);
        if (value == null) return;
        if (value instanceof String s && s.isBlank()) return;
        config.put(camel, value);
    }

    private Map<String, Object> pageContentBody(String pageKey) {
        Map<String, Object> raw = pageContentRepository.findByPageKey(pageKey)
                .map(ObsPortalPageContent::getContentJson)
                .orElseGet(HashMap::new);
        Map<String, Object> content = raw == null ? new HashMap<>() : new LinkedHashMap<>(raw);
        liftLegacyAsset(content, "hero_background_path", "hero", "background_image");
        liftLegacyAsset(content, "elearning_background_path", "elearning", "background_image");
        return content;
    }

    @SuppressWarnings("unchecked")
    private static void liftLegacyAsset(Map<String, Object> content, String rootKey, String section, String nestedKey) {
        Object path = content.get(rootKey);
        if (path == null || String.valueOf(path).isBlank()) return;
        Object nestedRaw = content.get(section);
        Map<String, Object> nested = nestedRaw instanceof Map<?, ?> map
                ? new LinkedHashMap<>((Map<String, Object>) map)
                : new LinkedHashMap<>();
        if (nested.get(nestedKey) == null || String.valueOf(nested.get(nestedKey)).isBlank()) {
            nested.put(nestedKey, path);
            content.put(section, nested);
        }
    }

    private Map<String, Object> matrixNavigation(java.util.Set<Integer> policyIds, String pageKey) {
        Map<Integer, ObsPolicy> published = new LinkedHashMap<>();
        for (Integer policyId : policyIds) {
            if (policyId == null) continue;
            policyRepository.findById(policyId).ifPresent(p -> {
                if (isPublished(p)) published.put(p.getId(), p);
            });
        }
        Map<Integer, Map<String, Object>> domainsById = new LinkedHashMap<>();
        for (ObsPolicy policy : published.values()) {
            Map<String, Object> aff = affiliationService.affiliationsPayload(policy);
            List<?> domainItems = aff.get("domains") instanceof List<?> list ? list : List.of();
            if (domainItems.isEmpty()) {
                attachPolicyToDomain(domainsById, fallbackUnassignedDomain(), policy);
                continue;
            }
            for (Object item : domainItems) {
                if (!(item instanceof Map<?, ?> domain)) continue;
                attachPolicyToDomain(domainsById, domain, policy);
            }
        }
        List<Map<String, Object>> domains = new ArrayList<>(domainsById.values());
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("domains", domains);
        out.put("defaultDomainId", domains.isEmpty() ? null : domains.get(0).get("id"));
        out.put("config", overlayToolPageConfig(pageKey));
        return out;
    }

    @SuppressWarnings("unchecked")
    private static void attachPolicyToDomain(
            Map<Integer, Map<String, Object>> domainsById, Map<?, ?> domain, ObsPolicy policy) {
        Object rawId = domain.get("id");
        if (rawId == null) return;
        Integer domainId = rawId instanceof Number n ? n.intValue() : Integer.parseInt(String.valueOf(rawId));
        Map<String, Object> row = domainsById.computeIfAbsent(domainId, id -> {
            Map<String, Object> created = new LinkedHashMap<>();
            created.put("id", domain.get("id"));
            created.put("slug", domain.get("slug"));
            created.put("label", domain.get("label"));
            created.put("policies", new ArrayList<Map<String, Object>>());
            return created;
        });
        List<Map<String, Object>> policies = (List<Map<String, Object>>) row.get("policies");
        boolean exists = policies.stream().anyMatch(p -> String.valueOf(policy.getId()).equals(String.valueOf(p.get("id"))));
        if (exists) return;
        Map<String, Object> policyRow = new LinkedHashMap<>();
        policyRow.put("id", policy.getId());
        policyRow.put("key", policy.getSlug());
        policyRow.put("slug", policy.getSlug());
        policyRow.put("title", policy.getTitle());
        policies.add(policyRow);
    }

    private static boolean isCncppPolicyKey(String policyKey) {
        return policyKey != null && policyKey.strip().startsWith("cncpp-");
    }

    @SuppressWarnings("unchecked")
    private void mergeCncppNavigation(Map<String, Object> nav, String kind) {
        List<Map<String, Object>> items = cncppPublishedMatrixClient.list(kind);
        if (items.isEmpty()) {
            return;
        }
        Object rawDomains = nav.get("domains");
        List<Map<String, Object>> domains =
                rawDomains instanceof List<?> list ? (List<Map<String, Object>>) list : new ArrayList<>();
        Map<Integer, Map<String, Object>> domainsById = new LinkedHashMap<>();
        for (Map<String, Object> domain : domains) {
            Object rawId = domain.get("id");
            if (rawId == null) continue;
            Integer domainId = rawId instanceof Number n ? n.intValue() : Integer.parseInt(String.valueOf(rawId));
            domainsById.put(domainId, domain);
        }
        for (Map<String, Object> item : items) {
            attachCncppPolicy(domainsById, item);
        }
        List<Map<String, Object>> merged = new ArrayList<>(domainsById.values());
        nav.put("domains", merged);
        if (nav.get("defaultDomainId") == null && !merged.isEmpty()) {
            nav.put("defaultDomainId", merged.get(0).get("id"));
        }
    }

    @SuppressWarnings("unchecked")
    private static void attachCncppPolicy(Map<Integer, Map<String, Object>> domainsById, Map<String, Object> item) {
        Object rawId = item.get("domainId");
        Integer domainId = 0;
        if (rawId instanceof Number n) {
            domainId = n.intValue();
        } else if (rawId != null && !String.valueOf(rawId).isBlank()) {
            try {
                domainId = Integer.parseInt(String.valueOf(rawId));
            } catch (NumberFormatException ignored) {
                domainId = 0;
            }
        }
        final Integer resolvedDomainId = domainId;
        Map<String, Object> row = domainsById.computeIfAbsent(resolvedDomainId, id -> {
            Map<String, Object> created = new LinkedHashMap<>();
            created.put("id", item.getOrDefault("domainId", 0));
            created.put("slug", item.getOrDefault("domainSlug", "autres"));
            created.put("label", item.getOrDefault("domainLabel", "Autres"));
            created.put("policies", new ArrayList<Map<String, Object>>());
            return created;
        });
        List<Map<String, Object>> policies = (List<Map<String, Object>>) row.get("policies");
        String policyId = String.valueOf(item.getOrDefault("id", item.get("policyKey")));
        boolean exists = policies.stream().anyMatch(p -> policyId.equals(String.valueOf(p.get("id"))));
        if (exists) {
            return;
        }
        Map<String, Object> policyRow = new LinkedHashMap<>();
        policyRow.put("id", policyId);
        policyRow.put("key", policyId);
        policyRow.put("slug", policyId);
        policyRow.put("title", item.getOrDefault("policyTitle", "Politique publique"));
        policyRow.put("source", "cncpp");
        policies.add(policyRow);
    }

    private static Map<String, Object> fallbackUnassignedDomain() {
        Map<String, Object> domain = new LinkedHashMap<>();
        domain.put("id", 0);
        domain.put("slug", "autres");
        domain.put("label", "Autres");
        return domain;
    }

    private Map<String, Object> overlayToolPageConfig(String pageKey) {
        Map<String, Object> config = new LinkedHashMap<>(getPageContent(pageKey));
        aliasCartographyKey(config, "hero_title", "heroTitle");
        aliasCartographyKey(config, "hero_description", "heroDescription");
        aliasCartographyKey(config, "matrix_title", "matrixTitle");
        aliasCartographyKey(config, "matrix_description", "matrixDescription");
        aliasCartographyKey(config, "chart_title", "chartTitle");
        aliasCartographyKey(config, "chart_description", "chartDescription");
        aliasCartographyKey(config, "intervention_levels", "interventionLevels");
        return config;
    }

    private List<ObsPolicy> publishedPoliciesForDomain(Integer domainId) {
        Map<Integer, ObsPolicy> out = new LinkedHashMap<>();
        domainLinkRepository.findByIdDomainIdOrderBySortOrderAsc(domainId).stream()
                .map(ObsPolicyDomainLink::getPolicy)
                .filter(this::isPublished)
                .forEach(p -> out.put(p.getId(), p));
        policyRepository.findByDomainIdAndWorkflowStatus(domainId, ObsIndicatorStatus.PUBLISHED)
                .forEach(p -> out.put(p.getId(), p));
        return out.values().stream().sorted(Comparator.comparing(ObsPolicy::getTitle)).toList();
    }

    private List<ObsPolicy> publishedPoliciesForDepartment(Integer departmentId) {
        Map<Integer, ObsPolicy> out = new LinkedHashMap<>();
        policyRepository.findByDepartmentIdAndWorkflowStatus(departmentId, ObsIndicatorStatus.PUBLISHED)
                .forEach(p -> out.put(p.getId(), p));
        return out.values().stream().sorted(Comparator.comparing(ObsPolicy::getTitle)).toList();
    }

    private List<ObsPolicy> publishedPoliciesForMinistry(Integer ministryId) {
        Map<Integer, ObsPolicy> out = new LinkedHashMap<>();
        ministryLinkRepository.findByIdMinistryIdOrderBySortOrderAsc(ministryId).stream()
                .map(ObsPolicyMinistryLink::getPolicy)
                .filter(this::isPublished)
                .forEach(p -> out.put(p.getId(), p));
        policyRepository.findByMinistryIdAndWorkflowStatus(ministryId, ObsIndicatorStatus.PUBLISHED)
                .forEach(p -> out.put(p.getId(), p));
        return out.values().stream().sorted(Comparator.comparing(ObsPolicy::getTitle)).toList();
    }

    private boolean isPublished(ObsPolicy p) {
        return p != null && ObsIndicatorStatus.PUBLISHED.equals(p.getWorkflowStatus());
    }

    private static void addNumericIds(java.util.Set<Integer> target, Object raw) {
        if (!(raw instanceof List<?> list)) {
            return;
        }
        for (Object item : list) {
            if (item instanceof Number n) {
                target.add(n.intValue());
                continue;
            }
            try {
                target.add(Integer.parseInt(String.valueOf(item)));
            } catch (NumberFormatException ignored) {
                // skip non-numeric affiliation ids
            }
        }
    }

    private void repairPublishedAffiliations() {
        for (ObsPolicy p : policyRepository.findByWorkflowStatus(ObsIndicatorStatus.PUBLISHED)) {
            affiliationService.ensurePublicAffiliations(p);
        }
    }

    private Map<String, Object> policyNav(ObsPolicy p) {
        return Map.of("id", p.getSlug(), "slug", p.getSlug(), "title", p.getTitle());
    }

    private static String affiliationLabel(Object raw) {
        if (raw instanceof Map<?, ?> map && map.get("label") != null) {
            return String.valueOf(map.get("label"));
        }
        return "";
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
        String bust = item.getUpdatedAt() != null ? String.valueOf(item.getUpdatedAt().toEpochMilli()) : String.valueOf(item.getId());
        row.put("updatedAt", item.getUpdatedAt() != null ? item.getUpdatedAt().toString() : null);
        row.put("imageUrl", "/api/obs/public/news/" + item.getId() + "/image?v=" + bust);
        row.put("resourceType", item.getResourceType());
        row.put("href", "document".equals(item.getResourceType()) && ObsTextUtils.hasText(item.getDocumentPath())
                ? "/api/obs/public/news/" + item.getId() + "/document?v=" + bust
                : (item.getExternalUrl() != null ? item.getExternalUrl() : "#"));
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
        return byParent.getOrDefault(parentKey, List.of()).stream()
                .filter(n -> ObsTextUtils.hasText(n.getLabel()) && !"null".equalsIgnoreCase(n.getLabel().strip()))
                .sorted(Comparator.comparing(ObsCartographyNode::getId)).map(n -> {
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
        String templateKey = e.getTemplateKey() == null || e.getTemplateKey().isBlank()
                ? String.valueOf(e.getId())
                : e.getTemplateKey();
        String description = e.getDescription() == null ? "" : e.getDescription();
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", e.getId());
        row.put("templateKey", templateKey);
        row.put("title", e.getTitle());
        row.put("impact", e.getImpact());
        row.put("probability", e.getProbability());
        row.put("description", description);
        row.put("descriptionParagraphs", description.isBlank() ? List.of() : List.of(description));
        row.put("sortOrder", e.getSortOrder());
        return row;
    }
}
