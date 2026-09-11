package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Secteur;
import ma.gov.invest.pfe.mapper.SecteurMapper;
import ma.gov.invest.pfe.repository.SecteurRepository;
import ma.gov.invest.pfe.service.SecteurService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class SecteurServiceImpl extends AbstractEntityService<Secteur> implements SecteurService {

    private final SecteurRepository secteurRepository;
    private final SecteurMapper secteurMapper;

    public SecteurServiceImpl(SecteurRepository secteurRepository, SecteurMapper secteurMapper,
        CacheVersionService cacheVersion) {
        super(secteurRepository, cacheVersion);
        this.secteurRepository = secteurRepository;
        this.secteurMapper = secteurMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return secteurRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(secteurMapper::toPortailDto).toList();
    }
}
