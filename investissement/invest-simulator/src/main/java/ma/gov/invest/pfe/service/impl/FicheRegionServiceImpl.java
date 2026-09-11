package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.FicheRegion;
import ma.gov.invest.pfe.mapper.FicheMapper;
import ma.gov.invest.pfe.repository.FicheRegionRepository;
import ma.gov.invest.pfe.service.FicheRegionService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class FicheRegionServiceImpl extends AbstractEntityService<FicheRegion> implements FicheRegionService {

    private final FicheRegionRepository ficheRegionRepository;
    private final FicheMapper ficheMapper;
    private final EntityAssociations entityAssociations;

    public FicheRegionServiceImpl(FicheRegionRepository ficheRegionRepository, FicheMapper ficheMapper,
        EntityAssociations entityAssociations, CacheVersionService cacheVersion) {
        super(ficheRegionRepository, cacheVersion);
        this.ficheRegionRepository = ficheRegionRepository;
        this.ficheMapper = ficheMapper;
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public FicheRegion save(FicheRegion entity) {
        if (entity.getId() != null) {
            var existing = findById(entity.getId());
            if ((entity.getFichierImage() == null || entity.getFichierImage().isBlank())
                && existing.getFichierImage() != null && !existing.getFichierImage().isBlank()) {
                entity.setFichierImage(existing.getFichierImage());
            }
        }
        entityAssociations.apply(entity);
        return super.save(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return ficheRegionRepository.findByPublishedTrueOrderByTitleAsc().stream()
            .map(ficheMapper::toPortailDto).toList();
    }
}
