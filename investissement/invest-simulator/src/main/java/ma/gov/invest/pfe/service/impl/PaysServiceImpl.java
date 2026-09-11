package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;

import ma.gov.invest.pfe.entity.Pays;
import ma.gov.invest.pfe.repository.PaysRepository;
import ma.gov.invest.pfe.service.PaysService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class PaysServiceImpl extends AbstractEntityService<Pays> implements PaysService {

    public PaysServiceImpl(PaysRepository paysRepository, CacheVersionService cacheVersion) {
        super(paysRepository, cacheVersion);
    }
}
