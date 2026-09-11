package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.MetierAvenir;
import ma.gov.invest.pfe.mapper.ReferentielMapper;
import ma.gov.invest.pfe.repository.MetierAvenirRepository;
import ma.gov.invest.pfe.service.MetierAvenirService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class MetierAvenirServiceImpl extends AbstractEntityService<MetierAvenir>
    implements MetierAvenirService {

    private final MetierAvenirRepository metierAvenirRepository;
    private final ReferentielMapper referentielMapper;

    public MetierAvenirServiceImpl(
        MetierAvenirRepository metierAvenirRepository,
        ReferentielMapper referentielMapper,
        CacheVersionService cacheVersion) {
        super(metierAvenirRepository, cacheVersion);
        this.metierAvenirRepository = metierAvenirRepository;
        this.referentielMapper = referentielMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return metierAvenirRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(t -> referentielMapper.toOption(t.getId(), t.getName())).toList();
    }
}
