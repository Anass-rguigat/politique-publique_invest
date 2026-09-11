package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Region;
import ma.gov.invest.pfe.mapper.RegionMapper;
import ma.gov.invest.pfe.repository.RegionRepository;
import ma.gov.invest.pfe.service.RegionService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class RegionServiceImpl extends AbstractEntityService<Region> implements RegionService {

    private final RegionRepository regionRepository;
    private final RegionMapper regionMapper;

    public RegionServiceImpl(RegionRepository regionRepository, RegionMapper regionMapper,
        CacheVersionService cacheVersion) {
        super(regionRepository, cacheVersion);
        this.regionRepository = regionRepository;
        this.regionMapper = regionMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return regionRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(regionMapper::toPortailDto).toList();
    }
}
