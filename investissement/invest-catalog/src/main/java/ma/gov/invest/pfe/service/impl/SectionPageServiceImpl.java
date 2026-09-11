package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.PageContent.PageType;
import ma.gov.invest.pfe.mapper.SectionPageMapper;
import ma.gov.invest.pfe.repository.PageContentRepository;
import ma.gov.invest.pfe.service.SectionPageService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class SectionPageServiceImpl extends AbstractEntityService<PageContent> implements SectionPageService {

    private final PageContentRepository pageContentRepository;
    private final SectionPageMapper sectionPageMapper;
    private final EntityAssociations entityAssociations;

    public SectionPageServiceImpl(PageContentRepository pageContentRepository, SectionPageMapper sectionPageMapper,
        EntityAssociations entityAssociations, CacheVersionService cacheVersion) {
        super(pageContentRepository, cacheVersion);
        this.pageContentRepository = pageContentRepository;
        this.sectionPageMapper = sectionPageMapper;
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public PageContent save(PageContent entity) {
        if (entity.getId() != null) {
            var existing = findById(entity.getId());
            if ((entity.getFichierImage() == null || entity.getFichierImage().isBlank())
                && existing.getFichierImage() != null && !existing.getFichierImage().isBlank()) {
                entity.setFichierImage(existing.getFichierImage());
            }
        }
        enforceSingletonPageContent(entity);
        enforceMaxPageContent(entity, PageType.DESTINATION_LANDING, 4);
        enforceMaxPageContent(entity, PageType.PRET_INVESTIR, 5);
        entityAssociations.apply(entity);
        return super.save(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> homeHero() {
        var items = pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.HERO_LANDING);
        return items.isEmpty() ? Map.of() : sectionPageMapper.heroLanding(items.get(0));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> homeDestinations() {
        return pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.DESTINATION_LANDING).stream()
            .map(sectionPageMapper::landingCard).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> homeHistoires() {
        return pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.HISTOIRES_LANDING).stream()
            .map(sectionPageMapper::histoire).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> homeEvenements() {
        return pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.EVENEMENTS_LANDING).stream()
            .map(sectionPageMapper::evenement).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> pretInvestir() {
        return pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.PRET_INVESTIR).stream()
            .limit(5)
            .map(pc -> {
                Map<String, Object> m = sectionPageMapper.landingCard(pc);
                m.put("description", nz(pc.getDescription()));
                return m;
            }).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> regionChiffres(String regionId) {
        return pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.REGION_EN_CHIFFRES).stream()
            .filter(pc -> pc.getRegion() != null && regionId.equals(pc.getRegion().getId()))
            .map(sectionPageMapper::regionChiffre).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> eservicesPage(int offset, int limit, String typeId) {
        List<PageContent> all = pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.ESERVICE);
        if (typeId != null && !typeId.isBlank() && !"all".equals(typeId)) {
            all = all.stream()
                .filter(pc -> pc.getTypeEservice() != null && typeId.equals(pc.getTypeEservice().getId()))
                .toList();
        }
        List<Map<String, Object>> items = slice(all, offset, limit).stream()
            .map(sectionPageMapper::eservice).toList();
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("services", items);
        resp.put("totalCount", all.size());
        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> infrastructuresAll() {
        return pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.INFRASTRUCTURE).stream()
            .map(sectionPageMapper::infrastructure).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroInfrastructure() {
        return singletonPageHero(PageType.HERO_INFRASTRUCTURE, sectionPageMapper::simpleHero);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroFiscalite() {
        return heroFinancement();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroReglementation() {
        return singletonPageHero(PageType.HERO_REGLEMENTATION, pc -> sectionPageMapper.kickerHero(pc, 0, true));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroEservice() {
        return singletonPageHero(PageType.HERO_ESERVICE, pc -> sectionPageMapper.kickerHero(pc, 0, true));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroAccords() {
        return singletonPageHero(PageType.ACCORDS_PAGE, pc -> sectionPageMapper.kickerHero(pc, 0, true));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroFinancement() {
        var hero = singletonPageHero(PageType.HERO_FINANCEMENT, sectionPageMapper::financementHero);
        if (!hero.isEmpty()) {
            return hero;
        }
        return singletonPageHero(PageType.HERO_FISCALITE, sectionPageMapper::financementHero);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> fiscaliteSection() {
        List<Map<String, Object>> items = pageContentRepository
            .findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.FISCALITE_SECTION).stream()
            .map(pc -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", pc.getId());
                m.put("title", nz(pc.getTitle()));
                m.put("description", nz(pc.getDescription()));
                return m;
            }).toList();
        return Map.of("items", items);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroCharte() {
        return singletonPageHero(PageType.HERO_CHARTE, sectionPageMapper::simulateurHero);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> heroTpme() {
        return singletonPageHero(PageType.HERO_TPME, sectionPageMapper::simulateurHero);
    }

    private void enforceSingletonPageContent(PageContent e) {
        if (!isSingletonHero(e.getPageType())) return;
        var existing = pageContentRepository.findByPageType(e.getPageType());
        if (e.getId() == null && !existing.isEmpty()) {
            e.setId(existing.get(0).getId());
        }
        for (int i = 1; i < existing.size(); i++) {
            if (!existing.get(i).getId().equals(e.getId())) {
                pageContentRepository.delete(existing.get(i));
            }
        }
    }

    private boolean isSingletonHero(PageType type) {
        return type == PageType.HERO_LANDING
            || type == PageType.HERO_OPPORTUNITES
            || type == PageType.HERO_INFRASTRUCTURE
            || type == PageType.HERO_FINANCEMENT
            || type == PageType.HERO_FISCALITE
            || type == PageType.HERO_REGLEMENTATION
            || type == PageType.HERO_ESERVICE
            || type == PageType.ACCORDS_PAGE
            || type == PageType.HERO_CHARTE
            || type == PageType.HERO_TPME;
    }

    private void enforceMaxPageContent(PageContent e, PageType type, int max) {
        if (e.getPageType() != type) return;
        var existing = new java.util.ArrayList<>(pageContentRepository.findByPageType(type));
        existing.sort((a, b) -> String.valueOf(a.getId()).compareTo(String.valueOf(b.getId())));
        boolean isNew = e.getId() == null;
        int afterSave = isNew ? existing.size() + 1 : existing.size();
        if (afterSave <= max) return;
        int toDelete = afterSave - max;
        for (var item : existing) {
            if (toDelete <= 0) break;
            if (e.getId() != null && item.getId().equals(e.getId())) continue;
            pageContentRepository.delete(item);
            toDelete--;
        }
    }

    private <T> List<T> slice(List<T> list, int offset, int limit) {
        int from = Math.min(Math.max(0, offset), list.size());
        int to = Math.min(from + Math.max(1, limit), list.size());
        return list.subList(from, to);
    }

    private Map<String, Object> singletonPageHero(
        PageType type,
        java.util.function.Function<PageContent, Map<String, Object>> mapFn) {
        var items = pageContentRepository.findByPageTypeAndPublishedTrueOrderByTitleAsc(type);
        return items.isEmpty() ? Map.of() : mapFn.apply(items.get(0));
    }

    private String nz(String s) {
        return s != null ? s : "";
    }
}
