package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.PageContent.PageType;
import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;
import ma.gov.invest.pfe.mapper.ReferentielMapper;
import ma.gov.invest.pfe.repository.PageContentRepository;
import ma.gov.invest.pfe.repository.TypeReferentielRepository;
import ma.gov.invest.pfe.service.TypeReferentielService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class TypeReferentielServiceImpl extends AbstractEntityService<TypeReferentiel>
    implements TypeReferentielService {

    private final TypeReferentielRepository typeReferentielRepository;
    private final PageContentRepository pageContentRepository;
    private final ReferentielMapper referentielMapper;

    public TypeReferentielServiceImpl(
        TypeReferentielRepository typeReferentielRepository,
        PageContentRepository pageContentRepository,
        ReferentielMapper referentielMapper,
        CacheVersionService cacheVersion) {
        super(typeReferentielRepository, cacheVersion);
        this.typeReferentielRepository = typeReferentielRepository;
        this.pageContentRepository = pageContentRepository;
        this.referentielMapper = referentielMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedByGroupe(Groupe groupe) {
        return typeReferentielRepository.findByGroupeAndPublishedTrueOrderByNameAsc(groupe).stream()
            .map(t -> referentielMapper.toOption(t.getId(), t.getName())).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedTypesEserviceUsed() {
        Set<String> usedIds = pageContentRepository
            .findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType.ESERVICE)
            .stream()
            .map(PageContent::getTypeEservice)
            .filter(t -> t != null && t.getId() != null && !t.getId().isBlank())
            .map(TypeReferentiel::getId)
            .collect(Collectors.toCollection(LinkedHashSet::new));
        if (usedIds.isEmpty()) {
            return List.of();
        }
        return typeReferentielRepository.findByGroupeAndPublishedTrueOrderByNameAsc(Groupe.TYPE_ESERVICE).stream()
            .filter(t -> usedIds.contains(t.getId()))
            .map(t -> referentielMapper.toOption(t.getId(), t.getName()))
            .toList();
    }
}
