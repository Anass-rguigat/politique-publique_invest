package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Branche;
import ma.gov.invest.pfe.repository.BrancheRepository;
import ma.gov.invest.pfe.service.BrancheService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class BrancheServiceImpl extends AbstractEntityService<Branche> implements BrancheService {

    private final EntityAssociations entityAssociations;

    public BrancheServiceImpl(BrancheRepository brancheRepository, EntityAssociations entityAssociations,
        CacheVersionService cacheVersion) {
        super(brancheRepository, cacheVersion);
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public Branche save(Branche entity) {
        entityAssociations.apply(entity);
        return super.save(entity);
    }
}
