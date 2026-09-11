package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.PalierEmploi;
import ma.gov.invest.pfe.mapper.ReferentielMapper;
import ma.gov.invest.pfe.repository.PalierEmploiRepository;
import ma.gov.invest.pfe.service.PalierEmploiService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class PalierEmploiServiceImpl extends AbstractEntityService<PalierEmploi> implements PalierEmploiService {

    private final PalierEmploiRepository palierEmploiRepository;
    private final ReferentielMapper referentielMapper;

    public PalierEmploiServiceImpl(PalierEmploiRepository palierEmploiRepository,
        ReferentielMapper referentielMapper, CacheVersionService cacheVersion) {
        super(palierEmploiRepository, cacheVersion);
        this.palierEmploiRepository = palierEmploiRepository;
        this.referentielMapper = referentielMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return palierEmploiRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(t -> referentielMapper.toOption(t.getId(), t.getName())).toList();
    }
}
