package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Activite;
import ma.gov.invest.pfe.repository.ActiviteRepository;
import ma.gov.invest.pfe.service.ActiviteService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class ActiviteServiceImpl extends AbstractEntityService<Activite> implements ActiviteService {

    private final EntityAssociations entityAssociations;

    public ActiviteServiceImpl(ActiviteRepository activiteRepository, EntityAssociations entityAssociations,
        CacheVersionService cacheVersion) {
        super(activiteRepository, cacheVersion);
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public Activite save(Activite entity) {
        entityAssociations.apply(entity);
        return super.save(entity);
    }
}
