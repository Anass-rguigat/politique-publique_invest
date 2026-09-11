package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;
import ma.gov.invest.pfe.mapper.ReferentielMapper;
import ma.gov.invest.pfe.repository.TypeReferentielRepository;
import ma.gov.invest.pfe.service.TypeReferentielService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class TypeReferentielServiceImpl extends AbstractEntityService<TypeReferentiel>
    implements TypeReferentielService {

    private final TypeReferentielRepository typeReferentielRepository;
    private final ReferentielMapper referentielMapper;

    public TypeReferentielServiceImpl(TypeReferentielRepository typeReferentielRepository,
        ReferentielMapper referentielMapper, CacheVersionService cacheVersion) {
        super(typeReferentielRepository, cacheVersion);
        this.typeReferentielRepository = typeReferentielRepository;
        this.referentielMapper = referentielMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedByGroupe(Groupe groupe) {
        return typeReferentielRepository.findByGroupeAndPublishedTrueOrderByNameAsc(groupe).stream()
            .map(t -> referentielMapper.toOption(t.getId(), t.getName())).toList();
    }
}
