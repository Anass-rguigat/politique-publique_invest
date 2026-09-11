package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.RapportIncitation;
import ma.gov.invest.pfe.mapper.SectionPageMapper;
import ma.gov.invest.pfe.repository.RapportIncitationRepository;
import ma.gov.invest.pfe.service.RapportIncitationService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class RapportIncitationServiceImpl extends AbstractEntityService<RapportIncitation>
    implements RapportIncitationService {

    private final RapportIncitationRepository rapportIncitationRepository;
    private final SectionPageMapper sectionPageMapper;

    public RapportIncitationServiceImpl(
        RapportIncitationRepository rapportIncitationRepository,
        SectionPageMapper sectionPageMapper,
        CacheVersionService cacheVersion) {
        super(rapportIncitationRepository, cacheVersion);
        this.rapportIncitationRepository = rapportIncitationRepository;
        this.sectionPageMapper = sectionPageMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> rapportsIncitation() {
        List<Map<String, Object>> items = rapportIncitationRepository.findAll(Sort.by("title")).stream()
            .filter(RapportIncitation::isPublished)
            .map(sectionPageMapper::rapportIncitation)
            .toList();
        return Map.of("items", items);
    }
}
