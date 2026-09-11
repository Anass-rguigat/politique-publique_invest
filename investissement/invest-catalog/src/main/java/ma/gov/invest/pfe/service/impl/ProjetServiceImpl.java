package ma.gov.invest.pfe.service.impl;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.PageContent.PageType;
import ma.gov.invest.pfe.entity.Projet;
import ma.gov.invest.pfe.mapper.ProjetMapper;
import ma.gov.invest.pfe.mapper.SectionPageMapper;
import ma.gov.invest.pfe.repository.PageContentRepository;
import ma.gov.invest.pfe.repository.ProjetRepository;
import ma.gov.invest.pfe.service.ProjetService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class ProjetServiceImpl extends AbstractEntityService<Projet> implements ProjetService {

    private final ProjetRepository projetRepository;
    private final PageContentRepository pageContentRepository;
    private final ProjetMapper projetMapper;
    private final SectionPageMapper sectionPageMapper;
    private final EntityAssociations entityAssociations;

    public ProjetServiceImpl(
        ProjetRepository projetRepository,
        PageContentRepository pageContentRepository,
        ProjetMapper projetMapper,
        SectionPageMapper sectionPageMapper,
        EntityAssociations entityAssociations,
        CacheVersionService cacheVersion) {
        super(projetRepository, cacheVersion);
        this.projetRepository = projetRepository;
        this.pageContentRepository = pageContentRepository;
        this.projetMapper = projetMapper;
        this.sectionPageMapper = sectionPageMapper;
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional(readOnly = true)
    public Projet findById(String id) {
        return projetRepository.findByIdWithProvince(id)
            .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, "Not found"));
    }

    @Override
    @Transactional
    public Projet save(Projet entity) {
        if (entity.getReferenceProjet() != null && !entity.getReferenceProjet().isBlank()) {
            entity.setTitle(entity.getReferenceProjet());
        } else if (entity.getTitle() != null && !entity.getTitle().isBlank()) {
            entity.setReferenceProjet(entity.getTitle());
        }
        entityAssociations.apply(entity);
        return super.save(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> findPublishedPage(int offset, int limit, String regionId, String sectorId,
        String palierInv, String palierEmp, String search) {
        int safeLimit = Math.min(Math.max(limit, 1), 50);
        int safeOffset = Math.max(offset, 0);
        Specification<Projet> spec = projetSpec(regionId, sectorId, palierInv, palierEmp, search);
        int page = safeOffset / safeLimit;
        Page<Projet> result = projetRepository.findAll(spec,
            PageRequest.of(page, safeLimit, Sort.by("title")));
        long total = projetRepository.count(spec);
        List<Map<String, Object>> items = result.getContent().stream()
            .map(projetMapper::toPortailDto).toList();
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("items", items);
        resp.put("total", total);
        resp.put("offset", safeOffset);
        resp.put("limit", safeLimit);
        resp.put("hasNext", safeOffset + safeLimit < total);
        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedBySector(String sectorId) {
        return projetRepository.findBySecteurLieId(sectorId).stream()
            .filter(Projet::isPublished)
            .map(projetMapper::toPortailDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedByRegion(String regionId) {
        return projetRepository.findByRegionId(regionId).stream()
            .filter(Projet::isPublished)
            .map(projetMapper::toPortailDto)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public long countBySector(String sectorId) {
        return projetRepository.countBySecteurLieId(sectorId);
    }

    @Override
    @Transactional(readOnly = true)
    public long countByRegion(String regionId) {
        return projetRepository.countByRegionId(regionId);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> opportunitesStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("projectsCount", projetRepository.countPublished());
        stats.put("secteursCount", projetRepository.countDistinctSecteurs());
        stats.put("regionsCount", projetRepository.countDistinctRegions());
        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> opportunitesHero() {
        var items = pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.HERO_OPPORTUNITES);
        if (items.isEmpty()) {
            return Map.of();
        }
        return sectionPageMapper.kickerHero(items.get(0), 3, false);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findSecteursUsedByPublishedProjets() {
        return projetRepository.findDistinctSecteursUsedByPublishedProjets().stream()
            .map(s -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", s.getId());
                m.put("name", s.getName());
                return m;
            })
            .toList();
    }

    private Specification<Projet> projetSpec(String regionId, String sectorId, String palierInv, String palierEmp,
        String search) {
        return (root, cq, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            preds.add(cb.isTrue(root.get("published")));
            if (regionId != null && !regionId.isBlank()) {
                preds.add(cb.equal(root.get("region").get("id"), regionId));
            }
            if (sectorId != null && !sectorId.isBlank()) {
                preds.add(cb.equal(root.get("secteurLie").get("id"), sectorId));
            }
            if (palierInv != null && !palierInv.isBlank()) {
                preds.add(cb.equal(root.get("palierInvestissement").get("id"), palierInv));
            }
            if (palierEmp != null && !palierEmp.isBlank()) {
                preds.add(cb.equal(root.get("palierEmplois").get("id"), palierEmp));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                preds.add(cb.or(
                    cb.like(cb.lower(cb.coalesce(root.get("intituleProjet"), "")), pattern),
                    cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern),
                    cb.like(cb.lower(cb.coalesce(root.get("referenceProjet"), "")), pattern),
                    cb.like(cb.lower(cb.coalesce(root.get("title"), "")), pattern)));
            }
            return cb.and(preds.toArray(Predicate[]::new));
        };
    }
}
