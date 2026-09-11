package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;

import ma.gov.invest.pfe.entity.TypeAccord;
import ma.gov.invest.pfe.repository.TypeAccordRepository;
import ma.gov.invest.pfe.service.TypeAccordService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class TypeAccordServiceImpl extends AbstractEntityService<TypeAccord> implements TypeAccordService {

    public TypeAccordServiceImpl(TypeAccordRepository typeAccordRepository, CacheVersionService cacheVersion) {
        super(typeAccordRepository, cacheVersion);
    }
}
