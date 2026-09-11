package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.PalierInvestissement;
import ma.gov.invest.pfe.mapper.ReferentielMapper;
import ma.gov.invest.pfe.repository.PalierInvestissementRepository;
import ma.gov.invest.pfe.service.PalierInvestissementService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class PalierInvestissementServiceImpl extends AbstractEntityService<PalierInvestissement>
    implements PalierInvestissementService {

    private final PalierInvestissementRepository palierInvestissementRepository;
    private final ReferentielMapper referentielMapper;

    public PalierInvestissementServiceImpl(
        PalierInvestissementRepository palierInvestissementRepository,
        ReferentielMapper referentielMapper,
        CacheVersionService cacheVersion) {
        super(palierInvestissementRepository, cacheVersion);
        this.palierInvestissementRepository = palierInvestissementRepository;
        this.referentielMapper = referentielMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return palierInvestissementRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(t -> referentielMapper.toOption(t.getId(), t.getName())).toList();
    }
}
