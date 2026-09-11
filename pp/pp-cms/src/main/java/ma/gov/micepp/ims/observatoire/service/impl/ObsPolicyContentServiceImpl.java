package ma.gov.micepp.ims.observatoire.service.impl;

import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyAnalysisTile;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDocument;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyIndicator;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyIndicatorPoint;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyIndicatorProfile;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyKpi;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyKpiYearValue;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRegionLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRichText;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsRegion;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsReferenceYear;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyAnalysisTileRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyDocumentRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyIndicatorProfileRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyIndicatorRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyKpiRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRegionLinkRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRichTextRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsRegionRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsReferenceYearRepository;
import ma.gov.micepp.ims.observatoire.service.ObsPolicyContentService;
import ma.gov.micepp.ims.observatoire.support.ObsTextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ObsPolicyContentServiceImpl implements ObsPolicyContentService {

    private final EntityManager entityManager;
    private final ObsPolicyRichTextRepository richTextRepository;
    private final ObsPolicyDocumentRepository documentRepository;
    private final ObsPolicyIndicatorRepository indicatorRepository;
    private final ObsPolicyKpiRepository kpiRepository;
    private final ObsPolicyAnalysisTileRepository analysisTileRepository;
    private final ObsPolicyIndicatorProfileRepository profileRepository;
    private final ObsPolicyRegionLinkRepository regionLinkRepository;
    private final ObsRegionRepository regionRepository;
    private final ObsReferenceYearRepository referenceYearRepository;

    public ObsPolicyContentServiceImpl(
            EntityManager entityManager,
            ObsPolicyRichTextRepository richTextRepository,
            ObsPolicyDocumentRepository documentRepository,
            ObsPolicyIndicatorRepository indicatorRepository,
            ObsPolicyKpiRepository kpiRepository,
            ObsPolicyAnalysisTileRepository analysisTileRepository,
            ObsPolicyIndicatorProfileRepository profileRepository,
            ObsPolicyRegionLinkRepository regionLinkRepository,
            ObsRegionRepository regionRepository,
            ObsReferenceYearRepository referenceYearRepository) {
        this.entityManager = entityManager;
        this.richTextRepository = richTextRepository;
        this.documentRepository = documentRepository;
        this.indicatorRepository = indicatorRepository;
        this.kpiRepository = kpiRepository;
        this.analysisTileRepository = analysisTileRepository;
        this.profileRepository = profileRepository;
        this.regionLinkRepository = regionLinkRepository;
        this.regionRepository = regionRepository;
        this.referenceYearRepository = referenceYearRepository;
    }

    @Override
    @Transactional
    public void replaceContent(ObsPolicy policy, Map<String, Object> data) {
        if (data == null) return;
        Integer policyId = policy.getId();

        if (data.containsKey("rich_texts") && data.get("rich_texts") instanceof Map<?, ?> rt) {
            replaceRichTexts(policy, rt);
            Object ctx = rt.get("context");
            if (ctx != null) {
                String plain = stripHtml(String.valueOf(ctx));
                policy.setPolicyContextPlain(plain.isBlank() ? null : plain);
            }
        }

        if (data.containsKey("indicator_profile") && data.get("indicator_profile") instanceof Map<?, ?> profileMap) {
            upsertProfile(policy, profileMap);
        }

        if (data.containsKey("national_kpis")) {
            replaceKpis(policy, "national", null, asList(data.get("national_kpis")));
        }

        if (data.containsKey("strategies")) {
            replaceStrategies(policy, asList(data.get("strategies")));
        }

        if (data.containsKey("national_indicators")) {
            replaceIndicators(policy, "national", null, null, asList(data.get("national_indicators")));
        }

        if (data.containsKey("documents")) {
            replaceDocuments(policy, asList(data.get("documents")));
        }

        if (data.containsKey("regional") && data.get("regional") instanceof Map<?, ?> regional) {
            replaceRegional(policy, regional);
        }

        entityManager.flush();
    }

    @Override
    @Transactional(readOnly = true)
    public void enrichAdminDetail(ObsPolicy policy, Map<String, Object> detail) {
        Integer policyId = policy.getId();

        Map<String, Object> rich = new LinkedHashMap<>();
        for (ObsPolicyRichText rt : richTextRepository.findByPolicyId(policyId)) {
            rich.put(rt.getSection(), rt.getBodyHtml() == null ? "" : rt.getBodyHtml());
        }
        detail.put("rich_texts", rich);

        profileRepository.findByPolicyId(policyId).ifPresentOrElse(
                profile -> detail.put("indicator_profile", serializeProfile(profile)),
                () -> detail.put("indicator_profile", Map.of()));

        detail.put(
                "national_kpis",
                kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId).stream()
                        .filter(k -> "national".equals(k.getScope()))
                        .map(this::serializeKpi)
                        .toList());

        detail.put(
                "strategies",
                analysisTileRepository.findByPolicyIdOrderBySortOrderAsc(policyId).stream()
                        .map(this::serializeStrategy)
                        .toList());

        detail.put(
                "national_indicators",
                indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId).stream()
                        .filter(i -> "national".equals(i.getScope()))
                        .map(this::serializeIndicator)
                        .toList());

        detail.put(
                "documents",
                documentRepository.findByPolicyIdOrderByIdAsc(policyId).stream()
                        .map(this::serializeDocumentAdmin)
                        .toList());

        detail.put("regional", serializeRegionalAdmin(policy));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildPreviewIndicator(ObsPolicy policy, Integer year) {
        Integer policyId = policy.getId();
        Map<String, Object> ind = new LinkedHashMap<>();
        ind.put("label", policy.getTitle());
        ind.put("referenceYear", year != null ? year : 2024);

        ObsPolicyIndicatorProfile profile = profileRepository.findByPolicyId(policyId).orElse(null);
        if (profile != null) {
            if (ObsTextUtils.hasText(profile.getLabel())) ind.put("label", profile.getLabel());
            if (ObsTextUtils.hasText(profile.getDescription())) ind.put("desc", profile.getDescription());
            if (ObsTextUtils.hasText(profile.getIconKey())) ind.put("icon", profile.getIconKey());
            if (ObsTextUtils.hasText(profile.getDomainLabelOverride())) {
                ind.put("domain", profile.getDomainLabelOverride());
            }
        }

        Map<String, String> rich = new HashMap<>();
        for (ObsPolicyRichText rt : richTextRepository.findByPolicyId(policyId)) {
            rich.put(rt.getSection(), rt.getBodyHtml() == null ? "" : rt.getBodyHtml());
        }
        String context = rich.getOrDefault("context", "");
        if (!ObsTextUtils.hasText(context) && ObsTextUtils.hasText(policy.getPolicyContextPlain())) {
            context = policy.getPolicyContextPlain();
        }
        ind.put("ctx", stripHtml(context));
        ind.put("objectiveCtx", stripHtml(rich.getOrDefault("objectives", "")));
        if (ObsTextUtils.hasText(policy.getStrategicHorizon())) {
            ind.put("strategicHorizon", policy.getStrategicHorizon());
        }

        List<Map<String, Object>> strategies = analysisTileRepository.findByPolicyIdOrderBySortOrderAsc(policyId)
                .stream()
                .map(t -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("label", t.getLabel());
                    row.put("value", t.getValueDisplay());
                    row.put("sub", t.getSubtitle());
                    return row;
                })
                .toList();
        ind.put("strategies", strategies);

        List<Map<String, Object>> nationalKpis = kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId).stream()
                .filter(k -> "national".equals(k.getScope()))
                .map(k -> serializeKpiPreview(k, year))
                .toList();
        ind.put("nationalKpis", nationalKpis);

        List<Map<String, Object>> nationalIndicators = indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId)
                .stream()
                .filter(i -> "national".equals(i.getScope()))
                .map(this::serializeIndicatorPreview)
                .toList();
        ind.put("nationalIndicators", nationalIndicators);

        return ind;
    }

    @Override
    public Map<String, Object> buildPreviewVisibility(Map<String, Object> indicator) {
        Map<String, Object> v = new LinkedHashMap<>();
        v.put("hero", true);
        boolean hasKpi = indicator.get("nationalKpis") instanceof List<?> l && !l.isEmpty();
        boolean hasCtx = ObsTextUtils.hasText(String.valueOf(indicator.getOrDefault("ctx", "")));
        boolean hasObj = ObsTextUtils.hasText(String.valueOf(indicator.getOrDefault("objectiveCtx", "")));
        boolean hasStrat = indicator.get("strategies") instanceof List<?> s && !s.isEmpty();
        boolean hasCharts = indicator.get("nationalIndicators") instanceof List<?> c && !c.isEmpty();
        v.put("kpiRow", hasKpi);
        v.put("contextBlock", hasCtx);
        v.put("objectivesBlock", hasObj);
        v.put("strategiesBlock", hasStrat);
        v.put("analysisBlock", hasStrat);
        v.put("chartTemporal", hasCharts);
        v.put("chartRegional", false);
        return v;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> buildPreviewDocuments(ObsPolicy policy) {
        return documentRepository.findByPolicyIdOrderByIdAsc(policy.getId()).stream()
                .map(this::serializeDocumentPreview)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> buildRegionalWorkspace(ObsPolicy policy, Integer year) {
        Integer policyId = policy.getId();
        List<ObsPolicyRegionLink> links = regionLinkRepository.findByPolicyIdOrderBySortOrderAsc(policyId);
        if (links.isEmpty()) {
            return null;
        }

        Map<String, Object> regions = new LinkedHashMap<>();
        List<String> linkedKeys = new ArrayList<>();
        List<String> selectableKeys = new ArrayList<>();

        Map<Integer, List<ObsPolicyKpi>> kpisByRegion = new HashMap<>();
        for (ObsPolicyKpi k : kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            Integer rid = resolvedRegionId(k);
            if ("regional".equals(k.getScope()) && rid != null) {
                kpisByRegion.computeIfAbsent(rid, id -> new ArrayList<>()).add(k);
            }
        }
        Map<Integer, List<ObsPolicyIndicator>> indsByRegion = new HashMap<>();
        for (ObsPolicyIndicator i : indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            Integer rid = resolvedRegionId(i);
            if ("regional".equals(i.getScope()) && rid != null) {
                indsByRegion.computeIfAbsent(rid, id -> new ArrayList<>()).add(i);
            }
        }

        for (ObsPolicyRegionLink link : links) {
            ObsRegion region = link.getRegion();
            if (region == null || region.getMapKey() == null) continue;
            String mapKey = region.getMapKey();
            linkedKeys.add(mapKey);

            List<Map<String, Object>> kpis = kpisByRegion.getOrDefault(region.getId(), List.of()).stream()
                    .map(k -> serializeKpiPreview(k, year))
                    .toList();
            List<Map<String, Object>> indicators = indsByRegion.getOrDefault(region.getId(), List.of()).stream()
                    .map(this::serializeIndicatorPreview)
                    .toList();

            boolean hasContent = !kpis.isEmpty() || !indicators.isEmpty();
            if (hasContent) selectableKeys.add(mapKey);

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("mapKey", mapKey);
            entry.put("label", region.getLabel());
            entry.put("name", region.getLabel());
            entry.put("chefLieu", region.getChefLieu());
            entry.put("kpis", kpis);
            entry.put("indicators", indicators);
            entry.put("hasKpis", !kpis.isEmpty());
            entry.put("hasIndicator", !indicators.isEmpty());
            entry.put("hasContent", hasContent);
            regions.put(mapKey, entry);
        }

        Map<String, Object> rw = new LinkedHashMap<>();
        rw.put("regions", regions);
        rw.put("linkedRegionKeys", linkedKeys);
        rw.put("enabledRegionKeys", selectableKeys);
        rw.put("selectableRegionKeys", selectableKeys);
        rw.put("referenceYear", year != null ? year : 2024);
        rw.put("policy_uses_flexible_regional", true);
        return rw;
    }

    /* -------------------- replace helpers -------------------- */

    private void replaceRichTexts(ObsPolicy policy, Map<?, ?> rt) {
        richTextRepository.findByPolicyId(policy.getId()).forEach(richTextRepository::delete);
        entityManager.flush();
        for (String section : List.of("context", "objectives")) {
            Object raw = rt.get(section);
            if (raw == null) continue;
            String html = String.valueOf(raw);
            if (html.isBlank()) continue;
            ObsPolicyRichText row = new ObsPolicyRichText();
            row.setPolicy(policy);
            row.setSection(section);
            row.setBodyHtml(html);
            richTextRepository.save(row);
        }
    }

    private void upsertProfile(ObsPolicy policy, Map<?, ?> profileMap) {
        ObsPolicyIndicatorProfile profile = profileRepository
                .findByPolicyId(policy.getId())
                .orElseGet(() -> {
                    ObsPolicyIndicatorProfile p = new ObsPolicyIndicatorProfile();
                    p.setPolicy(policy);
                    return p;
                });
        if (profileMap.get("label") != null) profile.setLabel(str(profileMap.get("label")));
        if (profileMap.get("icon_key") != null) profile.setIconKey(str(profileMap.get("icon_key")));
        if (profileMap.get("description") != null) profile.setDescription(str(profileMap.get("description")));
        if (profileMap.get("domain_label_override") != null) {
            profile.setDomainLabelOverride(str(profileMap.get("domain_label_override")));
        }
        Object yearId = profileMap.get("default_reference_year_id");
        Integer resolvedYearId = null;
        if (yearId != null && !String.valueOf(yearId).isBlank()) {
            try {
                resolvedYearId = Integer.parseInt(String.valueOf(yearId));
            } catch (NumberFormatException ignored) {
                resolvedYearId = null;
            }
        }
        if (resolvedYearId == null) {
            resolvedYearId = portalDefaultReferenceYearId();
        }
        if (resolvedYearId != null) {
            profile.setDefaultReferenceYear(referenceYearRepository.getReferenceById(resolvedYearId));
        }
        profileRepository.save(profile);
    }

    private void replaceKpis(ObsPolicy policy, String scope, Integer regionId, List<?> items) {
        List<ObsPolicyKpi> existing = kpiRepository.findByPolicyIdOrderBySortOrderAsc(policy.getId()).stream()
                .filter(k -> scope.equals(k.getScope()))
                .filter(k -> regionId == null ? k.getRegionId() == null : regionId.equals(k.getRegionId()))
                .toList();
        for (ObsPolicyKpi kpi : existing) {
            deleteKpiWithYearValues(kpi);
        }
        if (!existing.isEmpty()) {
            entityManager.flush();
        }

        int order = 0;
        for (Object item : items) {
            if (!(item instanceof Map<?, ?> m)) continue;
            ObsPolicyKpi kpi = new ObsPolicyKpi();
            kpi.setPolicy(policy);
            kpi.setScope(scope);
            if (regionId != null) {
                kpi.setRegion(regionRepository.getReferenceById(regionId));
            }
            kpi.setLabel(str(m.get("label")));
            kpi.setValueDisplay(str(m.get("value_display")));
            kpi.setSubtitle(str(m.get("subtitle")));
            kpi.setIconKey(ObsTextUtils.hasText(str(m.get("icon_key"))) ? str(m.get("icon_key")) : "insights");
            kpi.setSortOrder(intOr(m.get("sort_order"), order));
            kpi.setIsYearVariable(bool(m.get("is_year_variable")));
            kpiRepository.save(kpi);
            entityManager.flush();
            replaceKpiYearValues(kpi, m.get("year_values"));
            order++;
        }
    }

    private void replaceKpiYearValues(ObsPolicyKpi kpi, Object rawYearValues) {
        if (!(rawYearValues instanceof List<?> rows)) return;
        for (Object row : rows) {
            if (!(row instanceof Map<?, ?> yv)) continue;
            Integer yearId = null;
            Object rid = yv.get("reference_year_id");
            if (rid != null && !String.valueOf(rid).isBlank()) {
                try {
                    yearId = Integer.parseInt(String.valueOf(rid));
                } catch (NumberFormatException ignored) {
                    yearId = null;
                }
            }
            if (yearId == null && yv.get("year") != null) {
                try {
                    int yearNum = Integer.parseInt(String.valueOf(yv.get("year")));
                    yearId = referenceYearRepository.findByYear(yearNum).map(ObsReferenceYear::getId).orElse(null);
                } catch (NumberFormatException ignored) {
                    yearId = null;
                }
            }
            if (yearId == null) continue;
            ObsPolicyKpiYearValue val = new ObsPolicyKpiYearValue();
            val.setKpi(kpi);
            val.setReferenceYear(referenceYearRepository.getReferenceById(yearId));
            val.setValueDisplay(str(yv.get("value_display")));
            val.setSubtitle(str(yv.get("subtitle")));
            entityManager.persist(val);
            if (kpi.getYearValues() != null) {
                kpi.getYearValues().add(val);
            }
        }
        entityManager.flush();
    }

    private void replaceStrategies(ObsPolicy policy, List<?> items) {
        analysisTileRepository.deleteByPolicyId(policy.getId());
        entityManager.flush();
        int order = 0;
        for (Object item : items) {
            if (!(item instanceof Map<?, ?> m)) continue;
            ObsPolicyAnalysisTile tile = new ObsPolicyAnalysisTile();
            tile.setPolicy(policy);
            tile.setLabel(str(m.get("label")));
            tile.setValueDisplay(str(m.get("value_display")));
            tile.setSubtitle(str(m.get("subtitle")));
            tile.setSortOrder(intOr(m.get("sort_order"), order));
            analysisTileRepository.save(tile);
            order++;
        }
    }

    private void replaceIndicators(
            ObsPolicy policy, String scope, Integer regionId, Integer referenceYearId, List<?> items) {
        List<ObsPolicyIndicator> existing =
                indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policy.getId()).stream()
                        .filter(i -> scope.equals(i.getScope()))
                        .filter(i -> regionId == null ? i.getRegionId() == null : regionId.equals(i.getRegionId()))
                        .toList();
        for (ObsPolicyIndicator ind : existing) {
            deleteIndicatorWithPoints(ind);
        }
        if (!existing.isEmpty()) {
            entityManager.flush();
        }

        int order = 0;
        for (Object item : items) {
            if (!(item instanceof Map<?, ?> m)) continue;
            ObsPolicyIndicator ind = new ObsPolicyIndicator();
            ind.setPolicy(policy);
            ind.setScope(scope);
            if (regionId != null) ind.setRegion(regionRepository.getReferenceById(regionId));
            if (referenceYearId != null) {
                ind.setReferenceYear(referenceYearRepository.getReferenceById(referenceYearId));
            }
            ind.setChartType(ObsTextUtils.hasText(str(m.get("chart_type"))) ? str(m.get("chart_type")) : "line");
            ind.setTitle(str(m.get("title")));
            ind.setDescription(str(m.get("description")));
            ind.setXUnit(str(m.get("x_unit")));
            ind.setYUnit(str(m.get("y_unit")));
            String color = str(m.get("color_hex"));
            ind.setColorHex(ObsTextUtils.hasText(color) && color.matches("^#[0-9A-Fa-f]{6}$") ? color : "#006C52");
            ind.setSortOrder(intOr(m.get("sort_order"), order));
            indicatorRepository.save(ind);
            entityManager.flush();

            Object pointsRaw = m.get("points");
            if (pointsRaw instanceof List<?> points) {
                int po = 0;
                for (Object pt : points) {
                    if (!(pt instanceof Map<?, ?> pm)) continue;
                    String label = str(pm.get("label"));
                    if (!ObsTextUtils.hasText(label) && num(pm.get("value_numeric")) == null) continue;
                    ObsPolicyIndicatorPoint point = new ObsPolicyIndicatorPoint();
                    point.setIndicator(ind);
                    point.setLabel(ObsTextUtils.hasText(label) ? label : "—");
                    BigDecimal val = num(pm.get("value_numeric"));
                    point.setValueNumeric(val != null ? val : BigDecimal.ZERO);
                    point.setSortOrder(intOr(pm.get("sort_order"), po));
                    entityManager.persist(point);
                    if (ind.getPoints() != null) {
                        ind.getPoints().add(point);
                    }
                    po++;
                }
            }
            order++;
        }
    }

    private void replaceDocuments(ObsPolicy policy, List<?> items) {
        documentRepository.findByPolicyIdOrderByIdAsc(policy.getId()).forEach(documentRepository::delete);
        entityManager.flush();
        for (Object item : items) {
            if (!(item instanceof Map<?, ?> m)) continue;
            String title = str(m.get("title"));
            if (!ObsTextUtils.hasText(title)) continue;
            ObsPolicyDocument doc = new ObsPolicyDocument();
            doc.setPolicy(policy);
            doc.setTitle(title);
            doc.setSubtitle(str(m.get("subtitle")));
            String source = str(m.get("source_type"));
            doc.setSourceType(ObsTextUtils.hasText(source) ? source : "link");
            doc.setUrl(str(m.get("url")));
            doc.setFilePath(str(m.get("file_path")));
            doc.setFileName(str(m.get("file_name")));
            doc.setTypeLabel(str(m.get("type_label")));
            String icon = str(m.get("icon_key"));
            doc.setIconKey(ObsTextUtils.hasText(icon) ? icon : "description");
            documentRepository.save(doc);
        }
    }

    private Integer portalDefaultReferenceYearId() {
        return referenceYearRepository.findByIsDefaultTrue().stream()
                .findFirst()
                .map(ObsReferenceYear::getId)
                .orElseGet(() -> referenceYearRepository.findAllByOrderByYearDesc().stream()
                        .findFirst()
                        .map(ObsReferenceYear::getId)
                        .orElse(null));
    }

    private Integer portalDefaultYearNumber() {
        return referenceYearRepository.findByIsDefaultTrue().stream()
                .findFirst()
                .map(ObsReferenceYear::getYear)
                .orElseGet(() -> referenceYearRepository.findAllByOrderByYearDesc().stream()
                        .findFirst()
                        .map(ObsReferenceYear::getYear)
                        .orElse(null));
    }

    @SuppressWarnings("unchecked")
    private void replaceRegional(ObsPolicy policy, Map<?, ?> regional) {
        Integer refYearId = null;
        Object rawYear = regional.get("reference_year_id");
        if (rawYear != null && !String.valueOf(rawYear).isBlank()) {
            try {
                refYearId = Integer.parseInt(String.valueOf(rawYear));
            } catch (NumberFormatException ignored) {
                // ignore
            }
        }
        if (refYearId == null) {
            refYearId = portalDefaultReferenceYearId();
        }

        List<Integer> enabledIds = new ArrayList<>();
        for (Object idObj : asList(regional.get("enabled_region_ids"))) {
            try {
                enabledIds.add(Integer.parseInt(String.valueOf(idObj)));
            } catch (NumberFormatException ignored) {
                // skip
            }
        }

        regionLinkRepository.deleteByPolicyId(policy.getId());
        entityManager.flush();
        int sort = 0;
        for (Integer regionId : enabledIds) {
            ObsPolicyRegionLink link = new ObsPolicyRegionLink();
            link.setPolicy(policy);
            link.setRegion(regionRepository.getReferenceById(regionId));
            link.setSortOrder(sort++);
            regionLinkRepository.save(link);
        }

        // Remove KPIs/indicators for regions no longer enabled.
        Set<Integer> enabledSet = new HashSet<>(enabledIds);
        for (ObsPolicyKpi k : kpiRepository.findByPolicyIdOrderBySortOrderAsc(policy.getId())) {
            if ("regional".equals(k.getScope()) && k.getRegionId() != null && !enabledSet.contains(k.getRegionId())) {
                deleteKpiWithYearValues(k);
            }
        }
        for (ObsPolicyIndicator i : indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policy.getId())) {
            if ("regional".equals(i.getScope()) && i.getRegionId() != null && !enabledSet.contains(i.getRegionId())) {
                deleteIndicatorWithPoints(i);
            }
        }

        Object kpisMap = regional.get("regional_kpis");
        if (kpisMap instanceof Map<?, ?> byRegion && !byRegion.isEmpty()) {
            for (Map.Entry<?, ?> e : byRegion.entrySet()) {
                Integer regionId = parseRegionId(String.valueOf(e.getKey()));
                if (regionId == null || !enabledSet.contains(regionId)) continue;
                replaceKpis(policy, "regional", regionId, asList(e.getValue()));
            }
        }

        Object indsMap = regional.get("indicators");
        if (indsMap instanceof Map<?, ?> byRegion && !byRegion.isEmpty()) {
            for (Map.Entry<?, ?> e : byRegion.entrySet()) {
                Integer regionId = parseRegionId(String.valueOf(e.getKey()));
                if (regionId == null || !enabledSet.contains(regionId)) continue;
                replaceIndicators(policy, "regional", regionId, refYearId, asList(e.getValue()));
            }
        }
    }

    private Integer parseRegionId(String key) {
        try {
            return Integer.parseInt(key);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private void deleteKpiWithYearValues(ObsPolicyKpi kpi) {
        if (kpi == null || kpi.getId() == null) return;
        List<ObsPolicyKpiYearValue> values =
                entityManager
                        .createQuery(
                                "SELECT v FROM ObsPolicyKpiYearValue v WHERE v.kpiId = :kid",
                                ObsPolicyKpiYearValue.class)
                        .setParameter("kid", kpi.getId())
                        .getResultList();
        for (ObsPolicyKpiYearValue v : values) {
            entityManager.remove(v);
        }
        if (kpi.getYearValues() != null) {
            kpi.getYearValues().clear();
        }
        kpiRepository.delete(kpi);
    }

    private void deleteIndicatorWithPoints(ObsPolicyIndicator ind) {
        if (ind == null || ind.getId() == null) return;
        List<ObsPolicyIndicatorPoint> points =
                entityManager
                        .createQuery(
                                "SELECT p FROM ObsPolicyIndicatorPoint p WHERE p.indicatorId = :iid",
                                ObsPolicyIndicatorPoint.class)
                        .setParameter("iid", ind.getId())
                        .getResultList();
        for (ObsPolicyIndicatorPoint p : points) {
            entityManager.remove(p);
        }
        if (ind.getPoints() != null) {
            ind.getPoints().clear();
        }
        indicatorRepository.delete(ind);
    }

    /* -------------------- serialize helpers -------------------- */

    private Map<String, Object> serializeProfile(ObsPolicyIndicatorProfile p) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("label", p.getLabel());
        out.put("icon_key", p.getIconKey());
        out.put("description", p.getDescription());
        out.put("domain_label_override", p.getDomainLabelOverride());
        out.put("badge_status", p.getBadgeStatus());
        out.put("badge_source", p.getBadgeSource());
        out.put("default_reference_year_id", p.getDefaultReferenceYearId());
        return out;
    }

    private Map<String, Object> serializeKpi(ObsPolicyKpi k) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", k.getId());
        out.put("label", k.getLabel());
        out.put("value_display", k.getValueDisplay());
        out.put("subtitle", k.getSubtitle());
        out.put("icon_key", k.getIconKey());
        out.put("sort_order", k.getSortOrder());
        out.put("is_year_variable", Boolean.TRUE.equals(k.getIsYearVariable()));
        List<Map<String, Object>> yearValues = new ArrayList<>();
        for (ObsPolicyKpiYearValue yv : loadKpiYearValues(k)) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("reference_year_id", yv.getReferenceYearId() != null
                    ? yv.getReferenceYearId()
                    : (yv.getReferenceYear() != null ? yv.getReferenceYear().getId() : null));
            row.put(
                    "year",
                    yv.getReferenceYear() != null ? yv.getReferenceYear().getYear() : null);
            row.put("value_display", yv.getValueDisplay());
            row.put("subtitle", yv.getSubtitle());
            yearValues.add(row);
        }
        out.put("year_values", yearValues);
        out.put("region_id", resolvedRegionId(k));
        return out;
    }

    private Map<String, Object> serializeKpiPreview(ObsPolicyKpi k, Integer year) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("label", k.getLabel());
        out.put("icon", k.getIconKey());
        String value = k.getValueDisplay();
        String sub = k.getSubtitle();
        if (Boolean.TRUE.equals(k.getIsYearVariable()) && year != null) {
            ObsPolicyKpiYearValue match = findKpiYearValue(k, year);
            if (match != null) {
                if (ObsTextUtils.hasText(match.getValueDisplay())) value = match.getValueDisplay();
                if (ObsTextUtils.hasText(match.getSubtitle())) sub = match.getSubtitle();
            }
        }
        out.put("value", value);
        out.put("sub", sub);
        return out;
    }

    private ObsPolicyKpiYearValue findKpiYearValue(ObsPolicyKpi k, int year) {
        List<ObsPolicyKpiYearValue> values = k.getYearValues();
        if (values == null || values.isEmpty()) {
            values = entityManager
                    .createQuery(
                            "SELECT v FROM ObsPolicyKpiYearValue v LEFT JOIN FETCH v.referenceYear WHERE v.kpiId = :kid",
                            ObsPolicyKpiYearValue.class)
                    .setParameter("kid", k.getId())
                    .getResultList();
        }
        for (ObsPolicyKpiYearValue yv : values) {
            if (yv.getReferenceYear() != null && year == yv.getReferenceYear().getYear()) {
                return yv;
            }
        }
        return null;
    }

    private Map<String, Object> serializeStrategy(ObsPolicyAnalysisTile t) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", t.getId());
        out.put("label", t.getLabel());
        out.put("value_display", t.getValueDisplay());
        out.put("subtitle", t.getSubtitle());
        out.put("sort_order", t.getSortOrder());
        return out;
    }

    private Map<String, Object> serializeIndicator(ObsPolicyIndicator i) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", i.getId());
        out.put("chart_type", i.getChartType());
        out.put("title", i.getTitle());
        out.put("description", i.getDescription());
        out.put("x_unit", i.getXUnit());
        out.put("y_unit", i.getYUnit());
        out.put("color_hex", i.getColorHex());
        out.put("sort_order", i.getSortOrder());
        out.put("region_id", resolvedRegionId(i));
        List<ObsPolicyIndicatorPoint> pts = loadIndicatorPoints(i);
        out.put(
                "points",
                pts.stream()
                        .map(p -> {
                            Map<String, Object> row = new LinkedHashMap<>();
                            row.put("label", p.getLabel());
                            row.put("value_numeric", p.getValueNumeric());
                            row.put("sort_order", p.getSortOrder());
                            return row;
                        })
                        .toList());
        return out;
    }

    private Map<String, Object> serializeIndicatorPreview(ObsPolicyIndicator i) {
        Map<String, Object> admin = serializeIndicator(i);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> points = (List<Map<String, Object>>) admin.get("points");
        List<String> labels = new ArrayList<>();
        List<Number> data = new ArrayList<>();
        for (Map<String, Object> p : points) {
            labels.add(String.valueOf(p.getOrDefault("label", "—")));
            Object v = p.get("value_numeric");
            data.add(v instanceof Number n ? n : BigDecimal.ZERO);
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("title", i.getTitle());
        out.put("description", i.getDescription());
        out.put("chartType", i.getChartType());
        out.put("labels", labels);
        out.put("data", data);
        out.put("color", i.getColorHex());
        out.put("xAxisLabel", i.getXUnit());
        out.put("yAxisLabel", i.getYUnit());
        return out;
    }

    private Map<String, Object> serializeDocumentAdmin(ObsPolicyDocument d) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", d.getId());
        out.put("title", d.getTitle());
        out.put("subtitle", d.getSubtitle());
        out.put("source_type", d.getSourceType());
        out.put("url", d.getUrl());
        out.put("file_path", d.getFilePath());
        out.put("file_name", d.getFileName());
        out.put("type_label", d.getTypeLabel());
        out.put("icon_key", d.getIconKey());
        return out;
    }

    private Map<String, Object> serializeDocumentPreview(ObsPolicyDocument d) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", d.getId());
        out.put("title", d.getTitle());
        out.put("subtitle", d.getSubtitle());
        out.put("type", d.getTypeLabel());
        out.put("typeLabel", d.getTypeLabel());
        out.put("icon", d.getIconKey());
        out.put("icon_key", d.getIconKey());
        if ("pdf".equalsIgnoreCase(d.getSourceType())) {
            String bust = ObsTextUtils.hasText(d.getFilePath())
                    ? Integer.toUnsignedString(d.getFilePath().hashCode(), 16)
                    : String.valueOf(d.getId());
            out.put("href", ma.gov.micepp.ims.observatoire.service.impl.ObsStorageServiceImpl.publicDocumentUrl(d.getId())
                    + "?v=" + bust);
            out.put("sourceType", "pdf");
            out.put("source_type", "pdf");
            out.put("fileName", d.getFileName());
            out.put("file_name", d.getFileName());
        } else {
            out.put("href", d.getUrl());
            out.put("url", d.getUrl());
            out.put("sourceType", "link");
            out.put("source_type", "link");
        }
        return out;
    }

    private Map<String, Object> serializeRegionalAdmin(ObsPolicy policy) {
        Integer policyId = policy.getId();
        List<Integer> enabled = regionLinkRepository.findByPolicyIdOrderBySortOrderAsc(policyId).stream()
                .map(this::resolvedRegionId)
                .filter(id -> id != null)
                .toList();

        Map<String, List<Map<String, Object>>> regionalKpis = new LinkedHashMap<>();
        for (ObsPolicyKpi k : kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            Integer rid = resolvedRegionId(k);
            if (!"regional".equals(k.getScope()) || rid == null) continue;
            regionalKpis.computeIfAbsent(String.valueOf(rid), id -> new ArrayList<>()).add(serializeKpi(k));
        }

        Map<String, List<Map<String, Object>>> indicators = new LinkedHashMap<>();
        Integer refYearId = null;
        for (ObsPolicyIndicator i : indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            Integer rid = resolvedRegionId(i);
            if (!"regional".equals(i.getScope()) || rid == null) continue;
            if (refYearId == null) refYearId = i.getReferenceYearId();
            indicators.computeIfAbsent(String.valueOf(rid), id -> new ArrayList<>()).add(serializeIndicator(i));
        }

        Integer yearFromProfile = profileRepository
                .findByPolicyId(policyId)
                .map(ObsPolicyIndicatorProfile::getDefaultReferenceYearId)
                .orElse(null);
        Integer yearId = yearFromProfile != null ? yearFromProfile : refYearId;
        Integer yearNum = null;
        if (yearId != null) {
            yearNum = referenceYearRepository.findById(yearId).map(ObsReferenceYear::getYear).orElse(null);
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("reference_year_id", yearId);
        out.put("reference_year", yearNum);
        out.put("enabled_region_ids", enabled);
        out.put("regional_kpis", regionalKpis);
        out.put("indicators", indicators);
        out.put("snapshots", Map.of());
        out.put("portal_selectable_map_keys", List.of());
        out.put("policy_uses_flexible_regional", true);
        return out;
    }

    /* -------------------- audit snapshots -------------------- */

    @Override
    @Transactional(readOnly = true)
    public Map<String, String> contentFlatSnapshot(ObsPolicy policy) {
        Integer policyId = policy.getId();
        Map<String, String> snap = new LinkedHashMap<>();
        snap.put("Titre", nz(policy.getTitle()));
        snap.put("Horizon stratégique", nz(policy.getStrategicHorizon()));
        snap.put("Politique publique", politiqueAuditTitle(policy.getPolitiquePublique()));

        profileRepository.findByPolicyId(policyId).ifPresent(profile -> {
            snap.put("Nom de l'indicateur", nz(profile.getLabel()));
            snap.put("Description de l'indicateur", nz(profile.getDescription()));
            snap.put("Icône de l'indicateur", nz(profile.getIconKey()));
        });

        Map<String, String> rich = new HashMap<>();
        for (ObsPolicyRichText rt : richTextRepository.findByPolicyId(policyId)) {
            rich.put(rt.getSection(), stripHtml(rt.getBodyHtml() == null ? "" : rt.getBodyHtml()));
        }
        String context = rich.getOrDefault("context", "");
        if (!ObsTextUtils.hasText(context)) context = nz(policy.getPolicyContextPlain());
        snap.put("Contexte", nz(context));
        snap.put("Objectifs", nz(rich.getOrDefault("objectives", "")));

        int kpiN = 1;
        for (ObsPolicyKpi k : kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            if (!"national".equals(k.getScope()) || !kpiHasAuditContent(k)) continue;
            snap.put("KPI national n°" + kpiN, formatKpiAudit(k));
            kpiN++;
        }

        int stratN = 1;
        for (var t : analysisTileRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            if (!ObsTextUtils.hasText(t.getLabel())
                    && !ObsTextUtils.hasText(t.getValueDisplay())
                    && !ObsTextUtils.hasText(t.getSubtitle())) {
                continue;
            }
            snap.put("Stratégie n°" + stratN, formatStrategyAudit(t));
            stratN++;
        }

        int chartN = 1;
        for (ObsPolicyIndicator i : indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            if (!"national".equals(i.getScope()) || !chartHasAuditContent(i)) continue;
            snap.put("Graphique national n°" + chartN, formatChartAudit(i));
            chartN++;
        }

        int docN = 1;
        for (ObsPolicyDocument d : documentRepository.findByPolicyIdOrderByIdAsc(policyId)) {
            if (!ObsTextUtils.hasText(d.getTitle())
                    && !ObsTextUtils.hasText(d.getUrl())
                    && !ObsTextUtils.hasText(d.getFileName())) {
                continue;
            }
            snap.put("Document n°" + docN, formatDocumentAudit(d));
            docN++;
        }

        List<String> enabledRegions = new ArrayList<>();
        for (ObsPolicyRegionLink link : regionLinkRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            ObsRegion region = link.getRegion();
            if (region == null) continue;
            String regionLabel = nz(region.getLabel());
            enabledRegions.add(regionLabel);
            Integer regionPk = region.getId();
            int rk = 1;
            for (ObsPolicyKpi k : kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
                if (!"regional".equals(k.getScope()) || !regionPk.equals(resolvedRegionId(k))) continue;
                if (!kpiHasAuditContent(k)) continue;
                snap.put("KPI régional · " + regionLabel + " · n°" + rk, formatKpiAudit(k));
                rk++;
            }
            int ri = 1;
            for (ObsPolicyIndicator i : indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
                if (!"regional".equals(i.getScope()) || !regionPk.equals(resolvedRegionId(i))) continue;
                if (!chartHasAuditContent(i)) continue;
                snap.put("Graphique régional · " + regionLabel + " · n°" + ri, formatChartAudit(i));
                ri++;
            }
        }
        snap.put("Régions activées", enabledRegions.isEmpty() ? "" : String.join(" · ", enabledRegions));
        return snap;
    }

    private String politiqueAuditTitle(PolitiquePublique pol) {
        if (pol == null) return "";
        Map<String, Object> pm = pol.getPolicyMeta() == null ? Map.of() : pol.getPolicyMeta();
        String title;
        if ("__autre__".equals(pm.get("intituleSelection"))) {
            title = nz(String.valueOf(pm.getOrDefault("intituleAutre", pm.getOrDefault("intitulePolitique", ""))));
        } else {
            title = nz(String.valueOf(pm.getOrDefault("intituleSelection", pm.getOrDefault("intitulePolitique", ""))));
        }
        if (title.isEmpty()) title = nz(pol.getReferentielTitle());
        if (title.isEmpty()) title = "Politique #" + pol.getId();
        return title;
    }

    private boolean kpiHasAuditContent(ObsPolicyKpi k) {
        if (ObsTextUtils.hasText(k.getLabel()) || ObsTextUtils.hasText(k.getValueDisplay())
                || ObsTextUtils.hasText(k.getSubtitle())) {
            return true;
        }
        if (!Boolean.TRUE.equals(k.getIsYearVariable())) return false;
        return loadKpiYearValues(k).stream().anyMatch(v -> ObsTextUtils.hasText(v.getValueDisplay()));
    }

    private boolean chartHasAuditContent(ObsPolicyIndicator i) {
        if (ObsTextUtils.hasText(i.getTitle())
                || ObsTextUtils.hasText(i.getDescription())
                || ObsTextUtils.hasText(i.getXUnit())
                || ObsTextUtils.hasText(i.getYUnit())) {
            return true;
        }
        return loadIndicatorPoints(i).stream()
                .anyMatch(p -> ObsTextUtils.hasText(p.getLabel()) || p.getValueNumeric() != null);
    }

    private String formatKpiAudit(ObsPolicyKpi k) {
        List<String> parts = new ArrayList<>();
        parts.add("libellé=" + nz(k.getLabel()));
        if (Boolean.TRUE.equals(k.getIsYearVariable())) {
            List<String> years = new ArrayList<>();
            for (ObsPolicyKpiYearValue yv : loadKpiYearValues(k)) {
                String year = yv.getReferenceYear() != null ? String.valueOf(yv.getReferenceYear().getYear()) : "?";
                String val = nz(yv.getValueDisplay());
                String sub = nz(yv.getSubtitle());
                years.add(year + "=" + val + (sub.isEmpty() ? "" : " (" + sub + ")"));
            }
            parts.add("par année [" + String.join(", ", years) + "]");
        } else {
            parts.add("valeur=" + nz(k.getValueDisplay()));
            if (ObsTextUtils.hasText(k.getSubtitle())) parts.add("sous-texte=" + nz(k.getSubtitle()));
        }
        if (ObsTextUtils.hasText(k.getIconKey())) parts.add("icône=" + nz(k.getIconKey()));
        return String.join(" · ", parts);
    }

    private String formatChartAudit(ObsPolicyIndicator i) {
        List<String> parts = new ArrayList<>();
        parts.add("titre=" + nz(i.getTitle()));
        parts.add("type=" + nz(i.getChartType()));
        if (ObsTextUtils.hasText(i.getDescription())) parts.add("description=" + nz(i.getDescription()));
        if (ObsTextUtils.hasText(i.getXUnit())) parts.add("unité X=" + nz(i.getXUnit()));
        if (ObsTextUtils.hasText(i.getYUnit())) parts.add("unité Y=" + nz(i.getYUnit()));
        if (ObsTextUtils.hasText(i.getColorHex())) parts.add("couleur=" + nz(i.getColorHex()));
        List<String> points = new ArrayList<>();
        for (ObsPolicyIndicatorPoint p : loadIndicatorPoints(i)) {
            points.add(nz(p.getLabel()) + "=" + normNumeric(p.getValueNumeric()));
        }
        if (!points.isEmpty()) parts.add("points [" + String.join(", ", points) + "]");
        return String.join(" · ", parts);
    }

    private String formatStrategyAudit(ObsPolicyAnalysisTile t) {
        List<String> parts = new ArrayList<>();
        parts.add("libellé=" + nz(t.getLabel()));
        parts.add("valeur=" + nz(t.getValueDisplay()));
        if (ObsTextUtils.hasText(t.getSubtitle())) parts.add("sous-texte=" + nz(t.getSubtitle()));
        return String.join(" · ", parts);
    }

    private String formatDocumentAudit(ObsPolicyDocument d) {
        List<String> parts = new ArrayList<>();
        parts.add("titre=" + nz(d.getTitle()));
        String source = "pdf".equals(d.getSourceType()) ? "document" : "url";
        parts.add("source=" + source);
        if (ObsTextUtils.hasText(d.getSubtitle())) parts.add("sous-titre=" + nz(d.getSubtitle()));
        if (ObsTextUtils.hasText(d.getTypeLabel())) parts.add("type=" + nz(d.getTypeLabel()));
        if (ObsTextUtils.hasText(d.getUrl())) parts.add("url=" + nz(d.getUrl()));
        if (ObsTextUtils.hasText(d.getFileName())) parts.add("fichier=" + nz(d.getFileName()));
        if (ObsTextUtils.hasText(d.getIconKey())) parts.add("icône=" + nz(d.getIconKey()));
        return String.join(" · ", parts);
    }

    @Override
    public List<Map<String, String>> diffContentSnapshots(Map<String, String> before, Map<String, String> after) {
        Map<String, String> b = before == null ? Map.of() : before;
        Map<String, String> a = after == null ? Map.of() : after;
        List<Map<String, String>> changes = new ArrayList<>();
        Set<String> keys = new LinkedHashSet<>();
        keys.addAll(a.keySet());
        keys.addAll(b.keySet());
        for (String key : keys) {
            String oldVal = nz(b.get(key));
            String newVal = nz(a.get(key));
            if (oldVal.equals(newVal)) continue;
            Map<String, String> row = new LinkedHashMap<>();
            row.put("field", key);
            row.put("before", oldVal.isEmpty() ? "(vide)" : oldVal);
            row.put("after", newVal.isEmpty() ? "(vide)" : newVal);
            changes.add(row);
        }
        return changes;
    }

    @Override
    public List<Map<String, String>> diffContentSnapshotsForSave(
            Map<String, String> before, Map<String, String> after, Map<String, Object> savePayload) {
        if (savePayload == null || savePayload.isEmpty()) {
            return diffContentSnapshots(before, after);
        }
        Set<String> prefixes = new LinkedHashSet<>();
        if (savePayload.containsKey("title")) prefixes.add("Titre");
        if (savePayload.containsKey("strategic_horizon")) prefixes.add("Horizon stratégique");
        if (savePayload.containsKey("politique_publique_id")) prefixes.add("Politique publique");
        if (savePayload.containsKey("indicator_profile")) {
            prefixes.add("Nom de l'indicateur");
            prefixes.add("Description de l'indicateur");
            prefixes.add("Icône de l'indicateur");
        }
        if (savePayload.containsKey("national_kpis")) prefixes.add("KPI national");
        if (savePayload.containsKey("national_indicators")) prefixes.add("Graphique national");
        if (savePayload.containsKey("strategies")) prefixes.add("Stratégie");
        if (savePayload.containsKey("documents")) prefixes.add("Document");
        if (savePayload.containsKey("regional")) {
            prefixes.add("KPI régional ·");
            prefixes.add("Graphique régional ·");
            prefixes.add("Régions activées");
        }
        if (savePayload.containsKey("rich_texts") || savePayload.containsKey("policy_context_plain")) {
            prefixes.add("Contexte");
            prefixes.add("Objectifs");
        }
        if (prefixes.isEmpty()) {
            return diffContentSnapshots(before, after);
        }
        return diffContentSnapshots(before, after).stream()
                .filter(row -> matchesAuditPrefix(row.get("field"), prefixes))
                .toList();
    }

    private static boolean matchesAuditPrefix(String field, Set<String> prefixes) {
        if (field == null) return false;
        for (String p : prefixes) {
            if (field.equals(p) || field.startsWith(p)) return true;
        }
        return false;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Integer> collectUsedYears(ObsPolicy policy) {
        Integer policyId = policy.getId();
        Set<Integer> catalogYears = new HashSet<>();
        for (ObsReferenceYear y : referenceYearRepository.findAllByOrderByYearDesc()) {
            catalogYears.add(y.getYear());
        }
        Set<Integer> years = new TreeSet<>(Comparator.reverseOrder());
        boolean hasFixedContent = false;

        for (ObsPolicyKpi k : kpiRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            if (Boolean.TRUE.equals(k.getIsYearVariable())) {
                List<ObsPolicyKpiYearValue> values = loadKpiYearValues(k);
                for (ObsPolicyKpiYearValue yv : values) {
                    if (!ObsTextUtils.hasText(yv.getValueDisplay())) continue;
                    if (yv.getReferenceYear() != null) years.add(yv.getReferenceYear().getYear());
                }
            } else if (ObsTextUtils.hasText(k.getValueDisplay())) {
                hasFixedContent = true;
            }
        }

        for (ObsPolicyIndicator i : indicatorRepository.findByPolicyIdOrderBySortOrderAsc(policyId)) {
            List<ObsPolicyIndicatorPoint> pts = loadIndicatorPoints(i);
            boolean labeledWithCatalogYear = false;
            boolean hasPoint = false;
            for (ObsPolicyIndicatorPoint p : pts) {
                if (!ObsTextUtils.hasText(p.getLabel()) && p.getValueNumeric() == null) continue;
                hasPoint = true;
                Integer parsed = parseCatalogYearLabel(p.getLabel(), catalogYears);
                if (parsed != null) {
                    years.add(parsed);
                    labeledWithCatalogYear = true;
                }
            }
            if (hasPoint && !labeledWithCatalogYear) {
                hasFixedContent = true;
            }
        }

        if (hasFixedContent) {
            Integer def = portalDefaultYearNumber();
            if (def != null) years.add(def);
        }
        return new ArrayList<>(years);
    }

    private Integer resolvedRegionId(ObsPolicyKpi k) {
        if (k == null) return null;
        if (k.getRegion() != null && k.getRegion().getId() != null) return k.getRegion().getId();
        return k.getRegionId();
    }

    private Integer resolvedRegionId(ObsPolicyIndicator i) {
        if (i == null) return null;
        if (i.getRegion() != null && i.getRegion().getId() != null) return i.getRegion().getId();
        return i.getRegionId();
    }

    private Integer resolvedRegionId(ObsPolicyRegionLink link) {
        if (link == null) return null;
        if (link.getRegion() != null && link.getRegion().getId() != null) return link.getRegion().getId();
        return link.getRegionId();
    }

    private List<ObsPolicyKpiYearValue> loadKpiYearValues(ObsPolicyKpi k) {
        if (k == null || k.getId() == null) {
            return k != null && k.getYearValues() != null ? k.getYearValues() : List.of();
        }
        return entityManager
                .createQuery(
                        "SELECT v FROM ObsPolicyKpiYearValue v LEFT JOIN FETCH v.referenceYear WHERE v.kpiId = :kid",
                        ObsPolicyKpiYearValue.class)
                .setParameter("kid", k.getId())
                .getResultList();
    }

    private List<ObsPolicyIndicatorPoint> loadIndicatorPoints(ObsPolicyIndicator i) {
        if (i == null || i.getId() == null) {
            return i != null && i.getPoints() != null ? i.getPoints() : List.of();
        }
        return entityManager
                .createQuery(
                        "SELECT p FROM ObsPolicyIndicatorPoint p WHERE p.indicator.id = :id ORDER BY p.sortOrder",
                        ObsPolicyIndicatorPoint.class)
                .setParameter("id", i.getId())
                .getResultList();
    }

    private static Integer parseCatalogYearLabel(String label, Set<Integer> catalogYears) {
        if (label == null) return null;
        String s = label.strip();
        if (!s.matches("\\d{4}")) return null;
        try {
            int year = Integer.parseInt(s);
            return catalogYears.contains(year) ? year : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    @Override
    public boolean isBlankContentSnapshot(Map<String, String> snapshot) {
        if (snapshot == null || snapshot.isEmpty()) return true;
        // Ignore identity fields set at create — used to detect "first content fill".
        for (Map.Entry<String, String> e : snapshot.entrySet()) {
            String key = e.getKey();
            if ("Titre".equals(key)
                    || "Horizon stratégique".equals(key)
                    || "Politique publique".equals(key)
                    || "Nom de l'indicateur".equals(key)
                    || "Icône de l'indicateur".equals(key)) {
                continue;
            }
            if (ObsTextUtils.hasText(e.getValue())) return false;
        }
        return true;
    }

    private static String nz(String s) {
        return s == null ? "" : s.strip();
    }

    private static String normNumeric(Object value) {
        if (value == null) return "";
        String s = String.valueOf(value).strip();
        if (s.isEmpty()) return "";
        try {
            return new java.math.BigDecimal(s).stripTrailingZeros().toPlainString();
        } catch (NumberFormatException ex) {
            return s;
        }
    }

    /* -------------------- utils -------------------- */

    private static List<?> asList(Object raw) {
        return raw instanceof List<?> list ? list : List.of();
    }

    private static String str(Object o) {
        return o == null ? null : String.valueOf(o);
    }

    private static int intOr(Object o, int fallback) {
        if (o == null) return fallback;
        try {
            return Integer.parseInt(String.valueOf(o));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static boolean bool(Object o) {
        if (o instanceof Boolean b) return b;
        if (o == null) return false;
        String s = String.valueOf(o).trim().toLowerCase();
        return "1".equals(s) || "true".equals(s) || "yes".equals(s);
    }

    private static BigDecimal num(Object o) {
        if (o == null || String.valueOf(o).isBlank()) return null;
        try {
            return new BigDecimal(String.valueOf(o).trim().replace(",", "."));
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static String stripHtml(String html) {
        if (html == null) return "";
        return html.replaceAll("(?is)<[^>]*>", " ").replaceAll("\\s+", " ").trim();
    }
}
