package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Province;
import ma.gov.invest.pfe.repository.ProvinceRepository;
import ma.gov.invest.pfe.service.ProvinceService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class ProvinceServiceImpl extends AbstractEntityService<Province> implements ProvinceService {

    private final EntityAssociations entityAssociations;

    public ProvinceServiceImpl(ProvinceRepository provinceRepository, EntityAssociations entityAssociations,
        CacheVersionService cacheVersion) {
        super(provinceRepository, cacheVersion);
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public Province save(Province entity) {
        entityAssociations.apply(entity);
        return super.save(entity);
    }
}
