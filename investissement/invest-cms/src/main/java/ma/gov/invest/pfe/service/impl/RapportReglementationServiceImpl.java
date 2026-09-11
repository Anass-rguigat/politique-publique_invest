package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.RapportReglementation;
import ma.gov.invest.pfe.mapper.SectionPageMapper;
import ma.gov.invest.pfe.repository.RapportReglementationRepository;
import ma.gov.invest.pfe.service.RapportReglementationService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class RapportReglementationServiceImpl extends AbstractEntityService<RapportReglementation>
    implements RapportReglementationService {

    private final RapportReglementationRepository rapportReglementationRepository;
    private final SectionPageMapper sectionPageMapper;

    public RapportReglementationServiceImpl(
        RapportReglementationRepository rapportReglementationRepository,
        SectionPageMapper sectionPageMapper,
        CacheVersionService cacheVersion) {
        super(rapportReglementationRepository, cacheVersion);
        this.rapportReglementationRepository = rapportReglementationRepository;
        this.sectionPageMapper = sectionPageMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> rapportsReglementation() {
        List<Map<String, Object>> items = rapportReglementationRepository.findAll(Sort.by("title")).stream()
            .filter(RapportReglementation::isPublished)
            .map(sectionPageMapper::rapportReglementation)
            .toList();
        return Map.of("items", items);
    }
}
