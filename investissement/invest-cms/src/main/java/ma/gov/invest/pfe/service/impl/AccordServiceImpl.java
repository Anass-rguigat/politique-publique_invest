package ma.gov.invest.pfe.service.impl;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Accord;
import ma.gov.invest.pfe.repository.AccordRepository;
import ma.gov.invest.pfe.repository.TypeAccordRepository;
import ma.gov.invest.pfe.service.AccordService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Service
public class AccordServiceImpl extends AbstractEntityService<Accord> implements AccordService {

    private final AccordRepository accordRepository;
    private final TypeAccordRepository typeAccordRepository;
    private final EntityAssociations entityAssociations;
    private final FichierPathResolver fichierPathResolver;

    public AccordServiceImpl(AccordRepository accordRepository,
        TypeAccordRepository typeAccordRepository, EntityAssociations entityAssociations,
        FichierPathResolver fichierPathResolver,
        CacheVersionService cacheVersion) {
        super(accordRepository, cacheVersion);
        this.accordRepository = accordRepository;
        this.typeAccordRepository = typeAccordRepository;
        this.entityAssociations = entityAssociations;
        this.fichierPathResolver = fichierPathResolver;
    }

    @Override
    @Transactional
    public Accord save(Accord entity) {
        entityAssociations.apply(entity);
        return super.save(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> accordsPage() {
        // Public: published accords only, and only when linked pays is published.
        // Countries with zero public accords are omitted from the payload.
        List<Accord> accords = accordRepository.findByPublishedTrueOrderByTitleAsc().stream()
            .filter(a -> a.getPays() != null && a.getPays().isPublished())
            .toList();
        Map<String, Map<String, Object>> paysIndex = new LinkedHashMap<>();
        for (Accord a : accords) {
            String pid = a.getPays().getId();
            paysIndex.computeIfAbsent(pid, id -> {
                Map<String, Object> p = new LinkedHashMap<>();
                p.put("id", id);
                p.put("name", a.getPays().getName());
                p.put("iso2", nz(a.getPays().getIso2()).toUpperCase());
                p.put("iso_n3", nz(a.getPays().getIso3()));
                p.put("accords", new ArrayList<Map<String, Object>>());
                return p;
            });
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> list = (List<Map<String, Object>>) paysIndex.get(pid).get("accords");
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", a.getId());
            row.put("name", a.getTitle());
            row.put("url", fichierPathResolver.toApiUrl(nz(a.getLienUri())));
            row.put("typeId", a.getTypeAccord() != null ? a.getTypeAccord().getId() : "");
            row.put("typeName", a.getTypeAccord() != null ? a.getTypeAccord().getName() : "");
            list.add(row);
        }
        List<Map<String, Object>> countries = paysIndex.values().stream()
            .filter(p -> !((List<?>) p.get("accords")).isEmpty())
            .sorted((a, b) -> String.valueOf(a.get("name")).compareToIgnoreCase(String.valueOf(b.get("name"))))
            .toList();
        int uniqueAccords = accords.size();
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("paysWithAccordsCount", countries.size());
        meta.put("uniqueAccordsCount", uniqueAccords);
        meta.put("accordRowsTotal", uniqueAccords);
        meta.put("orphanRowsCount", 0);
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("paysTermsCount", countries.size());
        stats.put("accordsNodesCount", uniqueAccords);
        stats.put("paysWithAccordsCount", countries.size());
        Map<String, Object> page = new LinkedHashMap<>();
        page.put("stats", stats);
        page.put("countries", countries);
        page.put("meta", meta);
        return page;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> accordsData() {
        Map<String, Object> page = accordsPage();
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("countries", page.get("countries"));
        data.put("meta", page.get("meta"));
        return data;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> accordsStats() {
        Map<String, Object> page = accordsPage();
        @SuppressWarnings("unchecked")
        Map<String, Object> meta = (Map<String, Object>) page.get("meta");
        return Map.of(
            "total_accords", meta.getOrDefault("uniqueAccordsCount", 0),
            "total_pays", meta.getOrDefault("paysWithAccordsCount", 0),
            "total_types", typeAccordRepository.findByPublishedTrueOrderByNameAsc().size()
        );
    }

    private String nz(String s) {
        return s != null ? s : "";
    }
}
